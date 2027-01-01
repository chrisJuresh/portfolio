// The two hidden patterns every delivered copy carries, from chrisJuresh/landing. Its
// pipeline/trace.py reads them back through design/photos/check.py, so this has to agree with
// that file bit for bit: a change here makes copies already taken unreadable.
//
// A lattice of points, STEP apart on the photograph at its canonical size, is each nudged lighter
// or darker by a coin toss only the key can repeat:
//   `site`: the same in every copy. It says the pixels came from here, and averaging many copies
//           together does not remove it.
//   `load`: its signs are flipped, cell by cell, by a code for the second the copy was made.
import sharp from 'sharp';
import { derive, stream } from './keys.mjs';

const STEP = 6;
const CELL = 13; // lattice points across a cell
const BITS = 30; // seconds since EPOCH: 34 years of them
export const EPOCH = Date.UTC(2026, 11, 1) / 1000;
const STRENGTH = { site: 0.42, load: 0.5 };
/** One part in 127 of the finished wave, in levels of the picture's 255. */
const LEVEL = (100 * 36 * 0.0008) / 127;
const DITHER = Float64Array.from({ length: 65536 }, Math.random);

/** `edge` is the canonical long edge: a photograph only ever shown small has a small one, or the
 *  lattice would be finer than its pixels.
 *  @param {number} w @param {number} h @param {number} edge */
const canonical = (w, h, edge) => {
  const by = edge / Math.max(w, h);
  return /** @type {const} */ ([Math.round(w * by), Math.round(h * by)]);
};

/** @typedef {{ nx: number, ny: number, points: Buffer }} Lattice */

/**
 * @param {Buffer} key @param {string} id @param {number} w @param {number} h
 * @param {number} edge @param {number} second
 * @returns {Lattice}
 */
export function lattice(key, id, w, h, edge, second) {
  const [cw, ch] = canonical(w, h, edge);
  const nx = Math.ceil(cw / STEP);
  const ny = Math.ceil(ch / STEP);
  const mx = Math.ceil(nx / CELL);
  const cells = mx * Math.ceil(ny / CELL);
  const site = stream(derive(key, 'site', id), nx * ny);
  const load = stream(derive(key, 'load', id), nx * ny);
  const rows = stream(derive(key, 'code', id), BITS * cells);
  const code = new Uint8Array(cells);
  for (let b = 0; b < BITS; b++) {
    if (Math.floor(second / 2 ** b) % 2) {
      for (let c = 0; c < cells; c++) code[c] = at(code, c) ^ (at(rows, b * cells + c) & 1);
    }
  }
  const points = Buffer.alloc(nx * ny);
  for (let y = 0, i = 0; y < ny; y++) {
    for (let x = 0; x < nx; x++, i++) {
      const flip = at(code, Math.floor(y / CELL) * mx + Math.floor(x / CELL));
      const v = STRENGTH.site * (at(site, i) & 1 ? 1 : -1) + STRENGTH.load * ((at(load, i) & 1) ^ flip ? 1 : -1);
      points[i] = Math.round(128 + 100 * v);
    }
  }
  return { nx, ny, points };
}

/**
 * Adds the patterns to raw RGB in place. Smooth areas get about one level in 255; busy ones,
 * where the eye cannot see it, get more.
 *
 * @param {Buffer} rgb @param {number} w @param {number} h @param {number} edge @param {Lattice} grid
 */
export async function mark(rgb, w, h, edge, grid) {
  const [cw, ch] = canonical(w, h, edge);
  // The lattice runs past the edge by a part of a step: enlarge it whole, then cut it to size.
  const pw = Math.max(w, Math.round((grid.nx * STEP * w) / cw));
  const ph = Math.max(h, Math.round((grid.ny * STEP * h) / ch));
  const wave = await sharp(loudness(rgb, w, h, grid, pw, ph), { raw: { width: grid.nx, height: grid.ny, channels: 1 } })
    .resize(pw, ph, { fit: 'fill', kernel: 'cubic' })
    .extract({ left: 0, top: 0, width: w, height: h })
    .toColourspace('b-w')
    .raw()
    .toBuffer();
  const held = new Uint8ClampedArray(rgb.buffer, rgb.byteOffset, rgb.length); // keeps to 0 and 255 by itself
  for (let y = 0, i = 0, p = 0; y < h; y++) {
    let d = (y * 40503) & 65535; // dithered, so that it is not lost to rounding
    for (let x = 0; x < w; x++, i++, p += 3) {
      const by = Math.floor((at(wave, i) - 128) * LEVEL + at(DITHER, d));
      d = (d + 1) & 65535;
      if (by === 0) continue;
      held[p] = at(held, p) + by;
      held[p + 1] = at(held, p + 1) + by;
      held[p + 2] = at(held, p + 2) + by;
    }
  }
}

/** The lattice's points, each as strong as there is something going on round it to hide it: from
 *  7 (a clear sky) to 36.
 *  @param {Buffer} rgb @param {number} w @param {number} h @param {Lattice} grid
 *  @param {number} pw @param {number} ph */
function loudness(rgb, w, h, { nx, ny, points }, pw, ph) {
  const sum = new Float64Array(nx * ny);
  const square = new Float64Array(nx * ny);
  const n = new Uint32Array(nx * ny);
  for (let y = 0; y < h; y += 2) {
    const row = Math.floor((y * ny) / ph) * nx;
    for (let x = 0; x < w; x += 2) {
      const p = (y * w + x) * 3;
      const v = 0.3 * at(rgb, p) + 0.6 * at(rgb, p + 1) + 0.1 * at(rgb, p + 2);
      const i = row + Math.floor((x * nx) / pw);
      sum[i] = at(sum, i) + v;
      square[i] = at(square, i) + v * v;
      n[i] = at(n, i) + 1;
    }
  }
  const out = Buffer.alloc(nx * ny, 128);
  for (let y = 0; y < ny; y++) {
    for (let x = 0; x < nx; x++) {
      let s = 0;
      let q = 0;
      let c = 0; // over the point and those beside it, so that it is never loud at the edge of a sky
      for (let v = Math.max(0, y - 1); v <= Math.min(ny - 1, y + 1); v++) {
        for (let u = Math.max(0, x - 1), i = v * nx + u; u <= Math.min(nx - 1, x + 1); u++, i++) {
          s += at(sum, i);
          q += at(square, i);
          c += at(n, i);
        }
      }
      if (!c) continue;
      const spread = Math.sqrt(Math.max(0, q / c - (s / c) ** 2));
      const i = y * nx + x;
      out[i] = Math.round(128 + ((at(points, i) - 128) / 100) * (Math.min(36, 7 + 2.2 * spread) / 36) * 127);
    }
  }
  return out;
}

/** @param {ArrayLike<number>} list @param {number} i */
function at(list, i) {
  return /** @type {number} */ (list[i]);
}
