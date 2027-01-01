/**
 * Brings what the clips are filmed from out of the photo vault, on the computer that has it:
 *
 *   node design/censor/pack.mjs
 *
 * For when the author changes which photographs are in wall.json (a line needs only the hash and
 * how deep its stack is), or the interface asks for something new. It reads the vault and writes
 * nothing there. A photograph nobody should see, or that is of somebody the author knows, by the
 * vault's own filters, is a refusal. Each is kept at the size the clips draw it and no larger.
 */
import { execFile } from 'node:child_process';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright';
import { STILLS, VIEWS } from './capture-frame.mjs';
import { choosePhotos, openVault, PICTURES } from './vault-page.mjs';

const VAULT = 'http://127.0.0.1:8770';
const here = (name) => new URL(name, import.meta.url);
const ask = async (path) => {
  const answer = await fetch(`${VAULT}${path}`);
  if (!answer.ok) throw new Error(`the vault answered ${answer.status} to ${path}`);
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

const wall = JSON.parse(await readFile(here('./wall.json'), 'utf8'));
const [friends, stacks] = await Promise.all([listing('person=friends'), listing('stack=on')]);
const known = new Set(friends.map((one) => one.s));
const listed = new Map(stacks.flatMap((one) => [one, ...(one.m ?? [])]).map((one) => [one.s, one]));
const refused = wall.filter(([s]) => known.has(s) || !listed.has(s));
if (refused.length) throw new Error(`the vault would not show these to a stranger: ${refused.map(([s]) => s).join(', ')}`);
await writeFile(here('./wall.json'), `[\n${wall.map(([s, deep]) => `  ${JSON.stringify([s, deep, listed.get(s).w, listed.get(s).h])}`).join(',\n')}\n]\n`);

/* Names of people and places are options of the filters, which are never open in a clip. */
const facets = await (await ask('/api/facets')).json();
facets.dimensions = facets.dimensions.map((one) => ({ ...one, options: [] }));
const { photos: _, next: __, ...photos } = await (await ask('/api/photos?limit=1&sort=best&stack=on')).json();
await writeFile(here('./answers.json'), `${JSON.stringify({ facets, photos }, null, 1)}\n`);

await rm(PICTURES, { recursive: true, force: true });
await mkdir(PICTURES, { recursive: true });
for (const [s] of wall) await writeFile(join(PICTURES, `${s}.webp`), Buffer.from(await (await ask(`/d/${s}.webp`)).arrayBuffer()));

const browser = await chromium.launch();
const widths = new Map();
for (const [name, view] of Object.entries({ ...VIEWS, ...STILLS })) {
  const page = await openVault(browser, name, choosePhotos());
  for (const y of [0, view.travel ?? 0]) {
    await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), y);
    await page.waitForTimeout(800);
    for (const [at, width] of await page.evaluate(() => [...document.querySelectorAll('.tile')].map((tile) => [+tile.dataset.index, tile.offsetWidth]))) {
      widths.set(wall[at][0], Math.max(widths.get(wall[at][0]) ?? 0, Math.ceil(width * view.still)));
    }
  }
  await page.close();
}
await browser.close();
for (const [s] of wall) {
  const file = join(PICTURES, `${s}.webp`);
  await promisify(execFile)('ffmpeg', ['-y', '-v', 'error', '-i', file, '-vf', `scale='min(iw,${widths.get(s) ?? 400})':-2:flags=lanczos`, '-c:v', 'libwebp', '-quality', '88', `${file}.small.webp`]);
  await rename(`${file}.small.webp`, file);
}
console.log(`${wall.length} photographs, ${Math.min(...widths.values())} to ${Math.max(...widths.values())} pixels wide`);
