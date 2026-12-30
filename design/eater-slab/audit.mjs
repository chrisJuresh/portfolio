/* ============================================================================
   audit.mjs — did the capture get the map slab.json asked for? Pure functions.

   Two ways a capture can go wrong leave a file that opens, is the right size and
   is of the right place: Eater drew its light theme, or it drew the right streets
   at an hour when nothing is open. README.md, under "The theme and the hour",
   says what each field means. NOTHING HERE TOUCHES A FILE OR A BROWSER;
   capture-slab.mjs asks the page and hands over the answers.
   ========================================================================== */

/** A date, a time and an offset: without the offset the moment is this machine's. */
const MOMENT = /^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d)?(Z|[+-]\d\d:\d\d)$/;

const share = (value) => typeof value === 'number' && value > 0 && value < 1;

/**
 * What is wrong with the `theme` and `clock` blocks, before anything is started.
 *
 * @param {any} slab
 * @returns {string[]} one line a problem; empty when the declaration is whole
 */
export function auditDeclaration({ theme, clock } = {}) {
  const wrong = [];
  if (!['dark', 'light'].includes(theme?.is)) wrong.push('theme.is wants "dark" or "light"');
  if (!share(theme?.boundary)) wrong.push('theme.boundary wants a lightness between 0 and 1');
  if (!MOMENT.test(clock?.at ?? '') || Number.isNaN(Date.parse(clock.at))) {
    wrong.push('clock.at wants a date and time with its offset, as in "2026-12-10T13:00:00+00:00"');
  }
  if (typeof clock?.zone !== 'string' || !clock.zone) wrong.push('clock.zone wants a time zone name');
  if (!share(clock?.openShare)) wrong.push('clock.openShare wants a share between 0 and 1');
  return wrong;
}

/**
 * The theme, asked twice: of the app, and of the picture. The app's own attribute
 * can say dark over a map whose style was never rebuilt.
 *
 * @param {{ is: string, boundary: number }} theme
 * @param {{ named: string | undefined, lightness: number }} seen
 *   `named` is the theme Eater says it is in; `lightness` is the still's mean, 0..1
 * @returns {string[]}
 */
export function auditTheme(theme, { named, lightness }) {
  const wrong = [];
  if (named !== theme.is) wrong.push(`Eater says its theme is ${JSON.stringify(named)}, not "${theme.is}"`);
  const drawn = lightness < theme.boundary ? 'dark' : 'light';
  if (!Number.isFinite(lightness) || drawn !== theme.is) {
    wrong.push(`the map was drawn ${drawn}: its mean lightness is ${lightness}, and the boundary is ${theme.boundary}`);
  }
  return wrong;
}

/** What the camera covers, in degrees. Web Mercator at MapLibre's 512px tile. */
export function boundsOf({ zoom, lat, lon }, { width, height }) {
  const world = 512 * 2 ** zoom;
  const y = Math.asinh(Math.tan((lat * Math.PI) / 180));
  const reach = (height / 2 / world) * 2 * Math.PI;
  const latitude = (at) => (Math.atan(Math.sinh(at)) * 180) / Math.PI;
  const across = (width / 2 / world) * 360;
  return { south: latitude(y - reach), north: latitude(y + reach), west: lon - across, east: lon + across };
}

/**
 * The hour: of the places in view that Eater has hours for, enough are open.
 *
 * Places with no hours, or shut for good, look the same at every hour and are left
 * out. None left to ask is a failure and not a pass: it is what a dataset from
 * before opening hours looks like, and it draws every dot faded with a "?".
 *
 * @param {{ at: string, openShare: number }} clock
 * @param {Record<string, number>} states how many places are in each of Eater's states
 * @returns {string[]}
 */
export function auditHour(clock, states) {
  const open = states.open ?? 0;
  const known = open + (states.shut ?? 0) + (states.late ?? 0);
  if (known === 0) return ["no restaurant in view has opening hours, so Eater's dataset is missing them"];
  if (open / known >= clock.openShare) return [];
  return [`only ${open} of the ${known} restaurants in view with known hours are open at ${clock.at}`];
}
