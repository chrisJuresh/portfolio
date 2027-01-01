// Every photograph on the page comes from here. There is no picture file at any address: the
// store holds each one encrypted, and this makes a copy for one page load. docs/agents/photographs.md.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { deliver, sizeOf } from './_photos/deliver.mjs';
import { derive, open, photoKey, seal, storedAs } from './_photos/keys.mjs';
import { EPOCH } from './_photos/mark.mjs';

/** @type {Record<string, import('./_photos/deliver.mjs').Listed>} */
const LISTED = JSON.parse(readFileSync(new URL('./_photos/list.json', import.meta.url), 'utf8'));
const STORE = process.env.PHOTO_STORE ?? 'https://portfolio-photo-store.vercel.app';
const MOST = 40; // photographs in one answer
const ROOM = 16e6; // pixels in one answer

/** The small ones, kept while this instance lives. @type {Map<string, Promise<Buffer>>} */
const kept = new Map();

/** @param {string} id @returns {Promise<Buffer>} */
async function fetched(id) {
  const answer = await fetch(`${STORE}/s/${id}`);
  if (!answer.ok) throw new Error(`the store answered ${answer.status}`);
  return Buffer.from(await answer.arrayBuffer());
}

/** @param {string} id */
function stored(id) {
  const had = kept.get(id);
  if (had) return had;
  const coming = fetched(id);
  kept.set(id, coming);
  coming.then(
    (bytes) => bytes.length > 800_000 && kept.delete(id),
    () => kept.delete(id),
  );
  return coming;
}

/**
 * @param {import('node:http').IncomingMessage & { body?: unknown }} request
 * @param {import('node:http').ServerResponse} response
 */
export default async function handler(request, response) {
  const no = (/** @type {number} */ status) => void response.writeHead(status, { 'cache-control': 'no-store' }).end();
  if (request.method !== 'POST') return no(405);
  const from = request.headers['sec-fetch-site'];
  if (from && from !== 'same-origin') return no(403);

  /** @type {[string, number][]} */
  let want;
  let seed;
  try {
    const asked = /** @type {any} */ (request.body ?? JSON.parse(await text(request)));
    seed = Buffer.from(String(asked.seed), 'base64');
    want = asked.want;
    if (seed.length !== 32 || !Array.isArray(want) || want.length === 0 || want.length > MOST) return no(400);
    if (!want.every(([name, width]) => Object.hasOwn(LISTED, name) && Number.isFinite(width))) return no(400);
  } catch {
    return no(400);
  }
  const room = want.reduce((sum, [name, width]) => {
    const listed = /** @type {import('./_photos/deliver.mjs').Listed} */ (LISTED[name]);
    const { w, h } = sizeOf(listed, width);
    return sum + w * h * (listed.alpha ? 2 : 1);
  }, 0);
  if (room > ROOM) return no(413);

  try {
    const key = photoKey();
    const asked = await Promise.all(
      want.map(async ([name, width]) => {
        const listed = /** @type {import('./_photos/deliver.mjs').Listed} */ (LISTED[name]);
        const id = storedAs(key, name, listed.v);
        return { id, listed, width, bytes: open(derive(key, 'photo', id), await stored(id)) };
      }),
    );
    const second = Math.floor(Date.now() / 1000) - EPOCH;
    const { jpeg, sizes } = await deliver(asked, { key, second, seed });
    const head = Buffer.from(JSON.stringify(sizes));
    const length = Buffer.alloc(4);
    length.writeUInt32BE(head.length);
    const sealed = seal(createHash('sha256').update(seed).digest(), Buffer.concat([length, head, jpeg]));
    response.writeHead(200, { 'content-type': 'application/octet-stream', 'cache-control': 'no-store' });
    response.end(sealed);
  } catch (error) {
    console.error('photos:', error instanceof Error ? error.message : error);
    no(502);
  }
}

/** @param {import('node:http').IncomingMessage} request */
async function text(request) {
  let all = '';
  for await (const part of request) if ((all += part).length > 6000) throw new Error('too long');
  return all;
}
