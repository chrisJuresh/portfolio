#!/usr/bin/env node
/* ============================================================================
   vendor.mjs — the Eater app's Cards, taken off the running app and committed.

     node design/eater-cards/vendor.mjs            # regenerate and report
     node design/eater-cards/vendor.mjs --write    # …and take the difference
     node design/eater-cards/vendor.mjs --check    # is the copy stale? (no browser)
     node design/eater-cards/vendor.mjs --shot app.png   # …and photograph the app

   It opens the app as a dark phone, searches, picks the restaurant, and hands the
   four surfaces that are then on screen to the app's own collector in one go. So
   the Cards are one real moment of the app, in its own colours.

   Every number and selector is in config.json. README.md says what each decision
   is for. The output lands in the Section's own folder because check-source.mjs
   lets a Section import from nowhere else.
   ========================================================================== */

import { spawn, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MANIFEST, files, report, staleness } from './compare.mjs';
import { auditRowCap, capModule, planRowCap } from './rows.mjs';

const HERE = fileURLToPath(new URL('.', import.meta.url)).replace(/[\\/]+$/, '');
const ROOT = resolve(HERE, '..', '..');

function fail(message, ...rest) {
  console.error(`error: ${message}`);
  for (const line of rest) console.error(`  ${line}`);
  process.exit(1);
}

/* ---- arguments ----------------------------------------------------------- */

const argv = process.argv.slice(2);
function option(name) {
  const at = argv.indexOf(`--${name}`);
  if (at === -1) return undefined;
  const value = argv[at + 1];
  if (value === undefined || value.startsWith('--')) fail(`--${name} takes a value`);
  return value;
}
const WRITE = argv.includes('--write');
const CHECK_ONLY = argv.includes('--check');

const config = JSON.parse(readFileSync(join(HERE, 'config.json'), 'utf8'));
const RESTAURANT = option('restaurant') ?? config.restaurant;
const QUERY = option('query') ?? config.query;
const SHOT = option('shot');
const OUT = join(ROOT, config.out);

/* ---- the Eater checkout -------------------------------------------------- */

/**
 * Where the app is.
 *
 * Two candidates and both are reported when neither answers, because the one
 * that works depends on where this is run from: a session in the main checkout
 * has the sibling directory beside it, and a session in a worktree does not —
 * `.claude/worktrees/<name>/../eater` is not anything. So the main checkout is
 * asked for as well, through the git directory every worktree of this repository
 * shares.
 */
function eaterRoot() {
  const named = process.env[config.eater.env];
  if (named) {
    const at = resolve(named);
    if (!existsSync(at)) {
      fail(`${config.eater.env} is set to "${named}", and there is nothing there.`);
    }
    return at;
  }

  const candidates = [resolve(ROOT, '..', config.eater.sibling)];
  const common = spawnSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  if (common.status === 0) {
    const mainCheckout = resolve(common.stdout.trim(), '..');
    candidates.push(resolve(mainCheckout, '..', config.eater.sibling));
  }

  for (const candidate of new Set(candidates)) if (existsSync(candidate)) return candidate;
  fail(
    `the ${config.eater.repo} checkout is not where this looked for it.`,
    ...[...new Set(candidates)].map((one) => `tried  ${one}`),
    '',
    `Set ${config.eater.env} to the checkout, or clone it beside this repository:`,
    `  git clone https://github.com/${config.eater.repo}.git`,
  );
}

/** That it is the right checkout, and that it can actually be run. A generator
 *  that quietly produces nothing looks exactly like one that succeeded. */
function verify(eater) {
  const manifest = join(eater, 'package.json');
  if (!existsSync(manifest)) fail(`${eater} is not a checkout of ${config.eater.repo} — no package.json.`);
  const name = JSON.parse(readFileSync(manifest, 'utf8')).name;
  if (name !== config.eater.package) {
    fail(`${eater} is a checkout of "${name}", not ${config.eater.package}.`);
  }
  if (!existsSync(join(eater, 'node_modules', 'vite'))) {
    fail(`${eater} has no installed dependencies.`, `  cd ${eater} && pnpm install`);
  }
  for (const [path, how] of Object.entries(config.eater.data)) {
    if (!existsSync(join(eater, path))) {
      fail(`${eater} has no ${path}, and the Cards are taken for a real restaurant.`, `  cd ${eater} && ${how}`);
    }
  }
}

/** That the dataset knows when places are open. The details Card says so and the
 *  dropdown sorts by it, and without hours both are quietly wrong. */
function verifyHours(eater) {
  const { restaurants = [] } = JSON.parse(readFileSync(join(eater, 'static', 'data', 'restaurants.json'), 'utf8'));
  if (!restaurants.some((one) => one.hours)) {
    fail(`the restaurant dataset in ${eater} has no opening hours in it.`, 'Regenerate it there: node scripts/dedupe.mjs --write');
  }
}

function git(eater, ...args) {
  const run = spawnSync('git', args, { cwd: eater, encoding: 'utf8' });
  if (run.status !== 0) fail(`git ${args.join(' ')} failed in ${eater}`, (run.stderr || '').trim());
  return run.stdout.trim();
}

/* ---- staleness ----------------------------------------------------------- */

async function vendored() {
  try {
    return JSON.parse(await readFile(join(OUT, MANIFEST), 'utf8'));
  } catch {
    return null;
  }
}

/** What changed between the vendored commit and HEAD, under the paths a Card can
 *  be made of. Null when that commit is not in this checkout — unfetched, or
 *  rewritten — because then there is nothing to compare against. */
function changedSince(eater, commit) {
  const known = spawnSync('git', ['cat-file', '-e', `${commit}^{commit}`], { cwd: eater });
  if (known.status !== 0) return null;
  const changed = git(eater, 'diff', '--name-only', `${commit}..HEAD`, '--', ...config.eater.surfaces);
  return changed ? changed.split('\n') : [];
}

async function checkOnly(eater) {
  const held = await vendored();
  if (!held) {
    console.error(`eater-cards: nothing is vendored at ${config.out}.`);
    process.exit(1);
  }
  const head = git(eater, 'rev-parse', 'HEAD');
  const subject = git(eater, 'log', '-1', '--format=%s');
  const changed = changedSince(eater, held.eater.commit);
  const moved =
    `  vendored from  ${held.eater.commit.slice(0, 8)}  ${held.eater.subject}\n` +
    `  ${config.eater.repo} is now  ${head.slice(0, 8)}  ${subject}\n`;

  switch (staleness({ vendored: held.eater.commit, head, changed })) {
    case 'current':
      console.log(`eater-cards: current — ${config.eater.repo} @ ${head.slice(0, 8)} (${held.eater.subject})`);
      return;

    case 'stamp-behind':
      // The app has moved and nothing a Card is made of has, so the Cards cannot
      // be showing an interface that no longer exists — which is the only
      // question this mode is asked. Exit 0: a check that failed here would fail
      // on every commit to that repository's README, and one that fails for
      // nothing is one that gets run with `|| true` in front of it.
      console.log(
        `eater-cards: current — nothing under ${config.eater.surfaces.join(', ')} has changed.\n` +
          moved +
          '  Only the stamp is behind, which a regeneration would refresh.',
      );
      return;

    case 'unknown':
      console.error(
        `eater-cards: cannot tell.\n` +
          moved +
          `\n  ${held.eater.commit.slice(0, 8)} is not in that checkout, so there is nothing to\n` +
          '  compare against. Fetch it, or regenerate:\n' +
          '    node design/eater-cards/vendor.mjs',
      );
      process.exit(1);

    default:
      console.error(
        `eater-cards: STALE — ${changed.length} file(s) the Cards are made of have changed.\n` +
          moved +
          `\n${changed
            .slice(0, 12)
            .map((one) => `    ${one}`)
            .join('\n')}\n` +
          (changed.length > 12 ? `    …and ${changed.length - 12} more\n` : '') +
          '\n  Regenerate to see whether any of it reached a surface:\n' +
          '    node design/eater-cards/vendor.mjs',
      );
      process.exit(1);
  }
}

/* ---- the app, running ---------------------------------------------------- */

/**
 * Wait for the app to answer on `port`, and give up the moment it cannot.
 *
 * `alive()` is what stops two bad outcomes, and the second is the one that
 * matters. `--strictPort` makes vite EXIT when something else already holds the
 * port; without watching for that, this would poll a stranger's server for a
 * full minute and then either time out — a silent minute for a failure that was
 * known in the first second — or, if that stranger answers 200, drive it and
 * export whatever it happens to serve.
 *
 * The path asked for is one only this app has, for the same reason.
 */
async function answering(port, alive, until) {
  const url = `http://127.0.0.1:${port}/manifest.webmanifest`;
  while (Date.now() < until) {
    if (!alive()) return 'gone';
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(1500) });
      if (response.ok && (await response.text()).includes('Eater')) return 'up';
      if (response.ok) return 'stranger';
    } catch {
      // not up yet
    }
    await new Promise((settle) => setTimeout(settle, 300));
  }
  return 'timeout';
}

/**
 * Start the app's dev server and hand back how to stop it.
 *
 * `node …/vite.js` rather than a package manager: a spawned `pnpm` on Windows is
 * a shell wrapper around the process that actually holds the port, so killing
 * the child leaves the server running and the next run fails on --strictPort
 * with nothing to point at.
 */
async function serve(eater, port) {
  const child = spawn(process.execPath, [join(eater, 'node_modules', 'vite', 'bin', 'vite.js'), '--host', '127.0.0.1', '--port', String(port), '--strictPort'], {
    cwd: eater,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let log = '';
  let running = true;
  child.stdout.on('data', (chunk) => (log += chunk));
  child.stderr.on('data', (chunk) => (log += chunk));
  child.on('exit', (code) => {
    running = false;
    log += `\n(vite exited with ${code})`;
  });
  // Without this, a spawn that cannot start — no node, a path that moved —
  // throws an unhandled 'error' out of an event loop nothing is watching.
  child.on('error', (error) => {
    running = false;
    log += `\n(vite could not start: ${error.message})`;
  });

  const stop = () => {
    try {
      child.kill();
    } catch {
      // already gone
    }
  };

  const said = {
    gone: `the app's dev server stopped before it answered on 127.0.0.1:${port}.`,
    stranger: `something that is not ${config.eater.repo} is already serving 127.0.0.1:${port}.`,
    timeout: `the app's dev server did not come up on 127.0.0.1:${port} within a minute.`,
  };
  const verdict = await answering(port, () => running, Date.now() + 60_000);
  if (verdict !== 'up') {
    stop();
    fail(said[verdict], ...log.trim().split('\n'));
  }
  return stop;
}

/* ---- the surfaces, off the running app ----------------------------------- */

/**
 * Open the app as the phone in config.json, get it to the moment the Cards are of,
 * and collect them.
 *
 * It starts OFFLINE, because the bundled basemap is the only one a localhost can
 * draw. The pill says "Saved" on the Cards, which the app shows only when it is
 * online with its download finished, so both are said to it at the end, after the
 * photograph.
 *
 * @param {import('playwright').Browser} browser
 * @param {import('./rows.mjs').RowCap} plan
 */
async function take(browser, plan) {
  const { app } = config;
  const refuse = (...lines) => {
    throw new Error(lines.join('\n'));
  };

  const context = await browser.newContext({
    viewport: config.viewport,
    deviceScaleFactor: 2,
    colorScheme: config.theme,
    hasTouch: true,
    timezoneId: config.clock.zone,
    serviceWorkers: 'block',
  });
  await context.clock.setFixedTime(new Date(config.clock.at));
  await context.addInitScript(() => {
    const at = /** @type {any} */ (window);
    at.__online = false;
    Object.defineProperty(navigator, 'onLine', { get: () => at.__online });
  });
  // Nothing leaves this machine.
  await context.route((url) => url.hostname !== '127.0.0.1', (route) => route.abort());

  /** @type {import('./rows.mjs').Served[]} */
  const served = [];
  await context.route(new RegExp(plan.module.source), async (route) => {
    const response = await route.fetch();
    const url = route.request().url();
    const { source, count } = capModule(url, await response.text(), plan);
    served.push({ url, count });
    await route.fulfill({ response, body: source });
  });

  try {
    const page = await context.newPage();
    /** @type {string[]} */
    const thrown = [];
    page.on('pageerror', (error) => thrown.push(String(error).split('\n')[0]));

    await page.goto(`http://127.0.0.1:${config.eater.port}/`, { waitUntil: 'load' });
    const appears = async (selector, why) => {
      try {
        await page.locator(selector).first().waitFor({ timeout: 60_000 });
      } catch {
        refuse(why, `  looked for ${selector}, which is said in config.json`, ...thrown.map((one) => `  the app threw: ${one}`));
      }
    };
    await appears(app.field, 'the search field never appeared.');
    await page.locator(app.field).first().click();
    await page.locator(app.field).first().fill(QUERY);
    await appears(app.row, `"${QUERY}" found nothing in the app.`);

    const picked = page.locator(app.row, { hasText: RESTAURANT }).first();
    if ((await picked.count()) === 0) refuse(`"${QUERY}" does not find ${RESTAURANT}.`);
    await picked.click();
    for (const [name, selector] of Object.entries(app.surfaces)) {
      await appears(selector, `the ${name} surface is not on screen once ${RESTAURANT} is picked.`);
    }
    // The sheet slides up and the map flies; the strip follows the sheet.
    await page.waitForTimeout(app.settleMs);

    // Before the collector: a cap that missed collects perfectly, at the wrong height.
    const missed = auditRowCap(plan, served);
    if (missed.length > 0) refuse('the row cap did not take:', ...missed.map((one) => `  ${one}`));

    if (SHOT) await page.screenshot({ path: resolve(SHOT) });

    await page.evaluate(() => {
      const at = /** @type {any} */ (window);
      at.__online = true;
      window.dispatchEvent(new Event('online'));
      navigator.serviceWorker?.dispatchEvent(new MessageEvent('message', { data: { type: 'precache-done' } }));
    });
    await page.waitForTimeout(300);

    const got = await page.evaluate(
      async ({ surfaces, row }) => {
        // The app's own collector, out of the running dev server.
        const from = '/src/routes/export/collect.js';
        const { collect } = await import(from);
        const roots = Object.entries(surfaces).map(([name, selector]) => ({
          name,
          root: /** @type {HTMLElement} */ (document.querySelector(selector)),
        }));
        const place = Object.fromEntries(
          roots.map(({ name, root }) => {
            const { x, y } = root.getBoundingClientRect();
            return [name, { x: Math.round(x), y: Math.round(y) }];
          }),
        );
        // A size is written in whole pixels, so ask whether each surface still
        // holds its own words at the size it is about to be written at.
        const spilled = roots.flatMap(({ name, root }) => {
          const held = root.getAttribute('style');
          const box = root.getBoundingClientRect();
          root.style.setProperty('width', `${Math.round(box.width)}px`, 'important');
          root.style.setProperty('height', `${Math.round(box.height)}px`, 'important');
          const over = root.scrollHeight - root.clientHeight;
          if (held === null) root.removeAttribute('style');
          else root.setAttribute('style', held);
          return over > 1 ? [`${name}: ${over}px of it is past its foot`] : [];
        });
        const out = collect(roots, document, window);
        // Left behind by filling the field, or not, from one run to the next.
        for (const card of out.cards) card.html = card.html.replaceAll(' style=""', '');
        // The collector carries the variables its STYLESHEET spends. A drawing in
        // the markup can spend one too, and without it the browser paints nothing.
        const root = getComputedStyle(document.documentElement);
        const spent = new Set(out.cards.flatMap(({ html }) => [...html.matchAll(/var\((--[\w-]+)/g)].map(([, one]) => one)));
        const lost = [...spent].filter((one) => !out.css.includes(`${one}:`));
        if (lost.length > 0) {
          out.css += `.${out.host} {\n${lost.map((one) => `  ${one}: ${root.getPropertyValue(one).trim()};\n`).join('')}}\n`;
        }
        return { ...out, place, spilled, held: document.querySelectorAll(row).length };
      },
      { surfaces: app.surfaces, row: app.row },
    );
    if (thrown.length > 0) refuse('the app threw while the Cards were being taken:', ...thrown.map((one) => `  ${one}`));
    if (got.spilled.length > 0) refuse('a Card does not hold its own words at the size it is written at.', ...got.spilled);
    if (got.held <= plan.rows) refuse(`"${QUERY}" finds ${got.held}, and the panel shows ${plan.rows}.`);

    return {
      restaurant: RESTAURANT,
      query: QUERY,
      viewport: config.viewport,
      theme: config.theme,
      host: got.host,
      css: got.css,
      cards: got.cards.map((card) => ({
        ...card,
        ...got.place[card.name],
        ...(card.name === 'results' ? { rows: plan.rows } : {}),
      })),
    };
  } finally {
    await context.close();
  }
}

/* ---- the files ----------------------------------------------------------- */

/** The generated files as they stand, so the report can say what moved. */
async function onDisk() {
  const out = new Map();
  if (!existsSync(OUT)) return out;
  for (const name of readdirSync(OUT)) out.set(name, await readFile(join(OUT, name), 'utf8'));
  return out;
}

/* ---- the run ------------------------------------------------------------- */

const eaterAt = eaterRoot();
verify(eaterAt);

if (CHECK_ONLY) {
  await checkOnly(eaterAt);
  process.exit(0);
}

verifyHours(eaterAt);

const eater = {
  commit: git(eaterAt, 'rev-parse', 'HEAD'),
  subject: git(eaterAt, 'log', '-1', '--format=%s'),
};
const dirty = git(eaterAt, 'status', '--porcelain');
if (dirty) {
  // A stamp names a commit, so Cards taken off a working tree that is not that
  // commit are stamped with a lie. Said out loud rather than refused: generating
  // against uncommitted work is exactly what happens while the export route
  // itself is being written.
  //
  // The paths are listed rather than counted, because most of what makes that
  // checkout dirty cannot reach a Card — a note under docs/ is not the same
  // warning as an edited component, and a warning that cannot tell them apart
  // is one that gets read past.
  console.warn(
    `warning: ${eaterAt} has uncommitted changes — the Cards will be stamped ${eater.commit.slice(0, 8)},\n` +
      '         which is not what they were taken from. Commit there first if any of\n' +
      '         these can reach a surface:\n' +
      dirty
        .split('\n')
        .map((line) => `           ${line}`)
        .join('\n'),
  );
}

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch (error) {
  if (error?.code !== 'ERR_MODULE_NOT_FOUND') throw error;
  fail('playwright is not installed.', 'pnpm install');
}

const plan = planRowCap(config.results);

const stop = await serve(eaterAt, config.eater.port);
let payload;
/** @type {Error | null} */
let refused = null;
try {
  const browser = await chromium.launch();
  try {
    payload = await take(browser, plan);
  } finally {
    await browser.close();
  }
} catch (error) {
  // Carried out, so the browser and the server are down before anything is said.
  refused = error instanceof Error ? error : new Error(String(error));
} finally {
  stop();
}
if (refused || !payload) fail(...String(refused?.message ?? 'nothing was taken').split('\n'));

const after = files(payload, eater, config);
const before = await onDisk();
const { moved, surfacesMoved, lines } = report(before, after, config.eater.repo);

if (!moved.length) {
  console.log(`eater-cards: unchanged — ${config.eater.repo} @ ${eater.commit.slice(0, 8)}`);
  process.exit(0);
}

if (!WRITE) {
  const headline = surfacesMoved
    ? 'the app has moved under the vendored Cards.'
    : 'the app has moved, and the Cards have not.';
  console.error(
    `eater-cards: ${headline}\n\n${lines.join('\n')}\n\n` +
      '  Nothing was written. Look at what changed, then take it:\n' +
      '    node design/eater-cards/vendor.mjs --write',
  );
  process.exit(1);
}

await mkdir(OUT, { recursive: true });
for (const [name, text] of after) await writeFile(join(OUT, name), text);
// A Card the app no longer has leaves a file behind, and a file left in this
// folder is still importable from the Section — so the report would say
// `- lines.html` while the Section went on rendering it.
for (const name of before.keys()) if (!after.has(name)) await rm(join(OUT, name));
console.log(`eater-cards: written to ${config.out}\n\n${lines.join('\n')}`);
for (const card of payload.cards) {
  console.log(`  ${card.name.padEnd(8)} ${card.width}×${card.height} at ${card.x},${card.y}`);
}
