/**
 * The photo vault, opened the way the clips show it.
 *
 * The grid is the top of Best photos without anybody the owner knows, by the vault's own
 * filters: photographs of nobody, less any with a friend or somebody named in it. The first
 * filter does not cover the second, because it does not count passers-by. A picture that is
 * not in that grid is refused, at any address, and so is anything that is not a read.
 */
import { VIEWS } from './capture-frame.mjs';

const VAULT = 'http://127.0.0.1:8770';

/** More than either clip passes over. */
const STACKS = 90;

/** Covers that are in the top of Best photos and do not suit a showpiece, by content hash. */
const LEFT_OUT = new Set([
  'f1f8dd293d6330d6ed551e8c911e162ec1b25392f85a858c7df2a157c66f5a60', // sideways, in a white frame
  'fac9a7e07b5c6b9eec599a6d4ac235b4fb72bcf1c92e6b82d16a0525ff1f0cf8', // sideways
  '2b719e0500b2a9e6de15c20951b3c7e2659bd6bac95eea2f0b3886a600ab0485', // something private to read
]);

/** The thumbnail, the two larger copies and the full size, by content hash. */
const RENDITION = /^\/[tmdx]\/([0-9a-f]{64})\.(?:webp|avif)$/;
const TEXT = /^(?:text\/|application\/(?:json|javascript|manifest\+json)|image\/svg\+xml|font\/)/;

/* `!important` because the vault writes --header-top inline on the root. */
const ROOM_AT_THE_TOP = `
  :root { --header-top: ${VIEWS.desktop.top}px !important; }
  header.title { padding-top: ${VIEWS.phone.top}px !important; }
`;

/** Every page of a listing, up to `most` photographs. */
async function listing(query, most = Infinity) {
  const photos = [];
  let cursor = '';
  while (photos.length < most) {
    const answer = await fetch(`${VAULT}/api/photos?sort=best&limit=100&people=nobody&${query}${cursor}`);
    if (!answer.ok) throw new Error(`the vault answered ${answer.status} to ${query}: ${await answer.text()}`);
    const page = await answer.json();
    photos.push(...page.photos);
    if (!page.next) break;
    cursor = `&before=${page.next.before}&before_id=${page.next.before_id}`;
  }
  return photos;
}

/** The photographs of the grid, as the vault lists them. */
export async function choosePhotos() {
  const known = new Set((await listing('person=friends')).map((one) => one.s));
  const suits = ({ s }) => !known.has(s) && !LEFT_OUT.has(s);
  return (await listing('stack=on', STACKS * 2))
    .filter(suits)
    .slice(0, STACKS)
    .map((one) => ({ ...one, m: one.m?.filter(suits) }));
}

/** A page at the top of that grid: stacked, sorted, nothing open, every picture in sight drawn. */
export async function openVault(browser, name, photos, theme = 'light') {
  const { width, height, scale } = VIEWS[name];
  const allowed = new Set(photos.flatMap((one) => [one.s, ...(one.m ?? []).map((behind) => behind.s)]));
  /* The vault's CSP refuses an injected style. */
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale, bypassCSP: true, serviceWorkers: 'block' });

  await page.route('**/*', async (route) => {
    const { pathname } = new URL(route.request().url());
    if (route.request().method() !== 'GET') return route.abort();
    if (allowed.has(RENDITION.exec(pathname)?.[1])) return route.continue();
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
  await page.addStyleTag({ content: ROOM_AT_THE_TOP });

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
