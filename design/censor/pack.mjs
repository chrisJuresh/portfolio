/**
 * Brings what the clips are filmed from out of the photo vault, on the computer that has it:
 *
 *   node design/censor/pack.mjs                      the photographs there are now, again
 *   node design/censor/pack.mjs --list a.json        writes which they are, outside the repository
 *   node design/censor/pack.mjs --from a.json        those in that list, which the author changed
 *
 * It reads the vault and writes nothing there. A photograph nobody should see, or that is of
 * somebody the author knows, by the vault's own filters, is a refusal. Each is made no larger
 * than the clips draw it and given the three marks, and then they are sealed: wall.mjs.
 */
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { derive } from '../../api/_photos/keys.mjs';
import { lattice, mark } from '../../api/_photos/mark.mjs';
import { STILLS, VIEWS } from './capture-frame.mjs';
import { choosePhotos, openVault } from './vault-page.mjs';
import { master, reseal, unseal } from './wall.mjs';

const VAULT = 'http://127.0.0.1:8770';
const PYTHON = join(homedir(), 'Desktop/landing/private/venv/Scripts/python.exe');
const here = (name) => new URL(name, import.meta.url);
const after = (word) => process.argv.includes(word) && process.argv[process.argv.indexOf(word) + 1];
const ask = async (path) => {
  const answer = await fetch(`${VAULT}${path}`);
  if (!answer.ok) throw new Error(`the vault answered ${answer.status} to ${path.replace(/[0-9a-f]{64}/, '…')}`);
  return answer;
};

/** Every page of a listing. */
async function listing(query) {
  const photos = [];
  for (let cursor = ''; ;) {
    const page = await (await ask(`/api/photos?sort=best&limit=100&people=nobody&${query}${cursor}`)).json();
    photos.push(...page.photos);
    if (!page.next) return photos;
    cursor = `&before=${page.next.before}&before_id=${page.next.before_id}`;
  }
}

if (after('--list')) {
  await writeFile(after('--list'), `[\n${unseal().map(({ s, deep }) => `  ${JSON.stringify([s, deep])}`).join(',\n')}\n]\n`);
  process.exit(0);
}
const rows = after('--from') ? JSON.parse(await readFile(after('--from'), 'utf8')) : unseal().map(({ s, deep }) => [s, deep]);
const [friends, stacks] = await Promise.all([listing('person=friends'), listing('stack=on')]);
const known = new Set(friends.map((one) => one.s));
const listed = new Map(stacks.flatMap((one) => [one, ...(one.m ?? [])]).map((one) => [one.s, one]));
const refused = rows.filter(([s]) => known.has(s) || !listed.has(s));
if (refused.length) throw new Error(`the vault would not show these to a stranger: ${refused.map(([s]) => s).join(', ')}`);

/* Names of people and places are options of the filters, which are never open in a clip. */
const facets = await (await ask('/api/facets')).json();
facets.dimensions = facets.dimensions.map((one) => ({ ...one, options: [] }));
const { photos: _, next: __, ...photos } = await (await ask('/api/photos?limit=1&sort=best&stack=on')).json();
await writeFile(here('./answers.json'), `${JSON.stringify({ facets, photos }, null, 1)}\n`);

const wall = await Promise.all(rows.map(async ([s, deep]) => ({ s, deep, w: listed.get(s).w, h: listed.get(s).h, picture: Buffer.from(await (await ask(`/d/${s}.webp`)).arrayBuffer()) })));

/* How wide each is ever drawn, in the pixels of the largest still. */
const widths = new Map(rows.map(([s]) => [s, 400]));
const browser = await chromium.launch();
await Promise.all(Object.entries({ ...VIEWS, ...STILLS }).map(async ([name, view]) => {
  const page = await openVault(browser, name, choosePhotos(wall), { scale: 1 });
  for (const y of [0, view.travel ?? 0]) {
    await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), y);
    await page.waitForTimeout(800);
    for (const [at, width] of await page.evaluate(() => [...document.querySelectorAll('.tile')].map((tile) => [+tile.dataset.index, tile.offsetWidth]))) {
      widths.set(rows[at][0], Math.max(widths.get(rows[at][0]), Math.ceil(width * view.still)));
    }
  }
}));
await browser.close();

const scratch = await mkdtemp(join(tmpdir(), 'wall-'));
try {
  await writeFile(join(scratch, 'sizes.json'), JSON.stringify(Object.fromEntries(widths)));
  await Promise.all(wall.map(({ s, picture }) => writeFile(join(scratch, `${s}.webp`), picture)));
  await promisify(execFile)(PYTHON, [fileURLToPath(here('./mark-wall.py')), scratch]);
  const said = JSON.parse(await readFile(join(scratch, 'listed.json'), 'utf8'));
  const key = derive(master(), 'portfolio');
  const second = Math.floor(Date.now() / 1000);
  for (const one of wall) {
    const { w, h, edge, photo, name, v } = said[one.s];
    const pixels = await sharp(join(scratch, `${one.s}.png`)).removeAlpha().raw().toBuffer();
    await mark(pixels, w, h, edge, lattice(key, photo, w, h, edge, second));
    one.picture = await sharp(pixels, { raw: { width: w, height: h, channels: 3 } }).webp({ quality: 94, smartSubsample: true }).toBuffer();
    one.listed = { name, w, h, edge, v };
  }
} finally {
  await rm(scratch, { recursive: true, force: true });
}
reseal(wall);
console.log(`${wall.length} photographs, ${Math.min(...widths.values())} to ${Math.max(...widths.values())} pixels wide, marked and sealed`);
