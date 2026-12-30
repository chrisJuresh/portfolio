import { open } from '../lib/page.mjs';

const WINDOWS = [
  [2560, 1300],
  [1440, 900],
  [1100, 720],
  [820, 1180],
  [844, 390],
  [390, 844],
  [320, 568],
];

/** No window scrolls sideways. */
export const check = {
  name: 'across',
  title: 'nothing reaches past the page across, at any window',

  async run({ browser, origin }) {
    const found = await Promise.all(
      WINDOWS.map(async ([width, height]) => {
        const { context, page } = await open(browser, origin, { viewport: { width, height } });
        try {
          const over = await page.evaluate(() => {
            const root = document.documentElement;
            return root.scrollWidth - root.clientWidth;
          });
          return over > 1 ? [`${width}x${height}: the document is ${over}px wider than the window`] : [];
        } finally {
          await context.close();
        }
      }),
    );
    return found.flat();
  },
};
