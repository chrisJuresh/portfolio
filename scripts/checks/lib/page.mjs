/** Opening the page the way a Check needs it. */

export const PAGE = '/portfolio';
export const DESK = { width: 1440, height: 900 };
export const PHONE = { width: 390, height: 844 };
export const THEMES = /** @type {const} */ (['light', 'dark']);

/** @param {string} url @param {string} origin */
export const withoutOrigin = (url, origin) => (url.startsWith(origin) ? url.slice(origin.length) : url);

/**
 * A fresh page on a built tree, with everything that went wrong on it recorded.
 *
 * @param {import('playwright').Browser} browser
 * @param {string} origin
 * @param {{ theme?: 'light' | 'dark', path?: string, viewport?: { width: number, height: number },
 *   reducedMotion?: 'reduce' | 'no-preference' }} [options]
 */
export async function open(browser, origin, options = {}) {
  const { theme = 'light', path = PAGE, viewport = DESK, reducedMotion = 'no-preference' } = options;
  const context = await browser.newContext({ viewport, reducedMotion, colorScheme: theme });
  const page = await context.newPage();
  /** @type {string[]} */
  const wrong = [];
  page.on('response', (response) => {
    if (response.status() >= 400) wrong.push(`${response.status()} for ${withoutOrigin(response.url(), origin)}`);
  });
  page.on('requestfailed', (request) => {
    wrong.push(`${withoutOrigin(request.url(), origin)} never answered: ${request.failure()?.errorText ?? 'unknown'}`);
  });
  page.on('console', (message) => {
    if (message.type() === 'error' && !/^Failed to load resource/.test(message.text())) {
      wrong.push(`console.error: ${message.text()}`);
    }
  });
  page.on('pageerror', (error) => wrong.push(`uncaught: ${error.stack ?? error}`));
  await page.goto(origin + path, { waitUntil: 'load' });
  return { context, page, wrong };
}

/** Walk the whole document so everything lazy has been asked for, and come back. */
export async function walk(page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.6) {
      scrollTo({ top: y, behavior: 'instant' });
      await new Promise((frame) => requestAnimationFrame(() => requestAnimationFrame(frame)));
    }
  });
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
}
