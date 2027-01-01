import { inBothThemes, settle, withoutOrigin } from '../lib/page.mjs';

/**
 * Every asset the page reaches for arrives.
 *
 * Run in both themes, and with the whole Effect Stack lit, because a reference
 * that is never followed is a reference this Check cannot see: the shapes the
 * Stars are masked by are fetched in the dark theme alone, and a layer's texture is only referenced once that layer
 * is named.
 *
 * WHERE THIS STOPS, stated so nobody reads more into a pass than is there: it
 * asserts that everything the page FETCHED arrived. The photographs are
 * the `photographs` Check's.
 */

/** Every layer, so both Effect Stack textures are actually fetched. */
const ALL_LAYERS = 'paper halftone film grain grille scan roll tube vignette';

export const check = {
  name: 'assets',
  title: 'every asset the page reaches for arrives',

  /** @param {{ browser: import('playwright').Browser, origin: string }} ctx */
  async run({ browser, origin }) {
    const found = await inBothThemes(
      browser,
      origin,
      { fx: ALL_LAYERS },
      async ({ theme, page, record }) => {
        /** @type {string[]} */
        const failures = (await settle(page)).map((why) => `${theme}: ${why}`);

        const reported = new Set();
        for (const { status, url } of record.responses) {
          if (status < 400) continue;
          if (reported.has(url)) continue;
          reported.add(url);
          failures.push(`${theme}: ${status} for ${withoutOrigin(url, origin)}`);
        }
        for (const { url, failure } of record.failed) {
          // A 404 already reported above also arrives here as an aborted request,
          // and one broken file is one thing to fix rather than two lines to read.
          if (reported.has(url)) continue;
          reported.add(url);
          failures.push(`${theme}: ${withoutOrigin(url, origin)} never answered — ${failure}`);
        }

        // A page that fetched almost nothing is a page whose stylesheet did not
        // arrive, which would otherwise read as "no asset 404'd".
        if (record.responses.length < 4) {
          failures.push(
            `${theme}: only ${record.responses.length} response(s) — the document fetched nothing, so nothing was checked`,
          );
        }

        return failures;
      },
    );

    return found.flat();
  },
};
