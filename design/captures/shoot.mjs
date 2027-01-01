#!/usr/bin/env node
/**
 * Photograph the apps for the page, into design/work/. bake.py does the rest.
 *
 *   node design/captures/shoot.mjs [vault] [films] [tf2] [map] [book]
 *
 * The vault has to be answering on this machine; the others are the public sites.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { book } from './book-page.mjs';
import { VIEWS, choosePhotos, openVault, places } from './vault-page.mjs';

const work = fileURLToPath(new URL('../work/', import.meta.url));
mkdirSync(work, { recursive: true });

/** Noble Rot Soho, picked, with the map centred on it: every level shares this centre. */
const PICKED = '?r=ZXQzMTptYXA6MjU4NTA%3A005';
const CENTRE = '51.51487/-0.13125';
/** One and a half zoom levels apart, which EaterMap.astro's FACTOR has to agree with. */
const LEVELS = [10.2, 11.7, 13.2, 14.7, 16.2];
const MAP_ALONE = `
  .topbar, .zoom-controls, .filters, .credit, .notices, .details-panel, .results-shell,
  .results-panel, .lines-dock, .lines-popup, .maplibregl-control-container { display: none !important; }
  .app-shell { display: block !important; }
  .map { position: fixed !important; inset: 0 !important; width: 100vw !important; height: 100vh !important; }
`;

const browser = await chromium.launch();

async function vault() {
  const photos = await choosePhotos();
  const drawn = {};
  for (const [name, { width, height }] of Object.entries(VIEWS)) {
    const page = await openVault(browser, name, photos, 'dark');
    drawn[name] = { width, height, stacks: await places(page) };
    await page.screenshot({ path: `${work}vault-${name}.png` });
    await page.close();
  }
  /* The page's photographs fly to these. */
  const file = new URL('../../src/sections/photo-gallery/places.json', import.meta.url);
  writeFileSync(file, `${JSON.stringify(drawn).replace(/(?<=\[)(?=\[)|(?<=\],)(?=\[)/g, '\n')}\n`);
}

async function site(name, url, hide) {
  const page = await browser.newPage({ viewport: { width: 1360, height: 1900 }, deviceScaleFactor: 1.6, colorScheme: 'dark', bypassCSP: true });
  await page.goto(url);
  if (hide) await page.addStyleTag({ content: `${hide} { display: none !important; }` });
  await page.waitForTimeout(9000);
  await page.screenshot({ path: `${work}${name}.png` });
  await page.close();
}

async function level(kind, width, scale, index) {
  const page = await browser.newPage({ viewport: { width, height: 1000 }, deviceScaleFactor: scale, colorScheme: 'dark', bypassCSP: true });
  const query = index === LEVELS.length - 1 ? PICKED : '';
  await page.goto(`https://eater.chrisj.uk/${query}#${LEVELS[index]}/${CENTRE}`);
  await page.addStyleTag({ content: MAP_ALONE });
  await page.waitForTimeout(1500);
  await page.evaluate(() => dispatchEvent(new Event('resize')));
  await page.waitForTimeout(6000);
  await page.screenshot({ path: `${work}map-${kind}-${index}.png` });
  await page.close();
}

async function map() {
  const one = async (kind, width, scale) => {
    for (const index of LEVELS.keys()) await level(kind, width, scale, index);
  };
  await Promise.all([one('wide', 1600, 1.6), one('tall', 480, 2)]);
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 3, colorScheme: 'dark' });
  await page.goto(`https://eater.chrisj.uk/${PICKED}#${LEVELS.at(-1)}/${CENTRE}`);
  await page.waitForTimeout(6000);
  await page.locator('.lines-popup').first().screenshot({ path: `${work}stations.png` });
  await page.close();
}

const SHOTS = {
  vault,
  films: () => site('films', 'https://demo.films.chrisj.uk', '.topstrip'),
  tf2: () => site('tf2', 'https://tf2-cosm.vercel.app'),
  map,
  book: () => book(work),
};
const asked = process.argv.slice(2);
const names = asked.length > 0 ? asked : Object.keys(SHOTS);
try {
  await Promise.all(names.map((name) => SHOTS[name]()));
} finally {
  await browser.close();
}
