import { DESK, PHONE, THEMES, open } from '../lib/page.mjs';

/**
 * The scene has a beginning and an end, and #projects is the end.
 *
 * The day opens the light theme and is gone by the time the word stands; the dark theme
 * opens at night. Reduced motion gets the same two ends.
 */
export const check = {
  name: 'nightfall',
  title: 'day turns to night behind the word, and #projects lands on it',

  async run({ browser, origin }) {
    const visits = THEMES.flatMap((theme) =>
      [DESK, PHONE].flatMap((viewport) =>
        ['no-preference', 'reduce'].map((reducedMotion) => ({ theme, viewport, reducedMotion })),
      ),
    );
    const found = await Promise.all(
      visits.map(async (visit) => {
        const { context, page } = await open(browser, origin, visit);
        try {
          const read = () =>
            page.evaluate(async () => {
              await new Promise((next) => requestAnimationFrame(() => requestAnimationFrame(next)));
              const style = (part) => getComputedStyle(document.querySelector(`.front-screen__${part}`));
              const shown = (part) => (style(part).display === 'none' ? 0 : Number(style(part).opacity));
              const word = document.querySelector('.front-screen__word').getBoundingClientRect();
              return {
                day: shown('sky--day'),
                word: style('word').visibility === 'visible' ? shown('word') : 0,
                inside: word.top >= 0 && word.left >= 0 && word.right <= innerWidth && word.bottom <= innerHeight,
              };
            });
          const opens = await read();
          await page.evaluate(() => {
            location.hash = 'projects';
          });
          const ends = await read();
          const wrong = [];
          const day = visit.theme === 'light' ? 1 : 0;
          if (Math.abs(opens.day - day) > 0.05) wrong.push(`opens with ${opens.day} of the day, wanted ${day}`);
          if (opens.word > 0.05) wrong.push('the word is up before the page has been scrolled');
          if (ends.day > 0.02) wrong.push(`${ends.day} of the day is left at #projects`);
          if (ends.word < 0.98) wrong.push(`the word is only ${ends.word} there at #projects`);
          if (!ends.inside) wrong.push('the word does not fit the window at #projects');
          return wrong.map((one) => `${visit.theme}, ${visit.viewport.width}px, motion ${visit.reducedMotion}: ${one}`);
        } finally {
          await context.close();
        }
      }),
    );
    return found.flat();
  },
};
