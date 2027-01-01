// /api/photos and the store, for the local servers: `pnpm dev`, `pnpm preview`, the Checks and
// the Editor. The function is the deployment's own. Where the key or the sealed photographs are
// not to be had, a made-up picture stands in for each, so that a fresh clone still works.
import { execFileSync } from 'node:child_process';
import { createHash, hkdfSync, randomBytes } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { derive, photoKey, seal, storedAs } from '../api/_photos/keys.mjs';

const LIST = fileURLToPath(new URL('../api/_photos/list.json', import.meta.url));
/** Where design/photos/seal.py finds the key that the site's is made from. */
const LANDING_KEY = join(homedir(), 'Desktop', 'landing', 'private', 'key');
/** One pixel, which has to come from another origin to do its work. */
const DOT = Buffer.from('47494638396101000100800000000000ffffff21f90401000000002c00000000010001000002024401003b', 'hex');

/** What design/photos/seal.py writes, which is in the main checkout and ignored. */
let store = '';
function sealedDirectory() {
  if (store) return store;
  const common = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], {
    cwd: dirname(LIST),
    encoding: 'utf8',
  }).trim();
  return (store = join(dirname(common), 'design', 'work', 'photo-store'));
}

/** @type {Promise<(request: any, response: any) => Promise<void>> | null} */
let handler = null;
/** @type {Map<string, { name: string, listed: any }> | null} */
let names = null;

function key() {
  if (process.env.PHOTO_KEY) return;
  let made = randomBytes(32);
  if (!process.env.PHOTO_STAND_IN) {
    try {
      const landing = Buffer.from(readFileSync(LANDING_KEY, 'utf8').trim(), 'base64');
      made = Buffer.from(hkdfSync('sha256', landing, Buffer.from('landing'), 'portfolio|', 32));
    } catch {
      // Not the author's machine.
    }
  }
  process.env.PHOTO_KEY = made.toString('base64');
}

/**
 * Answers a request that is for a photograph, and says whether it was one.
 *
 * @param {import('node:http').IncomingMessage} request
 * @param {import('node:http').ServerResponse} response
 */
export function servesPhotographs(request, response) {
  const path = (request.url ?? '/').split('?')[0] ?? '/';
  if (path === '/api/photos') {
    key();
    const port = /** @type {import('node:net').AddressInfo} */ (request.socket.address()).port;
    process.env.PHOTO_STORE = `http://localhost:${port}/photo-store`;
    handler ??= import('../api/photos.js').then((module) => module.default);
    handler.then((answer) => answer(request, response)).catch(() => response.destroy());
    return true;
  }
  if (!path.startsWith('/photo-store/')) return false;
  if (path.endsWith('.gif')) {
    response.writeHead(200, { 'content-type': 'image/gif' }).end(DOT);
    return true;
  }
  sealed(path.split('/').pop() ?? '').then(
    (bytes) => response.writeHead(200, { 'content-type': 'application/octet-stream' }).end(bytes),
    () => response.writeHead(404).end(),
  );
  return true;
}

/** @param {string} id */
async function sealed(id) {
  if (!/^[0-9a-f]{32}$/.test(id)) throw new Error('not a photograph');
  const file = join(sealedDirectory(), 's', id);
  if (!process.env.PHOTO_STAND_IN && statSync(file, { throwIfNoEntry: false })) return readFileSync(file);
  key();
  names ??= new Map(
    Object.entries(JSON.parse(readFileSync(LIST, 'utf8'))).map(([name, listed]) => [
      storedAs(photoKey(), name, listed.v),
      { name, listed },
    ]),
  );
  const known = names.get(id);
  if (!known) throw new Error('not a photograph');
  return seal(derive(photoKey(), 'photo', id), await standIn(known.name, known.listed));
}

/** A slope of two colours that are its name's own.
 *  @param {string} name @param {{ w: number, h: number, alpha?: boolean }} listed */
async function standIn(name, { w, h, alpha }) {
  const [a = 0, b = 0] = createHash('sha256').update(name).digest();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 4" preserveAspectRatio="none" width="${w}" height="${h}"><linearGradient id="g" x2="1" y2="1"><stop stop-color="hsl(${a * 1.4} 45% 62%)"/><stop offset="1" stop-color="hsl(${b * 1.4} 45% 28%)"/></linearGradient><path fill="url(#g)" d="${alpha ? 'M1.5 1 3 4H0z' : 'M0 0h3v4H0z'}"/></svg>`;
  const drawn = sharp(Buffer.from(svg)).resize(w, h, { fit: 'fill' });
  return (alpha ? drawn : drawn.removeAlpha()).webp({ quality: 90 }).toBuffer();
}
