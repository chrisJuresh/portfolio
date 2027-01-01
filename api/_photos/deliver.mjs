// Photographs made for one page load: sized to the screen, marked, cut into tiles, and all of
// them shuffled together into one JPEG. After chrisJuresh/landing, which does it for one.
import sharp from 'sharp';
import { lattice, mark } from './mark.mjs';
import { plan, sheetAcross, TILE, tilesFor } from './shuffle.mjs';

const LEAST = 48;
const QUALITY = [91, 86, 80, 70];
const HEAVIEST = 4_200_000; // Vercel cuts an answer off at 4.5 MB

/**
 * @typedef {{ w: number, h: number, edge: number, alpha?: boolean, v: string }} Listed
 * @typedef {{ id: string, bytes: Buffer, listed: Listed, width: number }} Asked
 * @typedef {{ w: number, h: number, pixels: Buffer, channels: 1 | 3 }} Plane
 */

/** The size a photograph is delivered at: no larger than it is wanted, or than it is.
 *  @param {Listed} listed @param {number} width */
export function sizeOf({ w, h }, width) {
  const across = Math.min(w, Math.max(LEAST, Math.round(width)));
  return { w: across, h: Math.max(1, Math.round((h * across) / w)) };
}

/**
 * @param {Asked[]} asked
 * @param {{ key: Buffer, second: number, seed: Uint8Array }} load
 * @returns {Promise<{ jpeg: Buffer, sizes: [number, number, number][] }>} the sheet, and each
 *   photograph's width, height and whether its transparency follows it
 */
export async function deliver(asked, { key, second, seed }) {
  const made = await Promise.all(asked.map((one) => planes(one, key, second)));
  const all = made.flat();
  const total = all.reduce((sum, { w, h }) => sum + tilesFor(w, h).tiles, 0);
  const across = sheetAcross(total);
  const side = { w: across * TILE, h: Math.ceil(total / across) * TILE };
  const sheet = Buffer.alloc(side.w * side.h * 3, 128);
  const shuffled = plan(seed, total);
  let first = 0;
  for (const plane of all) {
    scatter(sheet, side.w, across, plane, first, shuffled);
    first += tilesFor(plane.w, plane.h).tiles;
  }
  let jpeg = Buffer.alloc(0);
  for (const quality of QUALITY) {
    jpeg = await sharp(sheet, { raw: { width: side.w, height: side.h, channels: 3 } })
      .jpeg({ quality, chromaSubsampling: '4:4:4', optimiseCoding: true })
      .toBuffer();
    if (jpeg.length <= HEAVIEST) break;
  }
  return { jpeg, sizes: made.map(([colour, alpha]) => [/** @type {Plane} */ (colour).w, /** @type {Plane} */ (colour).h, alpha ? 1 : 0]) };
}

/** A photograph's colour, marked, and then its transparency if it has any.
 *  @param {Asked} asked @param {Buffer} key @param {number} second @returns {Promise<Plane[]>} */
export async function planes({ id, bytes, listed, width }, key, second) {
  const { w, h } = sizeOf(listed, width);
  const whole = await sharp(bytes)
    .resize(w, h, { fit: 'fill', kernel: 'lanczos3' })
    .toColourspace('srgb')
    .raw()
    .toBuffer({ resolveWithObject: true });
  const depth = whole.info.channels;
  const pixels = depth === 3 ? whole.data : Buffer.allocUnsafe(w * h * 3);
  const alpha = listed.alpha && depth === 4 ? Buffer.allocUnsafe(w * h) : null;
  if (depth !== 3) {
    for (let i = 0, from = 0, to = 0; i < w * h; i++, from += depth, to += 3) {
      whole.data.copy(pixels, to, from, from + 3);
      if (alpha) alpha[i] = /** @type {number} */ (whole.data[from + 3]);
    }
  }
  await mark(pixels, w, h, listed.edge, lattice(key, id, listed.w, listed.h, listed.edge, second));
  /** @type {Plane[]} */
  const out = [{ w, h, pixels, channels: 3 }];
  if (alpha) out.push({ w, h, pixels: alpha, channels: 1 });
  return out;
}

/** @param {Buffer} sheet @param {number} sheetWidth in pixels @param {number} across in tiles
 *  @param {Plane} plane @param {number} first the plane's first tile
 *  @param {{ place: number[], turn: number[] }} shuffled */
function scatter(sheet, sheetWidth, across, { w, h, pixels, channels }, first, { place, turn }) {
  const { across: own, tiles } = tilesFor(w, h);
  for (let tile = 0; tile < tiles; tile++) {
    const to = place[first + tile] ?? 0;
    const how = turn[first + tile] ?? 0;
    const fx = (tile % own) * TILE;
    const fy = Math.floor(tile / own) * TILE;
    const tx = (to % across) * TILE;
    const ty = Math.floor(to / across) * TILE;
    const negative = how & 4 ? 255 : 0;
    for (let y = 0; y < TILE; y++) {
      // Past the edge, the edge again.
      const row = Math.min(h - 1, fy + (how & 2 ? TILE - 1 - y : y)) * w;
      let o = ((ty + y) * sheetWidth + tx) * 3;
      for (let x = 0; x < TILE; x++, o += 3) {
        const p = (row + Math.min(w - 1, fx + (how & 1 ? TILE - 1 - x : x))) * channels;
        for (let c = 0; c < 3; c++) sheet[o + c] = /** @type {number} */ (pixels[channels === 3 ? p + c : p]) ^ negative;
      }
    }
  }
}
