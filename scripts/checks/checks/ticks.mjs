import { open } from '../lib/page.mjs';

/** What each window has to have at the least: the scene, the photographs three times, the
 *  map three times, the grenades three times, the list and the end. */
const FEWEST = 13;
const WINDOWS = [
  [1920, 1080],
  [1366, 768],
  [390, 844],
];

const at = (page) => page.evaluate(() => scrollY);

/** Where the page is once it has stopped, or null if it never does. Counted in the page's
 *  own frames and not in time, because on a busy machine a glide can miss several. */
async function settled(page) {
  await page.waitForTimeout(80);
  return page.evaluate(async () => {
    let before = scrollY;
    let same = 0;
    for (let i = 0; i < 600; i += 1) {
      await new Promise(requestAnimationFrame);
      same = scrollY === before ? same + 1 : 0;
      before = scrollY;
      if (same === 15) return before;
    }
    return null;
  });
}

async function tick(page, way) {
  await page.mouse.wheel(0, way * 100);
  return settled(page);
}

/** Flicks as a trackpad sends them, one event a frame: up fast, then a long tail. The next
 *  one starts `into` events into the tail of the last. */
const flicks = (page, count, into = 45) =>
  page.evaluate(
    async ([many, cut]) => {
      for (let n = 0; n < many; n += 1) {
        const shape = [4, 14, 27, 38, 47, 50];
        while (shape.at(-1) > 1) shape.push(shape.at(-1) * 0.93);
        for (const deltaY of n < many - 1 ? shape.slice(0, cut) : shape) {
          await new Promise(requestAnimationFrame);
          document.body.dispatchEvent(new WheelEvent('wheel', { deltaY: deltaY + 0.3, bubbles: true, cancelable: true }));
        }
      }
    },
    [count, into],
  );

/** Down the page a tick at a time and back up it, stopping at the same places. */
async function walk(browser, origin, [width, height]) {
  const { context, page } = await open(browser, origin, { viewport: { width, height } });
  const where = `${width}x${height}`;
  try {
    await page.mouse.move(width / 2, height / 2);
    const end = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    const down = [0];
    while (down.length < 40 && down.at(-1) < end - 1) {
      const next = await tick(page, 1);
      if (next === null || next <= down.at(-1)) return [`${where}: tick ${down.length} down left the page at ${next}`];
      down.push(next);
    }
    if (down.at(-1) < end - 1) return [`${where}: ${down.length - 1} ticks and still not at the end, so they are scrolling and not turning`];
    if (down.length < FEWEST) return [`${where}: ${down.length} ticks reach the end, so one of them skips something`];
    const wrong = [];
    for (const expected of down.slice(0, -1).reverse()) {
      const now = await tick(page, -1);
      if (now === null || Math.abs(now - expected) > 1) wrong.push(`${where}: a tick up stopped at ${now} and not ${expected}`);
    }
    return wrong;
  } finally {
    await context.close();
  }
}

async function hands(browser, origin) {
  const { context, page } = await open(browser, origin, { viewport: { width: 1440, height: 900 } });
  const wrong = [];
  try {
    await page.mouse.move(720, 850);
    const rests = [0];
    for (let i = 0; i < 4; i += 1) rests.push(await tick(page, 1));
    const home = async () => {
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      await page.waitForTimeout(350);
    };
    const expect = async (what, index) => {
      const now = await settled(page);
      if (now === null || Math.abs(now - rests[index]) > 1) wrong.push(`${what} went to ${now} and not to state ${index}, at ${rests[index]}`);
    };

    await home();
    await flicks(page, 1);
    await expect('one trackpad flick', 1);
    await home();
    await flicks(page, 2);
    await expect('two trackpad flicks', 2);

    await home();
    await page.mouse.wheel(0, 100);
    await page.waitForTimeout(300);
    await page.mouse.wheel(0, 100);
    await expect('a second tick during the first', 2);

    await page.mouse.wheel(0, 100);
    await page.waitForTimeout(400);
    await page.mouse.wheel(0, -100);
    await expect('turning back half way', 2);

    await home();
    for (const [key, index] of [['ArrowDown', 1], ['PageDown', 2], ['Space', 3], ['Shift+Space', 2], ['ArrowUp', 1]]) {
      await page.keyboard.press(key);
      await expect(key, index);
    }

    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await page.locator('.front-screen__photos a, .front-screen__photos button').first().click();
    await page.waitForTimeout(300);
    await page.mouse.wheel(0, 100);
    await page.waitForTimeout(500);
    if ((await page.locator('dialog[open]').count()) === 0) wrong.push('the photograph did not open, so the wheel over it was not tried');
    else if ((await at(page)) > 150) wrong.push('a tick over an open photograph turned the page behind it');
  } finally {
    await context.close();
  }
  return wrong;
}

/** The page that stands still scrolls by what the wheel says. */
async function still(browser, origin) {
  const { context, page } = await open(browser, origin, { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  try {
    await page.mouse.move(720, 850);
    const now = await tick(page, 1);
    return now === 100 ? [] : [`with reduced motion a tick moved the page ${now}px and not 100px`];
  } finally {
    await context.close();
  }
}

/** One tick of the wheel is one state of the page. */
export const check = {
  name: 'ticks',
  title: 'a tick, a flick or a key moves the page one state, and back',

  async run({ browser, origin }) {
    const found = await Promise.all([
      ...WINDOWS.map((window) => walk(browser, origin, window)),
      hands(browser, origin),
      still(browser, origin),
    ]);
    return found.flat();
  },
};
