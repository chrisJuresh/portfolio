import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { after, before, test } from 'node:test';
import sharp from 'sharp';
import { deliver, sizeOf } from '../api/_photos/deliver.mjs';
import { open } from '../api/_photos/keys.mjs';
import { plan, sheetAcross, TILE, tilesFor } from '../api/_photos/shuffle.mjs';
import { servesPhotographs } from './photos-local.mjs';

const LISTED = JSON.parse(readFileSync(new URL('../api/_photos/list.json', import.meta.url), 'utf8'));
const NAMES = Object.keys(LISTED);
const server = createServer((request, response) => void (servesPhotographs(request, response) || response.end()));
let address = '';

before(async () => {
  process.env.PHOTO_STAND_IN = '1';
  await new Promise((ok) => server.listen(0, () => ok(undefined)));
  address = `http://localhost:${/** @type {import('node:net').AddressInfo} */ (server.address()).port}/api/photos`;
});
after(() => void server.close());

const post = (/** @type {unknown} */ body, headers = {}) =>
  fetch(address, { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body), headers });

/** What photos.ts does in the browser, in slow motion.
 *  @param {Buffer} sheet @param {number} total @param {Uint8Array} seed
 *  @param {number} w @param {number} h @param {number} first */
function gather(sheet, total, seed, w, h, first) {
  const { place, turn } = plan(seed, total);
  const [across, own] = [sheetAcross(total), tilesFor(w, h).across];
  const out = Buffer.alloc(w * h * 3);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tile = first + Math.floor(y / TILE) * own + Math.floor(x / TILE);
      const [to, how] = [place[tile] ?? 0, turn[tile] ?? 0];
      const sx = (to % across) * TILE + (how & 1 ? TILE - 1 - (x % TILE) : x % TILE);
      const sy = Math.floor(to / across) * TILE + (how & 2 ? TILE - 1 - (y % TILE) : y % TILE);
      for (let c = 0; c < 3; c++) out[(y * w + x) * 3 + c] = (sheet[(sy * across * TILE + sx) * 3 + c] ?? 0) ^ (how & 4 ? 255 : 0);
    }
  }
  return out;
}

const apart = (/** @type {Buffer} */ one, /** @type {Buffer} */ other) =>
  one.reduce((sum, value, i) => sum + Math.abs(value - (other[i] ?? 0)), 0) / one.length;

test('photographs come back as they were, and the sheet between shows none of them', async () => {
  const [w, h] = [300, 401];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="802"><linearGradient id="g" x2="1" y2="1"><stop stop-color="#f80"/><stop offset="1" stop-color="#024"/></linearGradient><path fill="url(#g)" d="M0 0h600v802H0z"/><circle cx="300" cy="300" r="200" fill="#9ce"/></svg>`;
  const bytes = await sharp(Buffer.from(svg)).removeAlpha().png().toBuffer();
  const plain = await sharp(bytes).resize(w, h, { fit: 'fill' }).raw().toBuffer();
  const listed = { w: 600, h: 802, edge: 802, v: 'x' };
  const seed = randomBytes(32);
  const one = { id: 'one', bytes, listed, width: w };
  const { jpeg, sizes } = await deliver([one, { ...one, id: 'two' }], { key: randomBytes(32), second: 1, seed });
  assert.deepEqual(sizes, [[w, h, 0], [w, h, 0]]);
  const { tiles } = tilesFor(w, h);
  const sheet = await sharp(jpeg).raw().toBuffer();
  for (const first of [0, tiles]) assert.ok(apart(gather(sheet, tiles * 2, seed, w, h, first), plain) < 3);
  assert.ok(apart(gather(sheet, tiles * 2, randomBytes(32), w, h, 0), plain) > 30);
});

test('the function answers a page and nothing else', async () => {
  const seed = randomBytes(32);
  const name = NAMES[0] ?? '';
  const body = { seed: seed.toString('base64'), want: [[name, 200]] };
  const answer = await post(body);
  assert.equal(answer.status, 200);
  const sent = Buffer.from(await answer.arrayBuffer());
  const plain = open(createHash('sha256').update(seed).digest(), sent);
  const { w, h } = sizeOf(LISTED[name], 200);
  assert.deepEqual(JSON.parse(plain.subarray(4, 4 + plain.readUInt32BE(0)).toString())[0].slice(0, 2), [w, h]);
  assert.match(answer.headers.get('cache-control') ?? '', /no-store/);

  assert.equal((await fetch(address)).status, 405);
  assert.equal((await post(body, { 'sec-fetch-site': 'cross-site' })).status, 403);
  assert.equal((await post('{')).status, 400);
  assert.equal((await post({ ...body, want: [['strip/none', 200]] })).status, 400);
  assert.equal((await post({ ...body, want: [['constructor', 200]] })).status, 400);
  assert.equal((await post({ ...body, seed: 'short' })).status, 400);
  assert.equal((await post({ ...body, want: Array(41).fill([name, 64]) })).status, 400);
  const large = [...NAMES].sort((a, b) => LISTED[b].w * LISTED[b].h - LISTED[a].w * LISTED[a].h)[0];
  assert.equal((await post({ ...body, want: Array(40).fill([large, 9999]) })).status, 413);
});
