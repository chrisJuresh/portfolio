/**
 * The Opening Book Section's Model: one CS2 map lit from sunrise to sunset.
 *
 *   node design/opening-book/model.mjs <folder holding Opening Book's index.html>
 *
 * Opens the app headless, holds its camera at one angle and walks its own sun
 * from the CT look to the T look, so every frame is the app's renderer and the
 * app's two themes rather than a tint laid over one picture. Writes into
 * src/sections/opening-book/assets/:
 *
 *   sunrise-<w>.avif, sunset-<w>.avif   the two ends, sharp
 *   sun/sun-00.avif … sun-NN.avif       the Day, smaller, in equal steps
 *   model.json                          where the throws and the places fall on
 *                                       that picture, as shares of it
 *
 * The app is read and never written. It needs a GPU for the shadows; the flags
 * below are the ones its own stills are taken with.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';

const APP = process.argv[2];
if (!APP || !fs.existsSync(path.join(APP, 'index.html'))) {
  console.error('usage: node design/opening-book/model.mjs <folder holding index.html>');
  process.exit(2);
}
const OUT = path.resolve(import.meta.dirname, '../../src/sections/opening-book/assets');

/** Lower than the app's own 47 degrees, so the map lies under a horizon a sun can cross. */
const CAMERA = { az: 11, el: 37, fov: 23 };
const MAP = 'mirage';
const DRAWN = { width: 2240, height: 1480 };
const ENDS = [1920, 1120];
const STEPS = 28;
const STEP_WIDTH = 1120;
/** How many throws and how many named places each side carries, the most thrown first. */
const THROWS = 8;
const PLACES = 7;

const TYPES = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2',
};
const server = http.createServer((request, response) => {
  const asked = decodeURIComponent((request.url ?? '/').split('?')[0]);
  const file = path.join(APP, asked === '/' ? 'index.html' : asked);
  fs.readFile(file, (error, body) => {
    response.writeHead(error ? 404 : 200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
    response.end(error ? '' : body);
  });
});
await new Promise((ready) => server.listen(0, '127.0.0.1', ready));
const origin = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch({
  args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'],
});
try {
  const context = await browser.newContext({ viewport: { width: 1000, height: 700 }, reducedMotion: 'reduce' });
  await context.addInitScript(() => localStorage.setItem('theme', 'dark'));
  const page = await context.newPage();
  await page.goto(`${origin}/#${MAP}/ct`);
  await page.waitForFunction(() => !document.querySelector('#wait').textContent, null, { timeout: 30_000 });
  await page.waitForTimeout(1500);

  // The app's snapshot() fits the whole map to the picture from its own angle.
  // Everything here keeps that and answers it with another angle.
  await page.evaluate(({ az, el, fov }) => {
    const rad = Math.PI / 180;
    const { rig } = scene._;
    const fit = rig.fit.bind(rig);
    rig.fit = (points, options) => fit(points, { ...options, az: az * rad, el: el * rad, fov });
  }, CAMERA);

  const frame = async (k) => {
    const url = await page.evaluate(async ({ k, width, height }) => {
      const { st: studio } = scene._;
      studio.retheme(THEMES.ct.dark)(1);
      studio.retheme(THEMES.t.dark)(k);
      return scene.snapshot(width, height, { type: 'image/png' });
    }, { k, ...DRAWN });
    return Buffer.from(url.split(',')[1], 'base64');
  };

  const sunset = await frame(1);
  const { info } = await sharp(sunset).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 4 }).toBuffer({ resolveWithObject: true });
  const crop = { left: -info.trimOffsetLeft, top: -info.trimOffsetTop, width: info.width, height: info.height };
  const cut = (png) => sharp(png).extract(crop);

  fs.mkdirSync(path.join(OUT, 'sun'), { recursive: true });
  for (const [name, png] of [['sunrise', await frame(0)], ['sunset', sunset]]) {
    for (const width of ENDS) {
      await cut(png).resize({ width }).avif({ quality: 62, effort: 6 }).toFile(path.join(OUT, `${name}-${width}.avif`));
    }
  }
  let bytes = 0;
  for (let i = 0; i < STEPS; i += 1) {
    const file = path.join(OUT, 'sun', `sun-${String(i).padStart(2, '0')}.avif`);
    await cut(await frame(i / (STEPS - 1))).resize({ width: STEP_WIDTH }).avif({ quality: 46, effort: 5 }).toFile(file);
    bytes += fs.statSync(file).size;
  }

  // Where the throws and the places fall, through the same camera the pictures went through.
  const drawn = {};
  for (const side of ['ct', 't']) {
    await page.evaluate((hash) => { location.hash = hash; }, `#${MAP}/${side}`);
    await page.waitForTimeout(900);
    drawn[side] = await page.evaluate(({ width, height, crop, throwsWanted, placesWanted }) => {
      const { rig, M } = scene._;
      const kept = [rig.W, rig.H, rig.pads, rig.cur, rig.fp];
      rig.W = width; rig.H = height; rig.pads = { left: 0, top: 0, right: 0, bottom: 0 }; rig.fp = 0;
      rig.cur = rig.fit(M.hull.upper, { fill: 0.96, level: 1 });
      rig.jx = 0; rig.jy = 0; rig.update();
      const at = (x, y, z) => {
        const p = rig.project(M.toWorld(x, y, z));
        return [(p.x - crop.left) / crop.width, (p.y - crop.top) / crop.height].map((n) => Math.round(n * 1e4) / 1e4);
      };
      const found = {
        throws: throws().slice(0, throwsWanted).map((l) => ({
          id: l.id, type: l.type, place: l.place, rounds: l.uses, players: l.players,
          path: Array.from({ length: l.path.length / 3 }, (_, i) => at(l.path[i * 3], l.path[i * 3 + 1], l.path[i * 3 + 2])),
        })),
        places: places().slice(0, placesWanted).map((g) => ({ name: g.name, count: g.ls.length, at: at(g.x, g.y, g.z) })),
      };
      [rig.W, rig.H, rig.pads, rig.cur, rig.fp] = kept;
      return found;
    }, { ...DRAWN, crop, throwsWanted: THROWS, placesWanted: PLACES });
  }
  fs.writeFileSync(path.join(OUT, 'model.json'), `${JSON.stringify({ width: crop.width, height: crop.height, steps: STEPS, ...drawn }, null, 1)}\n`);
  console.log(`${crop.width}x${crop.height}, ${STEPS} steps in ${Math.round(bytes / 1024)} KB`);
} finally {
  await browser.close();
  server.close();
}
