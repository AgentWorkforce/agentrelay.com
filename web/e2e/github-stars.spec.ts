import { expect, test } from '@playwright/test';

const endpoint = 'https://api.github.com/repos/agentworkforce/relay';
const badge = 'a[href="https://github.com/agentworkforce/relay"][aria-label^="View Agent Relay on GitHub"]';

test('both homepage badges share one refresh, then retain the last count across a rate limit', async ({ page }) => {
  let requests = 0;
  await page.route(endpoint, (route) => {
    requests++;
    return requests === 1
      ? route.fulfill({ json: { stargazers_count: 3456 } })
      : route.fulfill({ status: 429 });
  });

  const badges = page.locator(badge);
  await page.goto('/');
  await expect(badges).toHaveText(['3.5k', 'agentworkforce/relay3.5k']);
  await expect(badges.first()).toHaveAccessibleName('View Agent Relay on GitHub (3.5k stars)');
  expect(requests).toBe(1);

  await page.reload();
  await expect(badges.first()).toHaveText('3.5k');
  expect(requests).toBe(1);

  // A later visit must retain the expired value while GitHub is unavailable.
  await page.clock.setFixedTime(new Date(Date.now() + 2 * 60 * 60 * 1000));
  const limited = page.waitForResponse(endpoint);
  await page.reload();
  expect((await limited).status()).toBe(429);
  await expect(badges).toHaveText(['3.5k', 'agentworkforce/relay3.5k']);
  expect(requests).toBe(2);
});

test('the badge recovers when connectivity returns even with browser storage disabled', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('Storage unavailable'); } });
  });
  let online = false;
  await page.route(endpoint, route => online
    ? route.fulfill({ json: { stargazers_count: 924 } })
    : route.abort('failed'));
  const failure = page.waitForEvent('requestfailed', request => request.url() === endpoint);
  await page.goto('/');
  await failure;
  await expect(page.locator(badge).first()).toHaveText(/^\d+(\.\d)?k?$/);

  online = true;
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await expect(page.locator(badge)).toHaveText(['924', 'agentworkforce/relay924']);
});

test('docs use the cached count for the active repo even after expiry', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('agentrelay:github-stars:agentworkforce/relay', JSON.stringify({ count: '4.2k', expiresAt: 1 }));
    localStorage.setItem('agentrelay:github-stars:AgentWorkforce/flows', JSON.stringify({ count: '39', expiresAt: 1 }));
  });
  await page.route('https://api.github.com/repos/**', route => route.fulfill({ status: 403 }));

  await page.goto('/docs/getting-started');
  await expect(page.locator(badge)).toHaveText('4.2k');
  await page.goto('/docs/relayflows/introduction');
  await expect(page.getByRole('link', { name: 'View Flows on GitHub (39 stars)' })).toHaveText('39');
});
