import { THEMES, open } from '../lib/page.mjs';

/**
 * The profile README's picture still crops.
 *
 * github.com/chrisJuresh/chrisJuresh photographs this page and fails if the first screen is
 * not the shape it expects (docs/agents/external-capture.md). These are the same readings.
 */
export const check = {
  name: 'readme',
  title: "the profile README's capture finds what it crops",

  async run({ browser, origin }) {
    const found = await Promise.all(
      THEMES.map(async (theme) => {
        const { context, page } = await open(browser, origin, {
          theme,
          viewport: { width: 1000, height: 1000 },
          reducedMotion: 'reduce',
        });
        try {
          // The capture hides scrollbars, and this browser does not.
          await page.addStyleTag({ content: 'html { scrollbar-width: none; }' });
          const shape = await page.evaluate(() => {
            const box = (selector) => document.querySelector(selector)?.getBoundingClientRect();
            document.documentElement.setAttribute('data-fx', '');
            const layers = [...document.querySelectorAll('.fx > *')];
            const listing = document.querySelector('.front-screen__listing');
            return {
              column: box('.front-screen__col')?.width,
              photo: box('.front-screen__slide')?.width,
              gap: Number.parseFloat(getComputedStyle(document.querySelector('.front-screen__photos')).columnGap),
              photographs: document.querySelectorAll('.front-screen__slide img').length,
              heading: listing?.querySelector('.front-screen__heading')?.textContent,
              entries: listing?.querySelectorAll('.front-screen__entry').length ?? 0,
              layers: layers.length,
              painted: layers.filter((layer) => getComputedStyle(layer).display !== 'none').length,
            };
          });
          const wrong = [];
          const across = Math.round(2 * (1.75 * shape.photo + shape.gap) - shape.column);
          if (across !== 592) wrong.push(`the crop works out at ${across}px across and the capture insists on 592`);
          if (shape.photographs < 3) wrong.push('fewer than three photographs in the strip');
          if (!shape.heading || shape.entries < 2) wrong.push('the first listing needs a heading and two entries');
          if (shape.layers === 0 || shape.painted > 0) wrong.push('an empty data-fx does not turn the grain off');

          await page.setViewportSize({ width: 592, height: 1000 });
          const crop = await page.evaluate(() => {
            const section = document.querySelector('.front-screen');
            const column = document.querySelector('.front-screen__col');
            const { left, right } = column.getBoundingClientRect();
            section.style.paddingTop = `${left}px`;
            return {
              left,
              right: innerWidth - right,
              top: column.getBoundingClientRect().top,
              photo: document.querySelector('.front-screen__slide').getBoundingClientRect().left,
            };
          });
          for (const [what, value] of Object.entries(crop)) {
            if (Math.abs(value - 80) > 0.5) wrong.push(`the ${what} gutter of the crop is ${value}px, wanted 80`);
          }
          return wrong.map((one) => `${theme}: ${one}`);
        } finally {
          await context.close();
        }
      }),
    );
    return found.flat();
  },
};
