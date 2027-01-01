#!/usr/bin/env node
/**
 * The social card, portfolio/img/og.jpg: the first screen at dusk with the name
 * where the word goes. Needs `pnpm preview` serving a current build.
 *
 *   node design/og/shoot.mjs [http://localhost:4321]
 */
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const origin = process.argv[2] ?? 'http://localhost:4321';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: 'light' });
await page.goto(`${origin}/portfolio`);
await page.addStyleTag({
  content: `
    .front-screen { --word: 10.5rem !important; --word-at: 9svh !important; }
    .front-screen__word { opacity: 1 !important; animation: none !important; }
    .front-screen__col, .front-screen__moon { visibility: hidden !important; }
  `,
});
await page.evaluate(() => {
  document.querySelector('.front-screen__word').textContent = 'Christian Juresh';
  const scene = document.querySelector('.front-screen__scene');
  scrollTo({ top: (scene.offsetHeight - innerHeight) * 0.58, behavior: 'instant' });
});
await page.waitForFunction(() =>
  Array.from(document.querySelectorAll('.front-screen__scene .photo')).every(
    (photo) => photo.getClientRects().length === 0 || 'photoDrawn' in photo.dataset,
  ),
);
await page.waitForTimeout(1500);
await page.screenshot({
  path: fileURLToPath(new URL('../../portfolio/img/og.jpg', import.meta.url)),
  type: 'jpeg',
  quality: 88,
});
await browser.close();
