#!/usr/bin/env node
/**
 * The Checks. One command, and it exits non-zero if any of them fails.
 *
 *   pnpm check                       build this tree, serve it, run every Check
 *   pnpm check -- --no-build         against the dist/ already there
 *   pnpm check -- --only loads,words
 *
 * A Check is an assertion about the built page that a person would not notice
 * failing. None of them says whether anything looks good. NOTES.md has the rest.
 */

import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

import { check as across } from './checks/across.mjs';
import { check as deepLinks } from './checks/deep-links.mjs';
import { check as editor } from './checks/editor.mjs';
import { check as loads } from './checks/loads.mjs';
import { check as nightfall } from './checks/nightfall.mjs';
import { check as photographs } from './checks/photographs.mjs';
import { check as readme } from './checks/readme.mjs';
import { check as sealed } from './checks/sealed.mjs';
import { check as ticks } from './checks/ticks.mjs';
import { check as unpublishable } from './checks/unpublishable.mjs';
import { check as words } from './checks/words.mjs';
import { serve } from './lib/serve.mjs';

const CHECKS = [loads, sealed, across, nightfall, ticks, words, photographs, deepLinks, unpublishable, readme, editor];

const repoRoot = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]+$/, '');
const dist = `${repoRoot}/dist`;

const argv = process.argv.slice(2);
const onlyArg = argv.indexOf('--only');
const only = onlyArg === -1 ? null : (argv[onlyArg + 1] ?? '').split(',').map((name) => name.trim());
const unknown = (only ?? []).filter((name) => !CHECKS.some((check) => check.name === name));
if (unknown.length > 0) {
  console.error(`checks: no Check called ${unknown.join(', ')}. Have: ${CHECKS.map((c) => c.name).join(', ')}`);
  process.exit(2);
}

// The glob is quoted and passed through because PowerShell does not expand one.
const tested = spawnSync(process.execPath, ['--test', '--test-reporter=dot', 'scripts/**/*.test.mjs'], {
  cwd: repoRoot,
  stdio: 'inherit',
});
if (tested.status !== 0) {
  console.error('\nchecks: the unit tests under scripts/ fail, so no Check has been run.');
  process.exit(1);
}

if (!argv.includes('--no-build')) {
  console.log('checks: building this tree…\n');
  const built = spawnSync('pnpm', ['build'], { cwd: repoRoot, stdio: 'inherit', shell: true });
  if (built.status !== 0) {
    console.error('\nchecks: the build failed, so nothing was checked.');
    process.exit(1);
  }
}
if (!existsSync(dist)) {
  console.error(`checks: ${dist} does not exist. Run without --no-build.`);
  process.exit(2);
}

// The page is what is being checked, and not the store or the network between: a made-up picture
// stands in for each photograph. `seal.py --check` is what asks the store for the real ones.
process.env.PHOTO_STAND_IN = '1';
const served = await serve(dist);

// Playwright hides scrollbars by default, which makes 100vw and the page's own width agree
// when for most readers they do not.
let browser;
try {
  browser = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] });
} catch (error) {
  await served.close();
  console.error(`checks: Chromium will not start.\n\n  ${String(error?.message ?? error).split('\n')[0]}\n`);
  console.error('  On a fresh clone, download it first:  pnpm exec playwright install chromium\n');
  process.exit(2);
}

console.log(`checks: serving ${dist} on ${served.origin}\n`);

const column = Math.max(...CHECKS.map((check) => check.name.length)) + 1;
const broken = [];
let ran = 0;
try {
  for (const check of CHECKS) {
    if (only && !only.includes(check.name)) continue;
    ran += 1;
    /** @type {string[]} */
    let failures;
    try {
      failures = await check.run({ browser, origin: served.origin, repoRoot, dist });
    } catch (error) {
      failures = [`the Check itself threw: ${String(error?.stack ?? error).split('\n').slice(0, 3).join(' / ')}`];
    }
    if (failures.length > 0) broken.push(check.name);
    console.log(`  ${failures.length === 0 ? 'ok  ' : 'FAIL'}  ${check.name.padEnd(column)}${check.title}`);
    for (const failure of failures) console.log(`          ✗ ${failure}`);
  }
} finally {
  await browser.close();
  await served.close();
}

if (broken.length > 0) {
  console.error(`\nchecks: ${broken.length} of ${ran} failed: ${broken.join(', ')}`);
  process.exit(1);
}
console.log(`\nchecks: ${ran} Check(s) pass.`);
