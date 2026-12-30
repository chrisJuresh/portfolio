#!/usr/bin/env node
/* ============================================================================
   recapture-eater.mjs — take the Eater Map's Slab and Cards again, in one go.

     node design/tools/recapture-eater.mjs            # everything
     node design/tools/recapture-eater.mjs --look     # only build and photograph this tree

   It brings an Eater checkout up to origin/main, gives it its data, takes the Slab
   and the Cards into THIS tree, builds, and writes two small pictures to look at.
   docs/agents/recapture.md is the runbook: what to look at and what was decided.

   EATER_CHECKOUT uses a checkout as it stands, and never updates it. Otherwise the
   app is cloned into this machine's temp folder and kept there for next time. The
   restaurant data comes from a private repository through `gh`, and never leaves
   that checkout.

   One browser at a time, throughout.
   ========================================================================== */

import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { open, settle } from '../../scripts/checks/lib/page.mjs';
import { serve } from '../../scripts/checks/lib/serve.mjs';

const ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const WORK = join(tmpdir(), 'portfolio-recapture');
const LOOK = join(WORK, 'look');
const APP_SHOT = join(LOOK, 'app.png');
const SLAB = join(ROOT, 'portfolio', 'img', 'eater', 'slab.webp');
const SLAB_TS = join(ROOT, 'src', 'sections', 'eater-map', 'slab.ts');
const APP = 'https://github.com/chrisJuresh/eater-map-site.git';
const DATA = 'repos/chrisJuresh/eater-map-data/contents';

/** Two captures of one map differ where labels jostled for room. Below this share
 *  of the picture, that is all it was, and the old file is kept. */
const LABELS_MOVED = 0.01;

mkdirSync(LOOK, { recursive: true });

/** Run something quietly, and say what it said only when it fails. */
function run(command, args, { cwd = ROOT, env = {}, shell = false, ok = [0] } = {}) {
  const done = spawnSync(command, args, {
    cwd,
    env: { ...process.env, ...env },
    shell,
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
  });
  if (done.error || !ok.includes(done.status ?? 1)) {
    console.error(`\nrecapture: ${command} ${args.join(' ')} failed in ${cwd}`);
    console.error(String(done.error ?? `${done.stdout}\n${done.stderr}`).trim().split('\n').slice(-25).join('\n'));
    process.exit(1);
  }
  return done.stdout;
}
const node = (script, args, options) => run(process.execPath, [script, ...args], options);
const pnpm = (args, options) => run('pnpm', args, { ...options, shell: true });
const say = (line) => console.log(`recapture: ${line}`);

/* ---- the app ------------------------------------------------------------- */

function checkout() {
  const named = process.env.EATER_CHECKOUT;
  if (named) return resolve(named);
  const at = join(WORK, 'eater');
  if (!existsSync(join(at, '.git'))) {
    run('git', ['clone', '--quiet', '--branch', 'main', APP, at]);
  } else {
    run('git', ['pull', '--quiet', '--ff-only'], { cwd: at });
  }
  return at;
}

/** The dataset, and what the app builds out of it. Fetched every run: which places
 *  are open is most of what the capture shows. */
function data(eater) {
  mkdirSync(join(eater, 'data'), { recursive: true });
  for (const [from, to] of [['restaurants.json', 'restaurants.raw.json'], ['place-status.json', 'place-status.json']]) {
    const raw = run('gh', ['api', '-H', 'Accept: application/vnd.github.raw', `${DATA}/${from}`]);
    writeFileSync(join(eater, 'data', to), raw);
  }
  node('scripts/dedupe.mjs', ['--write'], { cwd: eater });
  node('scripts/site-data.mjs', [], { cwd: eater });
}

/* ---- the Slab ------------------------------------------------------------ */

/** The share of two pictures that is not the same, or 1 when they are not one size. */
async function apart(browser, one, other) {
  const page = await browser.newPage();
  try {
    return await page.evaluate(async (sources) => {
      const [a, b] = await Promise.all(
        sources.map(async (source) => {
          const image = new Image();
          image.src = source;
          await image.decode();
          const canvas = new OffscreenCanvas(image.width, image.height);
          const ink = /** @type {OffscreenCanvasRenderingContext2D} */ (canvas.getContext('2d'));
          ink.drawImage(image, 0, 0);
          return ink.getImageData(0, 0, image.width, image.height).data;
        }),
      );
      if (a.length !== b.length) return 1;
      let moved = 0;
      for (let i = 0; i < a.length; i += 4) {
        const by = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
        if (by > 60) moved += 1;
      }
      return moved / (a.length / 4);
    }, [one, other].map((path) => `data:image/webp;base64,${readFileSync(path).toString('base64')}`));
  } finally {
    await page.close();
  }
}

async function slab(env) {
  const fresh = join(WORK, 'slab.webp');
  node('design/eater-slab/capture-slab.mjs', ['--out', fresh], { env });
  const browser = await chromium.launch();
  const moved = await apart(browser, SLAB, fresh).finally(() => browser.close());
  if (moved < LABELS_MOVED) {
    say(`Slab unchanged (${(moved * 100).toFixed(2)}% of it differs, which is labels), so the old one stays`);
    return;
  }
  copyFileSync(fresh, SLAB);
  const stamp = createHash('sha256').update(readFileSync(SLAB)).digest('hex').slice(0, 8);
  writeFileSync(SLAB_TS, readFileSync(SLAB_TS, 'utf8').replace(/\?v=[0-9a-f]{8}/, `?v=${stamp}`));
  say(`Slab taken: ${(moved * 100).toFixed(0)}% of it differs, ${Math.round(statSync(SLAB).size / 1024)} KB, stamped ${stamp}`);
}

/* ---- the pictures to look at --------------------------------------------- */

/** This tree's drawing beside the app it is a drawing of, then the Exploded View. */
async function look() {
  const { origin, close } = await serve(join(ROOT, 'dist'));
  const browser = await chromium.launch();
  const wrote = [];
  try {
    const shoot = async (viewport, name, clip) => {
      const { context, page } = await open(browser, origin, { viewport });
      try {
        await settle(page);
        await page.evaluate(() => {
          /** @type {any} */ (window).portfolio?.snapping?.(false);
          document.querySelector('.eater-map')?.scrollIntoView();
        });
        // The Lift is 2.2s, and it starts when the page arrives here.
        await page.waitForTimeout(3500);
        const path = join(LOOK, name);
        await (clip ? page.locator(clip).first() : page).screenshot({ path });
        return path;
      } finally {
        await context.close();
      }
    };

    const drawn = await shoot({ width: 393, height: 852 }, 'drawn.png', '.eater-map__slab');
    if (existsSync(APP_SHOT)) {
      const page = await browser.newPage({ viewport: { width: 800, height: 852 } });
      const [app, ours] = [APP_SHOT, drawn].map((path) => `data:image/png;base64,${readFileSync(path).toString('base64')}`);
      await page.setContent(
        `<body style="margin:0;display:flex;gap:14px;background:#888"><img src="${app}" width=393 height=852><img src="${ours}" width=393 height=852>`,
      );
      await page.waitForTimeout(300);
      wrote.push(join(LOOK, 'phone.png'));
      await page.screenshot({ path: wrote[0] });
      await page.close();
    }
    wrote.push(await shoot({ width: 1440, height: 900 }, 'desk.png'));
    wrote.push(await shoot({ width: 1100, height: 700 }, 'short.png'));
  } finally {
    await browser.close();
    await close();
  }
  return wrote;
}

/* ---- the run ------------------------------------------------------------- */

if (!process.argv.includes('--look')) {
  const eater = checkout();
  pnpm(['install', '--frozen-lockfile', '--prefer-offline', '--silent'], { cwd: eater });
  data(eater);
  say(`${eater} is at ${run('git', ['log', '-1', '--format=%h %s'], { cwd: eater }).trim()}`);
  const env = { EATER_CHECKOUT: eater };
  await slab(env);
  console.log(node('design/eater-cards/vendor.mjs', ['--write', '--shot', APP_SHOT], { env }).trim());
}
pnpm(['build']);
const pictures = await look();
say(`look at these:\n${pictures.map((path) => `  ${path}`).join('\n')}`);
say('phone.png is the app on the left and this page on the right. git diff says what moved.');
