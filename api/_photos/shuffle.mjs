// The same shuffle on both sides: the server cuts a sheet of photographs up with it, and
// src/kernel/photos.ts puts them back. From chrisJuresh/landing.

/** A multiple of 16, so that JPEG's blocks never straddle two tiles. */
export const TILE = 64;

/**
 * `place[i]` is where tile i went in the shuffled sheet. `turn[i]` is what was done to it:
 * 1 mirrored, 2 upside down, 4 negative.
 *
 * @param {Uint8Array} seed at least sixteen bytes
 * @param {number} tiles
 * @returns {{ place: number[], turn: number[] }}
 */
export function plan(seed, tiles) {
  // sfc32 over the seed's first sixteen bytes
  const word = (/** @type {number} */ i) =>
    ((seed[i] ?? 0) | ((seed[i + 1] ?? 0) << 8) | ((seed[i + 2] ?? 0) << 16) | ((seed[i + 3] ?? 0) << 24)) | 0;
  let [a, b, c, d] = [word(0), word(4), word(8), word(12)];
  const next = () => {
    const t = (((a + b) | 0) + d) | 0;
    d = (d + 1) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    c = (c + t) | 0;
    return t >>> 0;
  };
  for (let i = 0; i < 16; i++) next();
  const place = Array.from({ length: tiles }, (_, i) => i);
  for (let i = tiles - 1; i > 0; i--) {
    const j = next() % (i + 1);
    [place[i], place[j]] = [/** @type {number} */ (place[j]), /** @type {number} */ (place[i])];
  }
  return { place, turn: Array.from({ length: tiles }, () => next() & 7) };
}

/** How many tiles a picture takes, and how many of them are in a row. */
export const tilesFor = (/** @type {number} */ w, /** @type {number} */ h) => {
  const across = Math.ceil(w / TILE);
  return { across, tiles: across * Math.ceil(h / TILE) };
};

/** How many tiles wide the sheet that holds `tiles` of them is. */
export const sheetAcross = (/** @type {number} */ tiles) => Math.ceil(Math.sqrt(tiles));
