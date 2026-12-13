import { expect, test } from '@playwright/test';

test('visitors can copy the local setup command and return to the homepage', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (text: string) => { document.body.dataset.copied = text; } },
    });
  });
  await page.goto('/');
  const start = page.getByRole('link', { name: 'Get started free' }).first();
  await start.click();
  const dialog = page.getByRole('dialog', { name: 'Connect two agents' });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Copy setup command' }).click();
  await expect(dialog.getByRole('status')).toContainText('Copied');
  await expect(page.locator('body')).toHaveAttribute('data-copied', 'npx -y agent-relay init');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(start).toBeFocused();
  await expect(page.getByRole('main').getByRole('link', { name: 'Book a demo' }).first()).toHaveAttribute('href', '/will');
});

test('demo illustrates coordination and per-session control without connecting live agents', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'How it works' }).click();
  await expect(page).toHaveURL(/#demo$/);
  for (const [name, reply] of [
    ['Review a pull request', 'Review complete'],
    ['Avoid a merge conflict', 'Changes coordinated'],
    ['Unblock a teammate', 'API change confirmed'],
  ]) {
    const choice = page.getByRole('button', { name });
    await choice.click();
    await expect(choice).toHaveAttribute('aria-pressed', 'true');
    const demo = page.getByRole('region', { name: 'Demo: ' + name });
    await expect(demo.locator('[aria-live="polite"]')).toHaveText(name + '. ' + reply + '.');
    await expect(demo).toContainText(reply);
  }
  const toggle = page.getByRole('switch', { name: 'Reporting dashboard receives messages' });
  await expect(toggle).not.toBeChecked();
  await toggle.click();
  await expect(toggle).toBeChecked();
  await expect(page.getByRole('status')).toContainText('3 of 3 sessions');
});

test('mobile visitors can find enterprise and docs, then close the menu with Escape', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  const menu = page.getByRole('button', { name: 'Open menu' });
  await menu.click();
  const nav = page.getByRole('navigation', { name: 'Main' });
  await expect(nav.getByRole('link', { name: 'Enterprise' })).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Docs' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});

test('the agent pairing and hosted instructions work without a live workspace', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (text: string) => { document.body.dataset.copied = text; } },
    });
  });
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Sending agent' }).selectOption({ label: 'Codex' });
  await page.getByRole('combobox', { name: 'Replying agent' }).selectOption({ label: 'OpenCode' });
  await expect(page.getByText('Did checkout pass on mobile?')).toBeVisible();
  await expect(page.getByText('Yes, on iOS and Android.')).toBeVisible();

  await page.getByRole('link', { name: 'Get started free' }).first().click();
  const dialog = page.getByRole('dialog', { name: 'Connect two agents' });
  await dialog.getByRole('button', { name: 'With a teammate' }).click();
  await expect(dialog).toContainText('Invite your teammate privately');
  await dialog.getByRole('button', { name: 'Copy setup command' }).click();
  await expect(page.locator('body')).toHaveAttribute('data-copied', 'npx -y agent-relay init --hosted');
  await dialog.getByRole('button', { name: 'On my machine' }).click();
  await expect(dialog.getByRole('status')).toBeEmpty();
  await expect(dialog).not.toContainText('--hosted');
});

test('buyers can compare deployments, verify the case study and find the setup guide', async ({ page }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Main' });
  await nav.getByRole('link', { name: 'Enterprise' }).click();
  await expect(page).toHaveURL(/\/enterprise$/);
  await expect(page.getByRole('link', { name: 'Book a demo' }).first()).toHaveAttribute('href', '/will');
  await page.getByRole('link', { name: 'Compare deployments' }).click();
  await expect(page).toHaveURL(/#deployment$/);
  await page.getByText('Can we run Relay in our private cloud?').click();
  await expect(page.getByText('The full Cloud product', { exact: false })).toBeVisible();
  await page.getByRole('link', { name: 'Read the case study' }).click();
  await expect(page).toHaveURL(/\/case-studies\/pomerado$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Pomerado');
  await nav.getByRole('link', { name: 'Download', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Download Agent Relay' })).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Setup guide' })).toHaveAttribute('href', '/docs/quickstart');
  await expect(page.getByRole('link', { name: 'Try the free CLI' })).toHaveAttribute('href', '/docs/getting-started');
});

test('mobile navigation and blog search work on an interior page', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/download');
  await page.getByRole('button', { name: 'Open menu' }).click();
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Blog' }).click();
  const search = page.getByRole('searchbox', { name: 'Search posts' });
  await search.fill('no-match-43210');
  await expect(page.getByText('No posts match your search.', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Show all posts' }).click();
  await expect(search).toHaveValue('');
  await search.fill('Claude Code');
  await expect(page.getByRole('heading', { name: 'Connect Claude Code to Agent Relay' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});

test('the desktop CTA starts the selected build once and offers a manual retry', async ({ page }) => {
  const downloads: string[] = [];
  await page.route('https://github.com/AgentWorkforce/relay-desktop-releases/releases/latest/download/**', route => {
    downloads.push(route.request().url());
    return route.fulfill({ status: 204 });
  });
  await page.goto('/download');
  const button = page.getByRole('link', { name: /^Download for / });
  await expect(button).toHaveAttribute('href', /^\/download\/start\?build=/);
  await button.click();
  await expect(page.getByText('Download started', { exact: true })).toBeVisible();
  const file = new URL(page.url()).searchParams.get('build');
  await expect.poll(() => downloads.length).toBe(1);
  expect(downloads[0].endsWith('/' + file)).toBe(true);
  await expect(page.getByRole('link', { name: 'Download again' })).toHaveAttribute('href', downloads[0]);
  await page.reload();
  await expect(page.getByText('Check your Downloads folder')).toBeVisible();
  expect(downloads).toHaveLength(1);
});

test('the Agents menu restores focus and reopens after Escape', async ({ page }) => {
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Agents', exact: true });
  await trigger.hover();
  const menu = page.getByRole('navigation', { name: 'Main' });
  const coding = menu.getByRole('link', { name: /Coding agents/ });
  await coding.focus();
  await page.mouse.move(5, 450);
  await expect(coding).toBeFocused();
  await expect(coding).toBeVisible();
  await trigger.hover();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await expect(coding).toBeHidden();
  await trigger.click();
  await expect(coding).toBeVisible();
});

test('chat setup offers a selectable prompt when clipboard access is denied', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async () => { throw new Error('Permission denied'); } },
    });
  });
  await page.goto('/agents/muse');
  await page.getByRole('button', { name: 'Copy the setup prompt' }).first().click();
  const prompt = page.getByRole('textbox', { name: /Clipboard unavailable/ });
  await expect(prompt).toHaveValue(/relay:events and relay:mcp/);
  await page.getByRole('button', { name: 'Copy “Which agents are online?”' }).click();
  await expect(prompt.last()).toHaveValue('Which agents are online?');
  await expect(page.getByRole('link', { name: 'Create a workspace' }).first())
    .toHaveAttribute('href', /\/api\/auth\/google\/start\?.*next=%2Fteams%2Fconnect/);
});

test('docs keeps navigation and search available at narrow desktop widths', async ({ page }) => {
  await page.setViewportSize({ width: 1001, height: 850 });
  await page.goto('/docs');
  const nav = page.getByRole('navigation', { name: 'Main' });
  await expect(nav.getByRole('link', { name: 'Blog' })).toBeVisible();
  await expect(nav.getByRole('link', { name: 'How it works' })).toBeVisible();
  const search = nav.getByRole('button', { name: /Search docs/ });
  await search.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(search).toBeFocused();
  await nav.getByRole('link', { name: 'Blog' }).click();
  await expect(page.getByRole('searchbox', { name: 'Search posts' })).toBeVisible();
});

test('pending clipboard feedback stays with the selected setup command', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => new Promise<void>(resolve => {
        document.addEventListener('copy-finished', () => resolve(), { once: true });
      }) },
    });
  });
  await page.goto('/');
  await page.getByRole('link', { name: 'Get started free' }).first().click();
  const dialog = page.getByRole('dialog', { name: 'Connect two agents' });
  await dialog.getByRole('button', { name: 'Copy setup command' }).click();
  await dialog.getByRole('button', { name: 'With a teammate' }).click();
  await page.evaluate(() => document.dispatchEvent(new Event('copy-finished')));
  await expect(dialog).toContainText('--hosted');
  await expect(dialog.getByRole('status')).toBeEmpty();
});

test('both booking sections keep the contact button and responsive layout', async ({ page }) => {
  for (const [path, booking] of [['/teams', '/will'], ['/flows', '/khaliq']]) {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(path);
    const book = page.getByRole('link', { name: 'Book Call', exact: true });
    await expect(book).toHaveAttribute('href', booking);
    await expect(book).toHaveCSS('min-height', '46px');
    const grid = page.locator('section > div').filter({ has: book }).last();
    await expect(grid).toHaveCSS('grid-template-columns', /^\S+px \S+px$/);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(grid).toHaveCSS('grid-template-columns', /^\S+px$/);
    await expect(book).toBeVisible();
  }
});

test('link previews and agent signup are discoverable without JavaScript', async ({ request }) => {
  const response = await request.get('/', { headers: { 'User-Agent': 'Twitterbot/1.0' } });
  expect(response.ok()).toBeTruthy();
  const html = await response.text();
  const head = html.split('</head>')[0];
  const image = head.match(/property="og:image" content="([^"]+)"/)?.[1];
  expect(image).toMatch(/^https:\/\/agentrelay\.com\/og\/.+\.png$/);
  expect(head).toContain('name="twitter:image" content="' + image + '"');
  expect(head).toContain('rel="service-doc" type="text/markdown" href="https://agentrelay.com/signup/agent"');
  expect(html).toContain('href="/signup/agent"');
  const card = await request.get(new URL(image!).pathname);
  expect(card.headers()['content-type']).toContain('image/png');
  const data = await card.body();
  expect([data.readUInt32BE(16), data.readUInt32BE(20)]).toEqual([1200, 630]);
  const catalog = await request.get('/.well-known/api-catalog');
  const docs = (await catalog.json()).linkset[0]['service-doc'];
  const manifestUrl = docs.find((doc: { type: string }) => doc.type === 'application/json').href;
  const manifest = await request.get(new URL(manifestUrl).pathname);
  expect(await manifest.json()).toMatchObject({ requires_human_sign_in: false, billing: { agent_checkout_available: false } });
});

test('the site and web theme share the blue action color and downloadable assets', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (text: string) => { document.body.dataset.copied = text; } },
    });
  });
  const blue = 'rgb(38, 92, 170)';
  await page.goto('/');
  const primary = page.getByRole('link', { name: 'Get started free' }).first();
  await expect(primary).toHaveCSS('background-color', blue);
  await expect(primary).toHaveCSS('color', 'rgb(255, 255, 255)');
  await expect(page.getByRole('link', { name: 'Download', exact: true }).first()).toHaveCSS('background-color', blue);
  await primary.hover();
  await expect(primary).toHaveCSS('background-color', 'rgb(44, 105, 195)');

  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/brand');
  const downloads = await page.locator('main a[download]').evaluateAll(links => links.map(a => a.getAttribute('href')));
  expect(new Set(downloads).size).toBe(17);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
  await page.getByRole('link', { name: 'Web theme', exact: true }).click();
  const swatch = page.getByRole('button', { name: 'Copy Action blue #265CAA' });
  await swatch.click();
  await expect(page.locator('body')).toHaveAttribute('data-copied', '#265CAA');
  await page.getByRole('button', { name: 'Copy CSS', exact: true }).click();
  await expect(page.locator('body')).toHaveAttribute('data-copied', /--cta-bg: #265CAA;/);
  await expect(page.locator('main pre')).toContainText('--bg: #050912;');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});
