/**
 * The photo vault, opened the way the clips show it.
 *
 * The grid is the photographs in wall.json and no others: the owner's rule, so that filming
 * again, which nobody looks at first, shows a new interface and never a new photograph. The
 * vault's own filters can still take one out: what is shown is of nobody, less any with a friend
 * or somebody named in it. The first filter does not cover the second, because it does not count
 * passers-by. A picture that is not in that grid is refused, at any address, and so is anything
 * that is not a read.
 *
 * The interface is the one on the photos repository's `main`, whatever this computer runs.
 */
import { execFile } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { STILLS, VIEWS } from './capture-frame.mjs';

const VAULT = 'http://127.0.0.1:8770';
const PHOTOS = process.env.PHOTOS_REPO ?? join(homedir(), 'Documents/photos');

/** Each photograph by content hash, in its order, and how many its stack is drawn as. */
const WALL = JSON.parse(readFileSync(new URL('./wall.json', import.meta.url), 'utf8'));

/** The thumbnail, the two larger copies and the full size, by content hash. */
const RENDITION = /^\/[tmdx]\/([0-9a-f]{64})\.(?:webp|avif)$/;
const TEXT = /^(?:text\/|application\/(?:json|javascript|manifest\+json)|image\/svg\+xml|font\/)/;

/* `!important` because the vault writes --header-top inline on the root. */
const roomAtTheTop = ({ top }) => `
  :root { --header-top: ${top}px !important; }
  header.title { padding-top: ${top}px !important; }
`;

/** Every page of a listing. */
async function listing(query) {
  const photos = [];
  let cursor = '';
  for (;;) {
    const answer = await fetch(`${VAULT}/api/photos?sort=best&limit=100&people=nobody&${query}${cursor}`);
    if (!answer.ok) throw new Error(`the vault answered ${answer.status} to ${query}: ${await answer.text()}`);
    const page = await answer.json();
    photos.push(...page.photos);
    if (!page.next) break;
    cursor = `&before=${page.next.before}&before_id=${page.next.before_id}`;
  }
  return photos;
}

/**
 * The photographs of the grid, as the vault lists them. What shows behind a stack is its own
 * cover again, because the others in it are not in wall.json.
 */
export async function choosePhotos() {
  const [friends, stacks] = await Promise.all([listing('person=friends'), listing('stack=on')]);
  const known = new Set(friends.map((one) => one.s));
  const listed = new Map(stacks.flatMap((one) => [one, ...(one.m ?? [])]).map((one) => [one.s, one]));
  return WALL.filter(([s]) => listed.has(s) && !known.has(s)).map(([s, deep], at) => {
    const { w, h } = listed.get(s);
    const m = Array.from({ length: deep }, (_, behind) => ({ id: -(at * 10 + behind + 1), s, w, h }));
    return deep > 1 ? { ...m[0], n: deep, m } : m[0];
  });
}

/** A file of the interface as `main` has it, or nothing if it has none at that address. */
async function released(pathname) {
  const name = pathname === '/' ? 'index.html' : pathname.slice(1);
  if (!/^[\w-]+\.(?:html|css|js)$/.test(name)) return null;
  const type = { html: 'text/html', css: 'text/css', js: 'text/javascript' }[name.split('.').pop()];
  const { stdout } = await promisify(execFile)('git', ['-C', PHOTOS, 'show', `origin/main:photolib/static/${name}`], { encoding: 'buffer', maxBuffer: 1e8 });
  return { body: stdout, contentType: `${type}; charset=utf-8` };
}

/** A page at the top of that grid: stacked, sorted, nothing open, every picture in sight drawn. */
export async function openVault(browser, name, photos, { theme = 'light', scale = VIEWS[name]?.scale } = {}) {
  const view = VIEWS[name] ?? STILLS[name];
  const { width, height } = view;
  const allowed = new Set(photos.map((one) => one.s));
  /* The vault's CSP refuses an injected style. */
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale, bypassCSP: true, serviceWorkers: 'block' });

  await page.route('**/*', async (route) => {
    const { pathname } = new URL(route.request().url());
    if (route.request().method() !== 'GET') return route.abort();
    if (allowed.has(RENDITION.exec(pathname)?.[1])) return route.continue();
    const file = await released(pathname);
    if (file) return route.fulfill(file);
    const response = await route.fetch();
    if (pathname === '/api/photos' && response.ok()) {
      /* The counts stay the vault's own. */
      return route.fulfill({ response, json: { ...(await response.json()), photos, next: null } });
    }
    return TEXT.test(response.headers()['content-type'] ?? '') ? route.fulfill({ response }) : route.abort();
  });
  await page.addInitScript((chosen) => {
    localStorage.setItem('photos.stack', JSON.stringify({ on: true, level: null }));
    localStorage.setItem('photos.theme', chosen);
  }, theme);

  await page.goto(VAULT);
  await page.addStyleTag({ content: roomAtTheTop(view) });

  /* The vault keeps the sort nowhere, so it has to be pressed. A phone's sheet stays up until
     its button is pressed again. */
  await page.getByRole('button', { name: /^(Sort|Newest)/ }).first().click();
  await page.getByRole('radio', { name: 'Best photos', exact: true }).first().click();
  const open = page.locator('button[aria-haspopup][aria-expanded=true]');
  if (await open.count()) await open.first().click();
  await page.waitForFunction(() => !document.querySelector('[role=radio]'));
  await page.mouse.move(0, 0);
  await page.evaluate(() => document.activeElement?.blur());
  await drawn(page);
  return page;
}

/** Wait for every picture in sight, so that none arrives in the middle of a clip. */
export async function drawn(page) {
  await page.waitForFunction(() => {
    const tiles = [...document.querySelectorAll('.tile')].filter((tile) => {
      const { top, bottom } = tile.getBoundingClientRect();
      return tile.checkVisibility() && bottom > 0 && top < innerHeight;
    });
    return tiles.length && tiles.every((tile) => tile.querySelector('.tile-photo img')?.naturalWidth);
  });
  await page.waitForTimeout(500);
}
