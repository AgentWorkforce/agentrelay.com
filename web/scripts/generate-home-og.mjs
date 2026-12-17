// Run from web: node scripts/generate-home-og.mjs
// Set PLAYWRIGHT_CHANNEL=chrome to use an installed Chrome instead of bundled Chromium.
// Local asset rendering only. No deployed preview is needed.
import { chromium } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createJiti } from 'jiti';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const jiti = createJiti(import.meta.url, { jsx: { runtime: 'automatic' } });
const { BrandLockup, loadBrandFonts } = await jiti.import('../lib/og/template.tsx');
const { HOME_HERO_TITLE_LINES } = await jiti.import('../lib/home-copy.ts');
const { HOME_OG_IMAGE_PATH, shareHeadlines, shareImage } = await jiti.import('../lib/og-meta.ts');
const earth = await readFile(new URL('../public/img/relay-earth.webp', import.meta.url), 'base64');

const { fonts } = await loadBrandFonts();
const heading = fonts.find(font => font.name === 'Sora' && font.weight === 700);
if (!heading) throw new Error('The Sora heading font is required to render the homepage card');
const brand = renderToStaticMarkup(React.createElement(BrandLockup, { scale: 1.3 }));

const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.setContent(`<!doctype html><html><head><style>
    @font-face { font-family: Sora; font-weight: 700; src: url(data:font/woff;base64,${Buffer.from(heading.data).toString('base64')}); }
    body { margin: 0; height: 630px; overflow: hidden; color: white; background: radial-gradient(ellipse at bottom, #0a2250, transparent 75%), #030712; }
    main { display: grid; justify-items: center; padding-top: 64px; text-align: center; }
    h1 { width: 1080px; margin: 49px 0 0; font: 700 94px/1.07 Sora, sans-serif; letter-spacing: -.06em; }
    h1 span { display: block; color: #badbff; }
    img { position: absolute; z-index: -1; top: 273px; width: 100%; mask-image: linear-gradient(transparent, black 32%); }
  </style></head><body><main>
    ${brand}
    <h1></h1>
    <img src="data:image/webp;base64,${earth}" alt="" />
  </main></body></html>`);
  const cards = { home: HOME_HERO_TITLE_LINES, ...shareHeadlines };
  for (const [card, lines] of Object.entries(cards)) {
    await page.locator('h1').evaluate(async (element, [first, second]) => {
      const accent = document.createElement('span');
      accent.textContent = second;
      element.replaceChildren(first, accent);
      element.style.fontSize = '94px';
      await document.fonts.load('700 94px Sora');
      while (element.offsetHeight > parseFloat(element.style.fontSize) * 2.2 && parseFloat(element.style.fontSize) > 64) {
        element.style.fontSize = parseFloat(element.style.fontSize) - 2 + 'px';
      }
    }, lines);
    const box = await page.locator('h1').boundingBox();
    if (box.x < 40 || box.height > 210 || box.y + box.height > 390) throw new Error(`Card overflow: ${card}`);
    const path = card === 'home' ? HOME_OG_IMAGE_PATH : new URL(shareImage(card).url).pathname;
    await page.screenshot({ path: fileURLToPath(new URL(`../public${path}`, import.meta.url)) });
  }
} finally {
  await browser.close();
}
