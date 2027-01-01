import { open } from '../lib/page.mjs';

/** The strip drags, a drag is not a click, and a click opens the photograph. */
export const check = {
  name: 'photographs',
  title: 'the strip drags, and a photograph opens and closes',

  async run({ browser, origin }) {
    const { context, page } = await open(browser, origin);
    try {
      const failures = [];
      const strip = page.locator('[data-strip]');
      const box = await strip.boundingBox();
      const left = () => strip.evaluate((element) => element.scrollLeft);
      const opened = () => page.evaluate(() => document.querySelector('.lightbox').open);
      const y = box.y + box.height / 2;

      if ((await left()) !== 0) failures.push(`the strip opens at ${await left()}px, not at its first photograph`);
      await page.mouse.move(box.x + 250, y);
      await page.mouse.down();
      await page.mouse.move(box.x + 40, y, { steps: 6 });
      await page.mouse.up();
      if ((await left()) < 100) failures.push('dragging the strip did not move it');
      if (await opened()) failures.push('dragging the strip opened a photograph');
      await page.waitForFunction(() => !document.querySelector('.is-dragging'), undefined, { timeout: 3000 }).catch(() => {
        failures.push('the strip never settled after a drag');
      });

      await strip.locator('button').nth(1).click();
      if (!(await opened())) failures.push('clicking a photograph did not open it');
      else {
        const picture = page.locator('.lightbox .photo');
        const first = await picture.getAttribute('data-photo');
        await page.locator('.lightbox .photo[data-photo-drawn]').waitFor({ timeout: 15_000 });
        await page.keyboard.press('ArrowRight');
        if ((await picture.getAttribute('data-photo')) === first) failures.push('the right arrow did not turn the page');
        await page.keyboard.press('Escape');
        if (await opened()) failures.push('Escape did not close the photograph');
      }
      return failures;
    } finally {
      await context.close();
    }
  },
};
