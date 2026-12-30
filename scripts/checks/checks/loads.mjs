import { DESK, PHONE, THEMES, open, walk } from '../lib/page.mjs';

/** Everything the page asks for arrives, every picture decodes, and nothing logs an error. */
export const check = {
  name: 'loads',
  title: 'every picture and face arrives, and nothing logs an error',

  async run({ browser, origin }) {
    const visits = THEMES.flatMap((theme) => [DESK, PHONE].map((viewport) => ({ theme, viewport })));
    const found = await Promise.all(
      visits.map(async ({ theme, viewport }) => {
        const { context, page, wrong } = await open(browser, origin, { theme, viewport });
        try {
          await walk(page);
          await page.locator('[data-theme-toggle]').click();
          const broken = await page.evaluate(async () => {
            const bad = [];
            for (const image of document.images) {
              if (!image.currentSrc || image.closest('dialog')) continue;
              await image.decode().catch(() => bad.push(`${image.currentSrc} does not decode`));
            }
            for (const face of document.fonts) {
              await face.load().catch(() => bad.push(`${face.family} ${face.style} does not load`));
            }
            if (document.fonts.size === 0) bad.push('the page declares no faces');
            return bad;
          });
          return [...wrong, ...broken].map((one) => `${theme}, ${viewport.width}px: ${one}`);
        } finally {
          await context.close();
        }
      }),
    );
    return found.flat();
  },
};
