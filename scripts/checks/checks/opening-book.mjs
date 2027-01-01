import { open, settle } from '../lib/page.mjs';

/**
 * The Opening Book Section: a picture, a drawing over it, buttons over that, and a Tablet that
 * answers them.
 *
 * WHAT IT ASSERTS AND WHY EACH ONE IS SILENT:
 *
 *   * EVERY SPOT IS UNDER ITS OWN THROW, at every window. The Model is an `img`, the Throws are an
 *     SVG in the picture's own pixels and the spots are buttons placed by percentages, so the
 *     three agree only while all three boxes are one box. A few pixels out still looks like a map
 *     with some lines on it.
 *   * EVERY SPOT CAN BE PRESSED in the one-screen composition. The Tablet stands in front of the
 *     Model and the writing beside it, and how far either reaches depends on the window. At
 *     1536x760 the Tablet covered one, which looks like a map with five spots.
 *   * THE COLUMN FITS: the links do not run into the steps, nor the steps past the window.
 *   * PRESSING EACH ONE changes the whole Tablet, and every picture and clip it names answers.
 *     Five of the six are never on screen until somebody presses them.
 *   * THE MASTHEAD stands in the landing's slot, where the held word is drawn over it. It is
 *     invisible in the band, so a masthead that moved would show nowhere.
 *   * A READER WHO ASKED FOR LESS MOTION, or who runs no script, has the finished drawing and is
 *     never sent a clip.
 */

/** Both ends of the band, and two heights a real browser window has. */
const WINDOWS = [
  { width: 1100, height: 700 },
  { width: 1536, height: 760 },
  { width: 1600, height: 900 },
  { width: 2560, height: 1311 },
];
/** And two without it. */
const STACKED = [
  { width: 390, height: 844 },
  { width: 1440, height: 640 },
];

/** How far a spot may stand from the foot of its Throw: a button's rounding, and no more. */
const STILL = 1;

const size = ({ width, height }) => `${width}x${height}`;

/** Reads the drawing as it lies, finished. Runs in the page. */
function read() {
  const root = document.querySelector('[data-section="opening-book"]');
  const centre = (r) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
  const air = root.querySelector('.opening-book__air');
  const spots = [...root.querySelectorAll('[data-opening-book-spot]')].map((spot) => {
    const key = spot.dataset.openingBookSpot;
    const at = centre(spot.getBoundingClientRect());
    const reach = root.querySelector(`[data-opening-book-throw="${key}"] .opening-book__reach`);
    const foot = reach?.getPointAtLength(0).matrixTransform(air.getScreenCTM());
    const hit = document.elementFromPoint(at.x, at.y);
    return {
      key,
      off: foot ? Math.hypot(foot.x - at.x, foot.y - at.y) : null,
      pressable: hit === spot,
      hit: hit ? `${hit.tagName.toLowerCase()}.${hit.getAttribute('class') ?? ''}` : 'nothing',
    };
  });
  const box = (selector) => root.querySelector(selector)?.getBoundingClientRect();
  return {
    spots,
    links: box('.opening-book__links')?.bottom,
    steps: box('.opening-book__steps')?.top,
    foot: box('.opening-book__credit')?.bottom,
    tablet: box('[data-opening-book-tablet]')?.bottom,
    masthead: box('[data-opening-book-masthead]')?.toJSON(),
    word: document.querySelector('.front-screen__cut-word')?.getBoundingClientRect().toJSON(),
    window: window.innerHeight,
  };
}

/** Stand on the Section with its Timeline held finished, so nothing read is part way anywhere. */
async function arrive(page) {
  await page.evaluate(async () => {
    const kernel = window.portfolio;
    kernel.hold();
    kernel.timelines.get('opening-book')?.progress(1);
    const root = document.getElementById('opening-book');
    window.scrollTo(0, root.getBoundingClientRect().top + window.scrollY);
    for (let i = 0; i < 4; i += 1) await new Promise((next) => requestAnimationFrame(next));
  });
}

export const check = {
  name: 'opening-book',
  title: 'every spot on the map is under its throw, can be pressed, and the tablet answers it',

  async run({ browser, origin }) {
    const failures = [];
    const notes = [];

    for (const viewport of [...WINDOWS, ...STACKED]) {
      const band = WINDOWS.includes(viewport);
      const { context, page } = await open(browser, origin, { path: '/portfolio/opening-book', viewport });
      try {
        failures.push(...(await settle(page)));
        await arrive(page);
        const seen = await page.evaluate(read);
        const where = size(viewport);
        if (seen.spots.length === 0) {
          failures.push(`${where}: there is no spot to stand in, so nothing here was asserted`);
          continue;
        }
        for (const spot of seen.spots) {
          if (spot.off === null || spot.off > STILL) {
            failures.push(
              `${where}: the spot ${spot.key} is ${spot.off === null ? 'without a throw' : `${spot.off.toFixed(1)}px from the foot of its throw`} — ` +
                'the Model, the drawing over it and the buttons over that have stopped being one box',
            );
          }
          if (band && !spot.pressable) {
            failures.push(`${where}: the spot ${spot.key} cannot be pressed, ${spot.hit} is over it`);
          }
        }
        if (!band) continue;
        if (!(seen.links < seen.steps)) {
          failures.push(
            `${where}: the links end at ${seen.links?.toFixed(0)}px and the steps start at ${seen.steps?.toFixed(0)}px, so one is written over the other`,
          );
        }
        for (const part of ['foot', 'tablet']) {
          if (!(seen[part] <= seen.window)) {
            failures.push(`${where}: the ${part} ends at ${seen[part]?.toFixed(0)}px in a ${seen.window}px window`);
          }
        }
        // The word is the Front Screen's own box and not this masthead's, so the LEFT EDGE and the
        // line are what the two share.
        const mast = seen.masthead;
        const slot = await page.evaluate(() => {
          const panel = document.querySelector('.projects-panel__masthead');
          const port = window.portfolio.ports()[1];
          const r = panel.getBoundingClientRect();
          return { x: r.x, y: r.y + window.scrollY - port, height: r.height, size: getComputedStyle(panel).fontSize };
        });
        const apart = Math.max(Math.abs(mast.x - slot.x), Math.abs(mast.y - slot.y));
        if (apart > STILL) {
          failures.push(
            `${where}: this masthead is ${apart.toFixed(1)}px from where the Gallery's stands, and the one PROJECTS is held still over both`,
          );
        }
        notes.push(
          `${where}: ${seen.spots.length} spots, the furthest ${Math.max(...seen.spots.map((s) => s.off)).toFixed(2)}px from its throw; ` +
            `${(seen.steps - seen.links).toFixed(0)}px between the links and the steps`,
        );
      } finally {
        await context.close();
      }
    }

    // ---- every answer the Tablet has ------------------------------------------
    {
      const { context, page } = await open(browser, origin, { path: '/portfolio/opening-book' });
      try {
        failures.push(...(await settle(page)));
        await arrive(page);
        const said = await page.evaluate(async () => {
          const root = document.getElementById('opening-book');
          const answers = [];
          for (const spot of root.querySelectorAll('[data-opening-book-spot]')) {
            spot.click();
            const picture = root.querySelector('[data-opening-book-picture]');
            const scene = root.querySelector('[data-opening-book-scene]');
            await Promise.all([picture, scene].map((one) => one.decode().catch(() => {})));
            const shows = (image, wanted) => image.naturalWidth > 0 && new URL(image.src).pathname === wanted;
            const clip = await fetch(spot.dataset.clip, { method: 'HEAD' }).catch(() => null);
            const words = [...root.querySelectorAll('[data-opening-book-say]')].map((e) => e.textContent);
            answers.push({
              key: spot.dataset.openingBookSpot,
              pressed: [...root.querySelectorAll('[data-opening-book-spot][aria-pressed="true"]')].map((e) => e.dataset.openingBookSpot),
              lit: [...root.querySelectorAll('.opening-book__throw.is-on')].map((e) => e.dataset.openingBookThrow),
              drawn: shows(picture, spot.dataset.picture) && shows(scene, spot.dataset.scene),
              clip: clip?.ok === true,
              words: words.join(' | '),
            });
          }
          return answers;
        });
        for (const one of said) {
          for (const [what, keys] of [['pressed', one.pressed], ['lit', one.lit]]) {
            if (keys.length !== 1 || keys[0] !== one.key) {
              failures.push(`after pressing ${one.key}, ${what} is ${keys.join(', ') || 'nothing'}`);
            }
          }
          if (!one.drawn) failures.push(`after pressing ${one.key} the Tablet is not showing its two pictures`);
          if (!one.clip) failures.push(`${one.key} names a clip that does not answer`);
        }
        const different = new Set(said.map((one) => one.words)).size;
        if (different !== said.length) {
          failures.push(`${said.length} spots and ${different} different answers: the Tablet's words do not follow the spot`);
        }
        notes.push(`${said.length} spots pressed, ${different} answers, each with its pictures and clip`);
      } finally {
        await context.close();
      }
    }

    // ---- the two readers who are sent no clip ----------------------------------
    for (const [who, options] of [
      ['asked for less motion', { reducedMotion: 'reduce' }],
      ['runs no script', { javaScriptEnabled: false }],
    ]) {
      const { context, page, record } = await open(browser, origin, { path: '/portfolio/opening-book', ...options });
      try {
        await page.waitForLoadState('networkidle').catch(() => {});
        const tablet = page.locator('[data-opening-book-tablet]');
        await tablet.scrollIntoViewIfNeeded();
        await page.waitForLoadState('networkidle').catch(() => {});
        const sent = record.responses.filter((one) => /mirage-t-.*\.mp4/.test(one.url));
        if (sent.length > 0) failures.push(`a reader who ${who} was sent ${sent.length} clip(s)`);
        const opacity = await tablet.evaluate((el) => getComputedStyle(el).opacity).catch(() => 'unread');
        if (opacity !== '1') failures.push(`a reader who ${who} has a Tablet at opacity ${opacity}`);
      } finally {
        await context.close();
      }
    }

    return { failures, notes };
  },
};
