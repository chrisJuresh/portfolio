import { DESK, open, settle, withoutOrigin } from '../lib/page.mjs';

/**
 * Opening Book, and whether the one idea in it holds: the Sun is on one side, and
 * everything it lights is on the same one.
 *
 * EVERY FAILURE HERE LOOKS FINE IN A STILL. A clip left on the other side plays,
 * a tablet showing the wrong throw is still a tablet, and a caption under the
 * wrong one still reads. So a side is read as a set: what the Section says it is,
 * where the Sun stands, which button is down, and which half of every pair is on
 * the screen, all from one frame after the Sun has come to rest.
 *
 * IT ASSERTS NOTHING ABOUT THE LIGHT. What a sunset looks like and how long the
 * Day takes are the author's. The waits below are on arrival and never on a time.
 *
 * ONE SCREEN, because this is a middle Section: the turn from it goes to the next
 * port whatever it hangs under its own (src/sections/opening-book/NOTES.md).
 */

/** The band's short corner, where the least room is. */
const CORNER = { width: 1100, height: 700 };
const PHONES = [
  { width: 390, height: 844 },
  { width: 320, height: 640 },
];

/** Rects are subpixel and boxes are laid out in whole ones. */
const SLACK = 1;
/** How long the Sun is given to come to rest. A machine under load is slow, not wrong. */
const PATIENCE = 20_000;

/** What only a reader who is going to see it move should be sent. */
const MOVES = /\.mp4(\?|$)|\/sun-\d\d\.[\w-]+\.avif/;

/** Everything in the Section that has a side, as it is on the screen now. */
const read = (/** @type {import('playwright').Page} */ page) =>
  page.evaluate(() => {
    const root = document.querySelector('.opening-book');
    if (!(root instanceof HTMLElement)) return null;
    const seen = (/** @type {Element} */ element) => {
      const style = getComputedStyle(element);
      return style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity) > 0.5;
    };
    const pairs = [
      ['the throws on the Model', '.opening-book__throws'],
      ['the places', '.opening-book__places'],
      ['the clip', 'video'],
      ['the words beside it', '.opening-book__said > div'],
      ['the tablet', '.opening-book__tablet > img'],
      ['what to say to it', '.opening-book__ask > span'],
    ].map(([what, selector]) => ({
      what,
      of: [...root.querySelectorAll(`${selector}[data-of]`)].filter(seen).map((e) => e.getAttribute('data-of')),
    }));
    const box = root.getBoundingClientRect();
    const sheet = root.querySelector('.opening-book__sheet')?.getBoundingClientRect();
    const disc = root.querySelector('.opening-book__disc')?.getBoundingClientRect();
    const credit = root.querySelector('.opening-book__credit');
    const line = credit?.getBoundingClientRect();
    return {
      credited:
        !!credit && !!line && seen(credit) && line.height > 0 && line.left >= 0 && line.right <= innerWidth &&
        line.bottom <= box.bottom + 1 && /Valve/.test(credit.textContent ?? ''),
      side: root.dataset.side ?? null,
      pressed: [...root.querySelectorAll('[data-choose][aria-pressed="true"]')].map((b) => b.getAttribute('data-choose')),
      // 0 is the sheet's left edge and 1 its right: T stands in the west.
      sun: sheet && disc ? (disc.x + disc.width / 2 - sheet.x) / sheet.width : null,
      disc: disc ? { x: disc.x + disc.width / 2, y: disc.y + disc.height / 2 } : null,
      pairs,
      box: { top: box.top, height: box.height, bottom: box.bottom },
      fold: window.innerHeight,
      page: { wide: document.documentElement.scrollWidth, room: document.documentElement.clientWidth },
    };
  });

/**
 * @param {Awaited<ReturnType<typeof read>>} seen
 * @param {'t' | 'ct'} side
 * @param {string} where
 */
function sided(seen, side, where) {
  if (!seen) return [`${where}: there is no Opening Book on the page`];
  const failures = [];
  if (seen.side !== side) failures.push(`${where}: the Section says it is on ${seen.side}, not ${side}`);
  if (seen.pressed.join() !== side) {
    failures.push(`${where}: the button that is down is "${seen.pressed.join()}", not "${side}"`);
  }
  if (seen.sun === null || (side === 't' ? seen.sun > 0.2 : seen.sun < 0.8)) {
    failures.push(
      `${where}: the Sun stands ${seen.sun === null ? 'nowhere' : `${Math.round(seen.sun * 100)}% of the way across`}, ` +
        `and ${side === 't' ? 'sunset is in the west' : 'sunrise is in the east'}`,
    );
  }
  if (!seen.credited) failures.push(`${where}: the line crediting the match data and Valve is not on show`);
  for (const { what, of } of seen.pairs) {
    if (of.join() !== side) failures.push(`${where}: ${what} on the screen is "${of.join()}", not "${side}"`);
  }
  return failures;
}

/** Wait for the Sun to come to rest on a side; the reading after it says what is wrong if it does not. */
const rest = (/** @type {import('playwright').Page} */ page, /** @type {number} */ progress) =>
  page
    .waitForFunction((at) => window.portfolio.timelines.get('opening-book')?.progress() === at, progress, {
      timeout: PATIENCE,
    })
    .catch(() => null);

export const check = {
  name: 'opening-book',
  title: 'one side at a time, in every place the Sun lights',

  /** @param {{ browser: import('playwright').Browser, origin: string }} ctx */
  async run({ browser, origin }) {
    /** @type {string[]} */
    const failures = [];
    /** @type {string[]} */
    const notes = [];

    const inTheBand = async (/** @type {{ width: number, height: number }} */ viewport) => {
      const size = `${viewport.width}x${viewport.height}`;
      const { context, page } = await open(browser, origin, { viewport, path: '/portfolio/opening-book' });
      try {
        // The arrival: the reader lands at sunrise and the Sun crosses once.
        await rest(page, 1);
        const landed = await read(page);
        failures.push(...sided(landed, 't', `${size}, after the arrival`));
        if (!landed) return;
        if (Math.abs(landed.box.height - landed.fold) > SLACK) {
          failures.push(
            `${size}: the Section is ${landed.box.height.toFixed(1)}px tall in a ${landed.fold}px window. It is a ` +
              'middle Section, so the page turn skips whatever it hangs below the fold.',
          );
        }

        for (const [side, progress] of /** @type {const} */ ([['ct', 0], ['t', 1]])) {
          await page.click(`[data-choose="${side}"]`);
          await rest(page, progress);
          failures.push(...sided(await read(page), side, `${size}, the ${side} button`));
          // Both sides' words are laid out in one cell, so both have to fit it.
          const spilt = await page.evaluate((slack) => {
            const root = document.querySelector('.opening-book');
            if (!root) return ['the Section'];
            const fold = root.getBoundingClientRect().bottom;
            const words = root.querySelector('.opening-book__words')?.getBoundingClientRect();
            const foot = root.querySelector('.opening-book__foot')?.getBoundingClientRect();
            const word = document.querySelector('.opening-book__masthead')?.getBoundingClientRect();
            const out = [...root.querySelectorAll('p, h2, h3, a, button')]
              .filter((e) => {
                const box = e.getBoundingClientRect();
                return box.width > 0 && (box.bottom > fold + slack || box.right > innerWidth + slack || box.left < -slack);
              })
              .map((e) => `"${e.textContent?.trim().slice(0, 40)}" is off the screen`);
            if (words && foot && words.bottom > foot.top + slack) out.push('the words run into the clip under them');
            if (words && word && word.height > 0 && words.top < word.bottom - slack) out.push('the title runs into PROJECTS');
            return out;
          }, SLACK);
          failures.push(...spilt.map((what) => `${size}, ${side}: ${what}`));
        }

        // A hand on the Sun: taken most of the way and let go, it finishes the Day itself.
        const at = await read(page);
        const sheet = await page.locator('.opening-book__sheet').boundingBox();
        if (at?.disc && sheet) {
          await page.mouse.move(at.disc.x, at.disc.y);
          await page.mouse.down();
          await page.mouse.move(sheet.x + sheet.width * 0.5, sheet.y, { steps: 6 });
          await page.mouse.move(sheet.x + sheet.width * 0.86, sheet.y + sheet.height * 0.2, { steps: 6 });
          await page.mouse.up();
          await rest(page, 0);
          failures.push(...sided(await read(page), 'ct', `${size}, the Sun taken east by hand`));
        }
        notes.push(`${size}: one screen, and both sides whole by button and by hand`);
      } finally {
        await context.close();
      }
    };

    const still = async () => {
      const { context, page, record } = await open(browser, origin, {
        reducedMotion: 'reduce',
        path: '/portfolio/opening-book',
      });
      try {
        failures.push(...(await settle(page)).map((why) => `reduced motion: ${why}`));
        failures.push(...sided(await read(page), 't', 'reduced motion'));
        await page.click('[data-choose="ct"]');
        // No wait: with stillness asked for, the other side is there or it is not.
        failures.push(...sided(await read(page), 'ct', 'reduced motion, the ct button'));
        const sent = record.responses.map((r) => withoutOrigin(r.url, origin)).filter((url) => MOVES.test(url));
        if (sent.length > 0) {
          failures.push(
            `reduced motion: ${sent.length} moving picture(s) were fetched without being asked for, ${sent[0]} first`,
          );
        }
        const clip = page.waitForResponse((r) => r.url().includes('.mp4'), { timeout: PATIENCE }).catch(() => null);
        await page.click('.opening-book__play');
        if (!(await clip)) failures.push('reduced motion: the play button fetches no clip');
        notes.push('reduced motion: both sides at once, nothing fetched that moves until play is pressed');
      } finally {
        await context.close();
      }
    };

    const withoutScript = async () => {
      const { context, page } = await open(browser, origin, { javaScriptEnabled: false });
      try {
        const shown = await page.evaluate(() =>
          [...document.querySelectorAll('.opening-book [data-of]')]
            .filter((e) => getComputedStyle(e).display !== 'none')
            .map((e) => e.getAttribute('data-of')),
        );
        if (shown.length === 0 || shown.some((side) => side !== 't')) {
          failures.push(`without script the Section shows [${shown.join()}] and it should be one whole side`);
        }
        notes.push(`without script: ${shown.length} things on show, all of one side`);
      } finally {
        await context.close();
      }
    };

    const onAPhone = async (/** @type {{ width: number, height: number }} */ viewport) => {
      const { context, page } = await open(browser, origin, { viewport, path: '/portfolio/opening-book' });
      try {
        failures.push(...(await settle(page)).map((why) => `${viewport.width}px: ${why}`));
        await page.click('[data-choose="t"]');
        await rest(page, 1);
        const seen = await read(page);
        failures.push(...sided(seen, 't', `${viewport.width}px`));
        if (seen && seen.page.wide > seen.page.room) {
          failures.push(`${viewport.width}px: the page is ${seen.page.wide}px wide in a ${seen.page.room}px window`);
        }
        notes.push(`${viewport.width}px: whole, and no wider than the phone`);
      } finally {
        await context.close();
      }
    };

    await Promise.all([inTheBand(DESK), inTheBand(CORNER)]);
    await Promise.all([still(), withoutScript(), ...PHONES.map(onAPhone)]);
    return { failures, notes };
  },
};
