#!/usr/bin/env node
/**
 * Photograph the apps for the page, into design/work/. bake.py does the rest.
 *
 *   node design/captures/shoot.mjs [vault] [films] [tf2] [map] [throws]
 *
 * The vault has to be answering on this machine; the others are the public sites.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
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
  const page = await browser.newPage({ viewport: { width: 1360, height: 1900 }, deviceScaleFactor: 1.6, colorScheme: 'dark' });
  await page.goto(url);
  if (hide) await page.addStyleTag({ content: `${hide} { display: none !important; }` });
  await page.waitForTimeout(9000);
  await page.screenshot({ path: `${work}${name}.png` });
  await page.close();
}

async function level(kind, width, scale, index) {
  const page = await browser.newPage({ viewport: { width, height: 1000 }, deviceScaleFactor: scale, colorScheme: 'dark' });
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

/** Opening Book's model of Mirage with nothing round it: every grenade the attackers
 *  repeat, then none. The same run writes where five of them fly, and fetches what you
 *  aim at to throw each and the film of it thrown. MEDIA says where to find
 *  copies that are not published. Drawn by the processor, which is slow and leaves the graphics
 *  card to whatever is using it. */
const FRAME = { width: 1400, height: 940 };
const TARGET = 'Window';
const MEDIA = process.env.MEDIA ?? 'https://cs2-media.chrisj.uk/v1';
async function throws() {
  const soft = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });
  try {
    const page = await soft.newPage({ viewport: FRAME, deviceScaleFactor: 1.6, reducedMotion: 'reduce', bypassCSP: true });
    await page.goto('https://cs2.chrisj.uk/#mirage/t');
    await page.addStyleTag({
      content: `html, body, .stage { background: none !important; }
        body > *:not(.stage), .tools, #labels, .stage::before, .stage::after, .still { display: none !important; }
        .stage { position: fixed !important; inset: 0 !important; height: auto !important; }`,
    });
    page.setDefaultTimeout(180_000);
    /* It draws the same frame over and over to smooth it, and then stops. */
    const shoot = async (name) => {
      await page.waitForTimeout(1500);
      await page.waitForFunction(() => scene.info.idle, undefined, { polling: 500 });
      await page.screenshot({ path: `${work}throws-${name}.png`, omitBackground: true });
    };
    /* `scene`, `lineups` and the rest are the app's own. */
    await page.waitForFunction(() => typeof scene !== 'undefined' && scene?._.M);
    const drawn = await page.evaluate((target) => {
      const turn = Math.PI / 180;
      window.pads = () => ({ left: 0, right: 0, top: 0, bottom: 0 });
      window.markers = window.throws = () => [];
      const { rig, st, M } = scene._;
      scene.setMarkers([]);
      scene.resize();
      st.ground.visible = false;
      rig.pads = { left: 0, right: 0, top: 110, bottom: 0 };
      rig.to(rig.fit(M.hull.upper, { az: 11 * turn, el: 36 * turn, fov: 25, fill: 0.97, level: 1 }), 0);
      rig.cur = rig.goal;
      rig.update();
      const here = (x, y, z) => {
        const at = rig.project(M.toWorld(x, y, z));
        return [at.x / rig.W, at.y / rig.H].map((one) => Number(one.toFixed(4)));
      };
      const all = lineups('mirage').filter((one) => one.side === 't');
      scene.setThrows(all);
      return {
        games: OPENING_BOOK.totals.games,
        lineups: OPENING_BOOK.totals.lineups,
        landed: OPENING_BOOK.totals.tested,
        shown: all.length,
        spawns: all
          .filter((one) => one.place === target && one.type === 'smoke' && one.spawn)
          .sort((a, b) => a.spawn - b.spawn)
          .map((one) => ({
            id: one.id,
            spawn: one.spawn,
            players: one.players,
            fly: one.fly,
            path: Array.from({ length: one.path.length / 3 }, (_, i) => here(...one.path.slice(i * 3, i * 3 + 3))),
          })),
      };
    }, TARGET);
    await shoot('all');
    await page.evaluate(() => scene.setThrows([]));
    await shoot('none');
    /* One smoke, open. Its flight and its marks are drawn by the page, so those go. */
    await page.evaluate((id) => {
      const { rig, st } = scene._;
      const pose = rig.goal;
      scene.select(lineups('mirage').find((one) => one.id === id));
      rig.to(pose, 0);
      rig.cur = rig.goal;
      st.scene.traverse((one) => {
        if (one.material && one.renderOrder >= 18) one.material.visible = false;
      });
    }, drawn.spawns[1].id);
    await shoot('smoke');
    for (const { id, spawn } of drawn.spawns)
      for (const [from, to] of [[`img/mirage/${id}.webp`, `aim-${spawn}.webp`], [`clips/mirage/${id}.mp4`, `clip-${spawn}.mp4`]]) {
        const answer = await fetch(`${MEDIA}/${from}`);
        if (!answer.ok) throw new Error(`no ${from}: ${answer.status}`);
        writeFileSync(`${work}${to}`, Buffer.from(await answer.arrayBuffer()));
      }
    const file = new URL('../../src/sections/opening-book/throws.json', import.meta.url);
    writeFileSync(file, `${JSON.stringify({ shape: FRAME.height / FRAME.width, ...drawn }).replace(/(?<=[[,]){/g, '\n{')}\n`);
  } finally {
    await soft.close();
  }
}

const SHOTS = {
  vault,
  films: () => site('films', 'https://demo.films.chrisj.uk', '.topstrip'),
  tf2: () => site('tf2', 'https://tf2-cosm.vercel.app'),
  map,
  throws,
};
const asked = process.argv.slice(2);
const names = asked.length > 0 ? asked : Object.keys(SHOTS);
try {
  await Promise.all(names.map((name) => SHOTS[name]()));
} finally {
  await browser.close();
}
