/** What bake.mjs is run with: the map, the camera, and which Throws are on the page. */

export const MAP = 'mirage';

/** Degrees round, degrees up, and a lens long enough that the Model reads as an object. */
export const POSE = { az: -14, el: 40, fov: 6, fill: 0.97 };

/** The picture's own pixels, which are also the units every path is written in. */
export const SIZE = { w: 2400, h: 1400, widths: [2400, 1200] };

/** The first is the one the page opens on: the most repeated lineup in the project. */
export const THROWS = ['t-s191', 't-s203', 't-f228', 't-f201', 't-s218', 't-m209'];

/** How many more of the T side's most used throws are drawn faintly behind them. */
export const GHOSTS = 40;
