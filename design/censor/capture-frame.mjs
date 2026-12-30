/**
 * What each clip of the photo vault is filmed at. Read by recapture.mjs and by the
 * `projects-panel` Check.
 */

const DESKTOP = { width: 1440, height: 900, scale: 1 };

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
 * camera the Frame draws. `travel` is how far the clip scrolls.
 */
export const VIEWS = {
  desktop: { ...DESKTOP, top: VAULT_HEADER_TOP + BAR, travel: 650, file: 'photos-grid' },
  phone: { width: 390, height: 844, scale: 2, top: VAULT_TITLE_TOP + 40, travel: 700, file: 'photos-phone' },
};
