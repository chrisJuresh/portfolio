import model from './assets/model.json';

/**
 * The stage's geometry, in one set of units: the Model's picture is a thousand
 * tall, and everything drawn on or round it is stated against that.
 *
 * design/opening-book/model.mjs projects the throws and the places through the
 * camera the picture was taken with, so a line here lands on the floor it
 * belongs to at every size the picture is drawn at.
 */
export type Side = 't' | 'ct';
export const SIDES: readonly Side[] = ['t', 'ct'];

const TALL = 1000;
const WIDE = Math.round((TALL * model.width) / model.height);

/** The Sun's path over the Model: half an ellipse, from the east round to the west. */
const ARC = { x: WIDE / 2, y: 430, rx: WIDE / 2 + 58, ry: 505 };

/** What the sheet leaves round the Model for the Sun to cross in. */
export const SHEET = { left: 118, right: 118, top: 112, bottom: 0 };
export const BOX = {
  width: WIDE + SHEET.left + SHEET.right,
  height: TALL + SHEET.top + SHEET.bottom,
  model: { width: WIDE, height: TALL },
};
export const STEPS = model.steps;

/** Where the Sun stands at a progress, in the Model's units: 0 is the CT sunrise, 1 the T sunset. */
export function sunAt(progress: number): { x: number; y: number } {
  const angle = Math.PI * progress;
  return { x: ARC.x + ARC.rx * Math.cos(angle), y: ARC.y - ARC.ry * Math.sin(angle) };
}

/** The progress whose Sun is nearest a point, for a hand on it. */
export function progressAt(x: number, y: number): number {
  const angle = Math.atan2((ARC.y - y) / ARC.ry, (x - ARC.x) / ARC.rx);
  // Below the horizon the nearer end is the answer, and atan2 is negative there.
  if (angle < 0) return x < ARC.x ? 1 : 0;
  return angle / Math.PI;
}

/** The same point as shares of the sheet, which is what CSS places a box by. */
export function share(x: number, y: number): { left: string; top: string } {
  return {
    left: `${(((x + SHEET.left) / BOX.width) * 100).toFixed(3)}%`,
    top: `${(((y + SHEET.top) / BOX.height) * 100).toFixed(3)}%`,
  };
}

const ends = [sunAt(1), sunAt(0)] as const;
export const HORIZON = `M ${ends[0].x} ${ends[0].y} A ${ARC.rx} ${ARC.ry} 0 0 1 ${ends[1].x} ${ends[1].y}`;

type Point = [number, number];

/** A flight through its sampled points, as cubic curves (Catmull-Rom). */
function curve(path: number[][]): string {
  const points = path.map(([x, y]): Point => [(x ?? 0) * WIDE, (y ?? 0) * TALL]);
  const n = (value: number) => value.toFixed(1);
  const at = (i: number): Point => points[Math.max(0, Math.min(points.length - 1, i))] as Point;
  let d = `M ${n(at(0)[0])} ${n(at(0)[1])}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const [before, from, to, after] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d +=
      ` C ${n(from[0] + (to[0] - before[0]) / 6)} ${n(from[1] + (to[1] - before[1]) / 6)}` +
      ` ${n(to[0] - (after[0] - from[0]) / 6)} ${n(to[1] - (after[1] - from[1]) / 6)}` +
      ` ${n(to[0])} ${n(to[1])}`;
  }
  return d;
}

const end = (path: number[][], i: number) => {
  const [x = 0, y = 0] = path.at(i) ?? [];
  return { x: x * WIDE, y: y * TALL };
};

/** How near two labels may stand, in the Model's units, before the later one is left off. */
const ROOM = { x: 150, y: 46 };
const clear = (a: number[], b: number[]) =>
  Math.abs((a[0] ?? 0) - (b[0] ?? 0)) * WIDE > ROOM.x || Math.abs((a[1] ?? 0) - (b[1] ?? 0)) * TALL > ROOM.y;

/** One side's drawing. The first throw is the most thrown, and the one the two pictures below follow. */
export function drawn(side: Side) {
  return {
    throws: model[side].throws.map((thrown) => ({
      id: thrown.id,
      d: curve(thrown.path),
      from: end(thrown.path, 0),
      to: end(thrown.path, -1),
    })),
    places: model[side].places
      .filter((place, i, all) => all.slice(0, i).every((earlier) => clear(earlier.at, place.at)))
      .map((place) => ({
        name: place.name,
        count: place.count,
        at: share((place.at[0] ?? 0) * WIDE, (place.at[1] ?? 0) * TALL),
      })),
  };
}
