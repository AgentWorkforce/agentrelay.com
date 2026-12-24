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
  await expect(page.getByRole('main').getByRole('link', { name: 'Book a demo' }).first()).toHaveAttribute('href', '/book-demo');
});

test('demo booking chooses a founder per request without JavaScript or cached redirects', async ({ request }) => {
  for (const [country, path] of [['NO', '/khaliq'], ['US', '/will'], ['GB', '/khaliq'], ['DE', '/khaliq'], ['XX', '/will']]) {
    const response = await request.get('/book-demo?utm_source=site', {
      headers: { 'CF-IPCountry': country },
      maxRedirects: 0,
    });
    expect(response.status()).toBe(302);
    expect(response.headers().location).toBe(path + '?utm_source=site');
    expect(response.headers()['cache-control']).toContain('no-store');
  }
});

test('demo illustrates coordination without connecting live agents', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'How it works' }).click();
  await expect(page).toHaveURL(/#demo$/);
  for (const [name, reply] of [
    ['Review a pull request', 'Two clicks, one order.'],
    ['Avoid a merge conflict', 'Imported. No conflicts.'],
    ['Unblock a teammate', 'Use data.nextCursor.'],
  ]) {
    const choice = page.getByRole('button', { name });
    await choice.click();
    await expect(choice).toHaveAttribute('aria-pressed', 'true');
    const demo = page.getByRole('region', { name, exact: true });
    await expect(demo.locator('[aria-live="polite"]')).toHaveText(name + '. ' + reply);
    await expect(demo.locator('p').last()).toHaveText(reply);
    if (name === 'Avoid a merge conflict') await expect(demo).toContainText('Grok Build');
  }
});

test('mobile session sharing distinguishes local sessions from paused uploads', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  for (const path of ['/#session-sharing', '/download']) {
    await page.goto(path);
    if (path === '/#session-sharing') {
      const section = page.getByRole('region', { name: 'Share session history' });
      await expect(section).toContainText('full transcript');
      await expect(section).not.toContainText(/messages/i);
    }
    const preview = page.getByRole('group', { name: 'Session sharing preview' });
    const toggle = preview.getByRole('switch', { name: 'Share Reporting dashboard history with workspace' });
    const status = preview.getByRole('status');
    await expect(toggle).not.toBeChecked();
    await expect(toggle).toHaveAccessibleDescription('Only on this device');
    await expect(status).toContainText('2 of 3 sessions');
    await toggle.click();
    await expect(toggle).toBeChecked();
    await expect(toggle).toHaveAccessibleDescription(/files edited/);
    await expect(status).toContainText('3 of 3 sessions');
    await toggle.press('Space');
    await expect(toggle).not.toBeChecked();
    await expect(toggle).toHaveAccessibleDescription(/History still shared/);
    await expect(status).toContainText('2 of 3 sessions');
  }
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
  const sender = page.getByRole('combobox', { name: 'Sending agent' });
  const recipient = page.getByRole('combobox', { name: 'Replying agent' });
  await sender.selectOption({ label: 'Ingrid’s Codex' });
  await expect(recipient.locator('option:checked')).toHaveText('Will’s Claude Code');
  await recipient.selectOption({ label: 'Mary’s Copilot' });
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
  await expect(page.getByRole('link', { name: 'Book a demo' }).first()).toHaveAttribute('href', '/book-demo');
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
  expect(head).toMatch(/property="og:description" content="[^"]*Grok Build/);
  expect(head).toMatch(/name="twitter:description" content="[^"]*Grok Build/);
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

test('one agent’s reply leads into the next exchange until paused', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const example = page.getByRole('group', { name: 'Example exchange between two agents' });
  const sender = example.getByLabel('Sending agent');
  const recipient = example.getByLabel('Replying agent');
  await expect(example.getByRole('button', { name: 'Pause exchanges' })).toBeVisible();
  await expect(sender.locator('option:checked')).toHaveText('Will’s Claude Code');
  await expect(recipient.locator('option:checked')).toHaveText('Ingrid’s Codex');
  await expect(example).toContainText('POST /v2/payments');
  await expect(sender).toHaveValue('1', { timeout: 15000 });
  await example.getByRole('button', { name: 'Pause exchanges' }).click();
  await expect(sender.locator('option:checked')).toHaveText('Ingrid’s Codex');
  await expect(recipient.locator('option:checked')).toHaveText('Khaliq’s Antigravity');
  const logos = page.getByRole('region', { name: 'Compatible agents' });
  await expect(logos.getByRole('listitem').filter({ hasText: 'Grok Build' })).toHaveCount(1);
  await expect(example).toContainText('Ready for testing.');
  await example.getByRole('button', { name: 'Next exchange' }).click();
  await expect(sender.locator('option:checked')).toHaveText('Khaliq’s Antigravity');
  await expect(recipient.locator('option:checked')).toHaveText('Mary’s Copilot');
  await example.getByRole('button', { name: 'Next exchange' }).click();
  await expect(sender.locator('option:checked')).toHaveText('Mary’s Copilot');
  await expect(recipient.locator('option:checked')).toHaveText('Will’s Claude Code');
  await expect(example.getByRole('button', { name: 'Play exchanges' })).toBeVisible();
  await example.getByRole('button', { name: 'Play exchanges' }).click();
  await sender.selectOption({ label: 'Will’s Claude Code' });
  await expect(example.getByRole('button', { name: 'Play exchanges' })).toBeVisible();
  await expect(sender).toHaveValue('0');
});

test('globe cards and pins stay paired through manual choices and repeated exchanges', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const scene = page.getByRole('group', { name: 'Example exchange between two agents' });
  const sender = scene.getByLabel('Sending agent');
  const recipient = scene.getByLabel('Replying agent');
  const next = scene.getByRole('button', { name: 'Next exchange' });
  const cities = ['Boston', 'Oslo', 'London', 'Austin'];
  async function expectPair(from: number, to: number) {
    await expect(sender).toHaveValue(String(from));
    await expect(recipient).toHaveValue(String(to));
    await expect(sender).toHaveAccessibleDescription(cities[from]);
    await expect(recipient).toHaveAccessibleDescription(cities[to]);
    await expect(scene.locator('[data-city]').nth(0)).toHaveAttribute('data-city', cities[from]);
    await expect(scene.locator('[data-city]').nth(1)).toHaveAttribute('data-city', cities[to]);
    const photos = scene.locator('label img[src^="/authors/"]');
    await expect(photos).toHaveCount(2);
    for (const photo of await photos.all()) {
      const [tool, owner] = await photo.evaluate(img => [
        img.previousElementSibling!.getBoundingClientRect().width, img.getBoundingClientRect().width,
      ]);
      expect(tool).toBeGreaterThan(owner);
    }
  }
  for (let i = 0; i < 5; i++) {
    await expectPair(i % 4, (i + 1) % 4);
    await next.click();
  }
  await sender.selectOption('3');
  await expectPair(3, 2);
  await recipient.selectOption('3');
  await expectPair(2, 3);
  await next.click();
  await expectPair(3, 0);
});

test('reduced motion keeps the poster and complete messages until a visitor advances', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  const example = page.getByRole('group', { name: 'Example exchange between two agents' });
  await expect(example.getByRole('button', { name: 'Play exchanges' })).toBeVisible();
  await expect(example).toContainText('POST /v2/payments');
  await expect(example.locator('canvas')).not.toHaveAttribute('data-ready', 'true');
  const names = example.locator('label > span');
  await expect(names).toHaveText(['Will’s Claude Code', 'Ingrid’s Codex'], { useInnerText: true });
  await example.getByRole('button', { name: 'Next exchange' }).click();
  await expect(names).toHaveText(['Ingrid’s Codex', 'Khaliq’s Antigravity'], { useInnerText: true });
  await expect(example).toContainText('Ready for testing.');
  await expect(example.getByRole('button', { name: 'Play exchanges' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});

test('the homepage navigation picks the desktop installer and keeps mobile downloads browsable', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'userAgent', { value: location.search.slice(1) });
    Object.defineProperty(navigator, 'userAgentData', { value: undefined });
  });
  const link = page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: /^Download/ });
  for (const [ua, name, file] of [
    ['Macintosh', 'macOS', 'AgentRelay-macOS-arm64.dmg'],
    ['Windows', 'Windows', 'AgentRelay-Windows-x64-Setup.exe'],
    ['Linux', 'Linux', 'AgentRelay-Linux-x64.deb'],
  ]) {
    await page.goto('/?' + ua);
    await expect(link).toHaveAccessibleName('Download for ' + name);
    await expect(link).toHaveAttribute('href', '/download/start?build=' + file);
  }
  await page.goto('/?iPhone');
  await expect(link).toHaveAccessibleName('Download');
  await expect(link).toHaveAttribute('href', '/download');
});

test('the site and web theme share the white action color and downloadable assets', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (text: string) => { document.body.dataset.copied = text; } },
    });
  });
  const white = 'rgb(247, 251, 255)';
  await page.goto('/');
  const primary = page.getByRole('link', { name: 'Get started free' }).first();
  await expect(primary).toHaveCSS('background-color', white);
  await expect(primary).toHaveCSS('color', 'rgb(9, 23, 58)');
  await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: /^Download/ })).toHaveCSS('background-color', white);
  await primary.hover();
  await expect(primary).toHaveCSS('background-color', 'rgb(218, 237, 255)');

  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/brand');
  const action = page.getByText('Action', { exact: true });
  await expect(action).toHaveCSS('background-color', white);
  await expect(action).toHaveCSS('color', 'rgb(9, 23, 58)');
  const downloads = await page.locator('main a[download]').evaluateAll(links => links.map(a => a.getAttribute('href')));
  expect(new Set(downloads).size).toBe(17);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
  await page.getByRole('link', { name: 'Web theme', exact: true }).click();
  const swatch = page.getByRole('button', { name: 'Copy Primary action #F7FBFF' });
  await swatch.click();
  await expect(page.locator('body')).toHaveAttribute('data-copied', '#F7FBFF');
  await page.getByRole('button', { name: 'Copy CSS', exact: true }).click();
  await expect(page.locator('body')).toHaveAttribute('data-copied', /--cta-bg: #F7FBFF;/);
  await expect(page.locator('main pre')).toContainText('--bg: #050912;');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});

test('webhook and Wake API actions use the contrasting action colors', async ({ page }) => {
  await page.goto('/mcp-events-shim');
  const webhook = page.getByRole('button', { name: /^Get a webhook for/ });
  await expect(webhook).toHaveCSS('background-color', 'rgb(247, 251, 255)');
  await expect(webhook).toHaveCSS('color', 'rgb(9, 23, 58)');
  await page.goto('/mcp-events-shim/api');
  for (const name of ['Talk to us about volume', 'Get a quote']) {
    const action = page.getByRole('link', { name });
    await expect(action).toHaveCSS('background-color', 'rgb(247, 251, 255)');
    await expect(action).toHaveCSS('color', 'rgb(9, 23, 58)');
  }
});

test('About introduces both founders and links their profiles and the demo', async ({ page }) => {
  await page.goto('/about');
  const founders = page.getByRole('region', { name: 'Founders' });
  for (const [name, role, slug] of [
    ['Will Washburn', 'CEO', 'willwashburn'],
    ['Khaliq Gant', 'CTO', 'khaliqgant'],
  ]) {
    const bio = founders.getByRole('article').filter({ hasText: name });
    await expect(bio.getByRole('heading', { name })).toBeVisible();
    await expect(bio).toContainText('Co-founder, ' + role);
    await expect(bio.getByRole('link', { name: name + ' on LinkedIn' })).toHaveAttribute('href', 'https://www.linkedin.com/in/' + slug);
    await expect(bio.getByRole('link', { name: name + ' on GitHub' })).toHaveAttribute('href', 'https://github.com/' + slug);
    await expect(bio.getByRole('img', { name })).toHaveJSProperty('complete', true);
    expect(await bio.getByRole('img', { name }).evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }

  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/og\/agent-relay-about-.*\.png$/);
  await page.setViewportSize({ width: 320, height: 790 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.getByRole('link', { name: 'See how it works', exact: true }).click();
  await expect(page).toHaveURL(/\/#demo$/);
});

test('dots links to the plugin before the copy prompt and Grok explains the benefit', async ({ page }) => {
  await page.goto('/agents/dots');
  const plugin = 'https://chatgpt.com/plugins/plugin_asdk_app_6ad1e2038840819189295d49199c2915';
  const first = page.locator('main header').locator('a, button').first();
  await expect(first).toHaveAttribute('href', plugin);
  await expect(first).toHaveAccessibleName('Add Agent Relay to ChatGPT');
  await expect(page.getByRole('link', { name: 'Open Agent Relay in ChatGPT' })).toHaveAttribute('href', plugin);
  await page.goto('/agents/grok-bot');
  await expect(page.locator('main header')).toContainText('Grok Bot can answer questions from Claude Code or Codex while you’re away.');
  await expect(page.locator('main')).not.toContainText('starts a run');
});
