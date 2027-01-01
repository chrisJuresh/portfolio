/**
 * The photo vault, opened the way the clips show it, with no vault: GitHub films it
 * (.github/workflows/wall.yml), and nothing of the owner's is reached from there.
 *
 * The interface is the one on the photos repository's `main`. The grid is the photographs in
 * wall.json and no others: the owner's rule, so that filming again, which nobody looks at first,
 * shows a new interface and never a new photograph. They are in wall/, each at the size the
 * clips draw it and no larger, and answers.json is what the vault says besides. pack.mjs makes
 * all three. Anything else the interface asks for is a reason not to film: see `unanswered`.
 */
import { execFile } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { STILLS, VIEWS } from './capture-frame.mjs';

const ADDRESS = 'http://vault.localhost';
const PHOTOS = process.env.PHOTOS_REPO ?? join(homedir(), 'Documents/photos');
export const PICTURES = fileURLToPath(new URL('./wall/', import.meta.url));
const read = (name) => JSON.parse(readFileSync(new URL(name, import.meta.url), 'utf8'));

/** Any of the sizes the vault has a photograph in, by content hash. */
const RENDITION = /^\/[tmdx]\/([0-9a-f]{64})\.(?:webp|avif)$/;

/* `!important` because the vault writes --header-top inline on the root. */
const roomAtTheTop = ({ top }) => `
  :root { --header-top: ${top}px !important; }
  header.title { padding-top: ${top}px !important; }
`;

/**
 * The photographs of the grid, as the vault would list them. wall.json has each one's hash, how
 * many its stack is drawn as, and its size. What shows behind a stack is its own cover again,
 * because the others in it are not in wall.json.
 */
export function choosePhotos() {
  return read('./wall.json').map(([s, deep, w, h], at) => {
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

/** What each page asked for that there is no answer to here. */
export const unanswered = new WeakMap();

/** A page at the top of that grid: stacked, sorted, nothing open, every picture in sight drawn. */
export async function openVault(browser, name, photos, { theme = 'light', scale = VIEWS[name]?.scale } = {}) {
  const view = VIEWS[name] ?? STILLS[name];
  const { width, height } = view;
  const listed = new Set(photos.map((one) => one.s));
  const answers = read('./answers.json');
  /* The vault's CSP refuses an injected style. */
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale, bypassCSP: true, serviceWorkers: 'block' });
  unanswered.set(page, []);

  await page.route('**/*', async (route) => {
    const { pathname, searchParams } = new URL(route.request().url());
    const hash = RENDITION.exec(pathname)?.[1];
    if (listed.has(hash) && existsSync(join(PICTURES, `${hash}.webp`))) return route.fulfill({ path: join(PICTURES, `${hash}.webp`), contentType: 'image/webp' });
    if (pathname === '/api/facets') return route.fulfill({ json: answers.facets });
    if (pathname === '/api/photos') return route.fulfill({ json: { ...answers.photos, sort: searchParams.get('sort'), photos, next: null } });
    /* Coarse textures for a grid that is moving fast. Without them it draws the pictures. */
    if (pathname === '/g') return route.abort();
    const file = await released(pathname);
    if (file) return route.fulfill(file);
    unanswered.get(page).push(`${route.request().method()} ${pathname}`);
    return route.abort();
  });
  await page.addInitScript((chosen) => {
    localStorage.setItem('photos.stack', JSON.stringify({ on: true, level: null }));
    localStorage.setItem('photos.theme', chosen);
  }, theme);

  await page.goto(ADDRESS);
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
