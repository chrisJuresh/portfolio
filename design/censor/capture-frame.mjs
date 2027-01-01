/**
 * What each clip of the photo vault is filmed at. Read by recapture.mjs and by the
 * `projects-panel` Check.
 */

/* `scale` is what the clip is filmed at and `still` what the still is taken at, which is what fills a 4K screen. */
const DESKTOP = { width: 1440, height: 900, scale: 2, still: 2.7 };

/**
 * How many rows of the desktop clip the Frame's titlebar covers. The recording runs under
 * the titlebar, which is glass, so the page is filmed with this much of its own ground above
 * the toolbar. A number and not a reading of tokens.css, because it is what the clip on disk
 * was CUT with: the Check compares the Token against it.
 */
export const BAR = Math.ceil(0.034583 * DESKTOP.width);

/** The vault's own margin above its toolbar (`--header-top` in photos ui/src/app.css). */
const VAULT_HEADER_TOP = 14;

/** The vault's own room above its title on a phone (`.title` in photos PhoneHeader.svelte). */
const VAULT_TITLE_TOP = 28;

/**
 * `top` is where the toolbar, or a phone's title, is filmed: clear of the titlebar, or of the
 * camera the Frame draws. `travel` is how far the clip scrolls. `cut` is how wide the clip every
 * screen gets is; `large` is a second one, as it was filmed, for a screen with the pixels for it.
 */
export const VIEWS = {
  desktop: { ...DESKTOP, top: VAULT_HEADER_TOP + BAR, travel: 650, cut: 1440, large: true, file: 'photos-grid' },
  phone: { width: 390, height: 844, scale: 2, still: 4.05, top: VAULT_TITLE_TOP + 40, travel: 700, cut: 780, file: 'photos-phone' },
};

/**
 * The two wide shapes the landing page shows the app in. Each is a page of its own, laid out at
 * that shape, so that nothing of it is cut off at the sides. Stills only, and no titlebar.
 */
export const STILLS = {
  '3x2': { width: 1260, height: 840, still: 2.5, top: VAULT_HEADER_TOP, file: 'photos-3x2' },
  '4x3': { width: 1120, height: 840, still: 2.5, top: VAULT_HEADER_TOP, file: 'photos-4x3' },
};
