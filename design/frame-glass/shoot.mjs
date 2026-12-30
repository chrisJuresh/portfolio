/**
 * The two stills the clip's THEME is chosen between. The vault has to be answering.
 *
 *   node design/frame-glass/shoot.mjs
 *
 * Writes design/frame-glass/local/grid-light.png and grid-dark.png: the first frame of the
 * desktop clip in either theme, at the clip's own size, so one dropped into the studio's Frame
 * is framed as the clip is. A colour does not need a second clip to be judged.
 */
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { choosePhotos, openVault } from '../censor/vault-page.mjs';

const OUT = fileURLToPath(new URL('./local/', import.meta.url));

await mkdir(OUT, { recursive: true });
const photos = await choosePhotos();
const browser = await chromium.launch();
for (const theme of ['light', 'dark']) {
  const page = await openVault(browser, 'desktop', photos, theme);
  const read = await page.evaluate(() => document.documentElement.dataset.theme);
  await page.screenshot({ path: `${OUT}grid-${theme}.png` });
  await page.close();
  console.log(read === theme ? `grid-${theme}.png` : `asked for ${theme} and the page is ${read}`);
}
await browser.close();
console.log(`in ${OUT}, which is ignored: they are photographs`);
