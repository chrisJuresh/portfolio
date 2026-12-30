import { start } from '../../editor/server.mjs';

/** The Editor opens on the built page and finds something to edit in every Section. */
export const check = {
  name: 'editor',
  title: 'the Editor opens and finds every Section',

  async run({ browser, repoRoot, dist }) {
    const roots = {
      sections: `${repoRoot}/src/sections`,
      kernel: `${repoRoot}/src/kernel`,
      bakes: `${repoRoot}/design/bake`,
      overrides: `${repoRoot}/src`,
    };
    // Nothing here writes: it reads what the Editor offers and closes it.
    const served = await start({ dist, roots, repoRoot, canPublish: false, canBake: false });
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    try {
      const page = await context.newPage();
      const failures = [];
      page.on('pageerror', (error) => failures.push(`uncaught: ${error.stack ?? error}`));
      await page.goto(`${served.origin}/portfolio`, { waitUntil: 'load' });
      const ready = await page
        .waitForFunction(() => document.querySelectorAll('[data-editor-field]').length > 0, undefined, { timeout: 8000 })
        .catch(() => null);
      if (!ready) return [...failures, 'no text on the page became editable'];
      const bare = await page.evaluate(() =>
        [...document.querySelectorAll('[data-section]')]
          .filter((section) => !section.querySelector('[data-editor-field]'))
          .map((section) => section.id),
      );
      return [...failures, ...bare.map((id) => `nothing in ${id} can be edited`)];
    } finally {
      await context.close();
      await served.close();
    }
  },
};
