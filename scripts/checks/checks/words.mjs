import { open } from '../lib/page.mjs';

const WINDOWS = [
  [1440, 900],
  [1100, 720],
  [844, 390],
  [390, 844],
  [360, 640],
];

/**
 * Where a pinned screen comes to rest, its words are readable: inside the window, and with
 * none of the pictures that moved into place lying over them. `seen` is what they are
 * about, and one of it has to be showing.
 */
const RESTS = [
  { section: 'photo-gallery', pinned: '.photo-gallery__sort', at: 1, words: '.photo-gallery__words', clear: '.photo-gallery__tile' },
  { section: 'eater-map', pinned: '.eater-map', at: 0, words: '.eater-map__words--first', seen: '.eater-map__level' },
  { section: 'eater-map', pinned: '.eater-map', at: 1, words: '.eater-map__words--third', clear: '.eater-map__stations', seen: '.eater-map__level' },
  { section: 'opening-book', pinned: '.opening-book', at: 0, words: '.opening-book__words--first', seen: '.opening-book__crossing img' },
  { section: 'opening-book', pinned: '.opening-book', at: 0.4, words: '.opening-book__words--second', seen: '.opening-book__crossing img' },
  { section: 'opening-book', pinned: '.opening-book', at: 0.7, words: '.opening-book__words--third', seen: '.opening-book__crossing img' },
  { section: 'opening-book', pinned: '.opening-book', at: 1, words: '.opening-book__words--fourth', clear: '.opening-book__tablet', seen: '.opening-book__tablet' },
];

export const check = {
  name: 'words',
  title: 'the words of a pinned screen are in the window and nothing covers them',

  async run({ browser, origin }) {
    const found = await Promise.all(
      WINDOWS.map(async ([width, height]) => {
        const { context, page } = await open(browser, origin, { viewport: { width, height } });
        try {
          const wrong = [];
          for (const rest of RESTS) {
            const read = await page.evaluate(async ({ pinned, at, words, clear, seen }) => {
              const box = document.querySelector(pinned);
              const top = box.getBoundingClientRect().top + scrollY;
              scrollTo({ top: top + (box.offsetHeight - innerHeight) * at, behavior: 'instant' });
              await new Promise((next) => requestAnimationFrame(() => requestAnimationFrame(next)));
              const element = document.querySelector(words);
              const { left, right, top: above, bottom } = element.getBoundingClientRect();
              /* The part of a picture that shows: what it is inside of may cut it off. */
              const showing = (one) => {
                const box = one.getBoundingClientRect();
                const part = { left: box.left, right: box.right, top: box.top, bottom: box.bottom };
                for (let at = one.parentElement; at; at = at.parentElement) {
                  if (!/clip|hidden/.test(getComputedStyle(at).overflowY)) continue;
                  const cut = at.getBoundingClientRect();
                  part.top = Math.max(part.top, cut.top);
                  part.bottom = Math.min(part.bottom, cut.bottom);
                }
                return part;
              };
              const over = [...(clear ? document.querySelectorAll(clear) : [])].filter((one) => {
                const other = showing(one);
                return other.left < right && other.right > left && other.top < bottom && other.bottom > above;
              });
              return {
                shown: Number(getComputedStyle(element).opacity),
                inside: left >= 0 && above >= 0 && right <= innerWidth && bottom <= innerHeight,
                over: over.length,
                blank:
                  seen !== undefined &&
                  ![...document.querySelectorAll(seen)].some((one) => {
                    const { visibility, opacity } = getComputedStyle(one);
                    return visibility === 'visible' && Number(opacity) > 0.98;
                  }),
              };
            }, rest);
            const where = `${width}x${height}, ${rest.words}`;
            if (read.shown < 0.98) wrong.push(`${where}: only ${read.shown} opaque at rest`);
            if (!read.inside) wrong.push(`${where}: runs out of the window`);
            if (read.blank) wrong.push(`${where}: no ${rest.seen} is showing behind it`);
            if (read.over > 0) wrong.push(`${where}: ${read.over} picture(s) lie over it`);
          }
          return wrong;
        } finally {
          await context.close();
        }
      }),
    );
    return found.flat();
  },
};
