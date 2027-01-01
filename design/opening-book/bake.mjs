/**
 * Bakes the Opening Book Section's Model, its Throws and the pictures its Tablet shows.
 *
 *   node design/opening-book/bake.mjs <the cs2 project> <its filmed media>
 *
 * The second is the folder its recordings are cut into: `img/<map>/` and `clips/<map>/`. Neither
 * is fetched, so this bakes what has been filmed and not only what has been published.
 *
 * `--draft` renders with few samples and writes a contact picture to
 * `design/opening-book/sheets/` (ignored) instead of the Section's assets, which is how the
 * camera below was chosen: `--draft --pose '{"az":-18,"el":40}'`.
 *
 * ONE CAMERA FOR BOTH. The Model is a picture and the Throws are drawn over it as SVG, so the
 * paths are put through the very camera the picture was taken with, in the same page, before
 * either is written. Nothing on the site knows a game coordinate.
 *
 * The scene is the cs2 project's own (`scene.js`), so the Model here is the one its readers
 * see. It is drawn on the CPU at idle priority: this was first run on a PC that was filming the
 * game at the time.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { GHOSTS, MAP, POSE, SIZE, THROWS } from './choices.mjs';

os.setPriority(os.constants.priority.PRIORITY_LOW);

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const draft = args.includes('--draft');
const [tree, media] = args;
if (!tree || !fs.existsSync(path.join(tree, 'scene.js')) || !media || !fs.existsSync(path.join(media, 'clips'))) {
  console.error('usage: node design/opening-book/bake.mjs <cs2 project> <filmed media> [--draft] [--pose <json>]');
  process.exit(1);
}
const pose = { ...POSE, ...JSON.parse(option('--pose') ?? '{}') };
const out = draft
  ? path.join(here, 'sheets')
  : path.join(here, '../../src/sections/opening-book/assets');
fs.mkdirSync(out, { recursive: true });

/* ---- the data ------------------------------------------------------------ */

const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(tree, 'data.js'), 'utf8'), sandbox);
const map = sandbox.window.OPENING_BOOK?.maps[`de_${MAP}`];
if (!map?.lineups) throw new Error(`data.js has no ${MAP}`);
const lineups = new Map(map.lineups.map((l) => [l.id.replace(`${MAP}-`, ''), l]));
const chosen = THROWS.map((id) => {
  const l = lineups.get(id);
  if (!l) throw new Error(`no lineup ${id} on ${MAP}`);
  if (l.clip !== true) throw new Error(`${id} has no confirmed clip`);
  return { key: id, l };
});
const ghosts = map.lineups
  .filter((l) => l.side === 't' && l.clip === true && !THROWS.includes(l.id.replace(`${MAP}-`, '')))
  .sort((a, b) => b.uses - a.uses)
  .slice(0, GHOSTS);

/* ---- the picture, and the paths through its camera ------------------------ */

const W = draft ? SIZE.w / 2 : SIZE.w;
const H = draft ? SIZE.h / 2 : SIZE.h;
const browser = await chromium.launch({
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({ viewport: { width: 400, height: 300 } });
page.on('pageerror', (e) => console.error('page:', e.message));
await page.route('http://ob.test/**', (route) => {
  const { pathname } = new URL(route.request().url());
  if (pathname === '/') {
    return route.fulfill({
      contentType: 'text/html',
      body: '<canvas id="c" style="width:400px;height:300px"></canvas><div id="l"></div><script src="/scene.js"></script>',
    });
  }
  const file = path.join(tree, pathname);
  if (!fs.existsSync(file)) return route.fulfill({ status: 404 });
  if (pathname === '/scene.js' && draft) {
    return route.fulfill({
      contentType: 'text/javascript',
      body: fs.readFileSync(file, 'utf8').replace('oe<=24', 'oe<=3'),
    });
  }
  return route.fulfill({ path: file });
});
await page.goto('http://ob.test/');
const shot = await page.evaluate(
  async ({ id, pose: p, W: w, H: h, paths }) => {
    const s = window.Maquette.create({
      canvas: document.querySelector('#c'),
      labels: document.querySelector('#l'),
      reducedMotion: true,
      models: '/models/',
      theme: { ground: '#000000' },
    });
    await s.loadMap(id);
    s._.tw.tick?.(5000);
    const { rig } = s._;
    const real = rig.fit.bind(rig);
    const turn = Math.PI / 180;
    rig.fit = (points, o) => real(points, { ...o, az: p.az * turn, el: p.el * turn, fov: p.fov, fill: p.fill });
    const url = await s.snapshot(w, h, { fill: p.fill });
    // The snapshot's camera is still the rig's: the next frame is what would move it.
    const { M } = s._;
    const [rw, rh] = [rig.W, rig.H];
    rig.W = w;
    rig.H = h;
    const to = ([x, y, z]) => {
      const v = rig.project(M.toWorld(x, y, z));
      return [v.x / w, v.y / h];
    };
    const projected = paths.map((points) => points.map(to));
    rig.W = rw;
    rig.H = rh;
    return { url, projected };
  },
  {
    id: MAP,
    pose,
    W,
    H,
    paths: [...chosen.map((c) => c.l), ...ghosts].map((l) => {
      const points = [];
      for (let i = 0; i < l.path.length; i += 3) points.push(l.path.slice(i, i + 3));
      // Where the thrower stands, and where it lands: the first and the last of every list.
      return [l.stand, ...points, l.land];
    }),
  },
);
await browser.close();
const picture = Buffer.from(shot.url.split(',')[1], 'base64');

/* ---- the paths, as the SVG draws them ------------------------------------- */

const r = (n) => Math.round(n * 10) / 10;
const at = ([x, y]) => [r(x * SIZE.w), r(y * SIZE.h)];

/**
 * A Catmull-Rom spline through the flight's own points, written as cubics. CENTRIPETAL, because the
 * points are not evenly spaced: the even kind puts a kink in an arc wherever two lie close together.
 */
function curve(points) {
  const p = points.map(at).filter((one, i, all) => i === 0 || Math.hypot(one[0] - all[i - 1][0], one[1] - all[i - 1][1]) > 0);
  const gap = (one, two) => Math.sqrt(Math.hypot(two[0] - one[0], two[1] - one[1]));
  let d = `M${p[0].join(' ')}`;
  for (let i = 0; i < p.length - 1; i += 1) {
    const [a, b, c, e] = [p[i - 1], p[i], p[i + 1], p[i + 2]];
    const v = gap(b, c);
    const u = a ? gap(a, b) : 0;
    const w = e ? gap(c, e) : 0;
    const out = a ? [0, 1].map((n) => b[n] + (v * v * (b[n] - a[n]) + u * u * (c[n] - b[n])) / (3 * u * (u + v))) : b;
    const into = e ? [0, 1].map((n) => c[n] - (v * v * (e[n] - c[n]) + w * w * (c[n] - b[n])) / (3 * w * (w + v))) : c;
    d += `C${[...out, ...into, ...c].map(r).join(' ')}`;
  }
  return d;
}

const ov = map.ov;
const radar = ([x, y]) => [r(((x - ov.x) / ov.s / 1024) * 1000), r(((ov.y - y) / ov.s / 1024) * 1000)];
const drawn = chosen.map(({ key, l }, i) => {
  const points = shot.projected[i];
  return {
    key,
    type: l.type,
    name: l.name,
    jump: l.jump,
    air: l.air === true,
    move: l.move,
    dir: l.dir ?? null,
    button: l.btn,
    crouch: l.crouch,
    fly: l.fly,
    spawn: l.spawn ?? null,
    where: l.where ?? null,
    aim: l.aim ?? null,
    t: l.t,
    rounds: l.uses,
    repeat: l.repeat,
    players: l.players,
    stand: at(points[0]),
    land: at(points.at(-1)),
    path: curve(points.slice(1, -1)),
    radar: { stand: radar(l.stand), land: radar(l.land) },
  };
});
const ghostPaths = ghosts.map((_, i) => curve(shot.projected[chosen.length + i].slice(1, -1)));

if (draft) {
  const colour = { smoke: '#f2ede4', molotov: '#ea8a6c', flash: '#ecd27c', he: '#9acb9f' };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE.w} ${SIZE.h}" width="${W}" height="${H}" fill="none" stroke-linecap="round">
    ${ghostPaths.map((d) => `<path d="${d}" stroke="#fff" stroke-opacity=".3" stroke-width="2"/>`).join('')}
    ${drawn.map((t) => `<path d="${t.path}" stroke="${colour[t.type]}" stroke-width="5"/><circle cx="${t.stand[0]}" cy="${t.stand[1]}" r="12" fill="${colour[t.type]}"/><circle cx="${t.land[0]}" cy="${t.land[1]}" r="18" stroke="${colour[t.type]}" stroke-width="4"/><text x="${t.stand[0] + 18}" y="${t.stand[1]}" font-size="34" fill="#fff">${t.key}</text>`).join('')}</svg>`;
  const name = `az${pose.az}-el${pose.el}.png`;
  await sharp({ create: { width: W, height: H, channels: 3, background: '#000' } })
    .composite([{ input: picture }, { input: Buffer.from(svg) }])
    .png()
    .toFile(path.join(out, name));
  console.log(path.join(out, name));
  process.exit(0);
}

for (const width of SIZE.widths) {
  const file = path.join(out, `${MAP}-model-${width}.webp`);
  await sharp(picture).resize(width).webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(file);
}
await sharp(path.join(tree, `assets/${MAP}-radar.png`))
  .resize(480)
  .webp({ quality: 80, effort: 6 })
  .toFile(path.join(out, `${MAP}-radar.webp`));

/* ---- what the Tablet shows: where to aim, where to stand, and the throw ---- */

for (const { key, l } of chosen) {
  const filmed = (kind, name) => path.join(media, kind, MAP, `${l.id}${name}`);
  await sharp(filmed('img', '.webp')).resize(880).webp({ quality: 74, effort: 6 }).toFile(path.join(out, `${MAP}-${key}.webp`));
  await sharp(filmed('img', '-stand.webp')).resize(480).webp({ quality: 72, effort: 6 }).toFile(path.join(out, `${MAP}-${key}-stand.webp`));
  fs.copyFileSync(filmed('clips', '.mp4'), path.join(out, `${MAP}-${key}.mp4`));
}

fs.writeFileSync(
  path.join(out, 'throws.json'),
  `${JSON.stringify({ rounds: map.rounds, size: [SIZE.w, SIZE.h], throws: drawn, ghosts: ghostPaths }, null, 1)}\n`,
);
for (const f of fs.readdirSync(out).sort()) console.log(f, fs.statSync(path.join(out, f)).size);
