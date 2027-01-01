/** Opening Book for the page, into design/work/: one camera on the model of Mirage, while the
 *  sun goes from the defenders' sunrise to the attackers' sunset, and the throws over it. */
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

/** BOOK is for a copy served on this machine. */
const ADDRESS = process.env.BOOK ?? 'https://cs2.chrisj.uk';
const VIEW = { width: 1280, height: 900 };
/** How far the sun has come in each picture, closer together where it is low and its
 *  shadows are long. OpeningBook.astro counts them. */
const SUN = [0, 0.08, 0.18, 0.32, 0.5, 0.68, 0.82, 0.92, 1];
/** Five smokes for one window on Mirage, from five places the attackers start, and the one
 *  the page follows. */
const SMOKES = ['mirage-t-s191', 'mirage-t-s193', 'mirage-t-s195', 'mirage-t-s196', 'mirage-t-s197'];
const MODEL_ALONE = `
  html, body { background: transparent !important; }
  body > *:not(.stage), .tools, .still, .stage::before, .stage::after { display: none !important; }
  .stage { position: fixed !important; inset: 0 !important; height: auto !important; background: none !important; }
  #labels { opacity: 0; }
`;

/** @param {string} work */
export async function book(work) {
  /* On the graphics card: a picture takes half a minute without one. */
  const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  try {
    await photograph(browser, work);
  } finally {
    await browser.close();
  }
}

/** @param {import('playwright').Browser} browser @param {string} work */
async function photograph(browser, work) {
  const page = await browser.newPage({ viewport: VIEW, deviceScaleFactor: 2, colorScheme: 'dark', reducedMotion: 'reduce', bypassCSP: true });
  await page.goto(`${ADDRESS}/#mirage/ct/positions`);
  await page.waitForFunction(() => !document.querySelector('#wait').textContent, null, { timeout: 30000 });
  await page.addStyleTag({ content: MODEL_ALONE });
  /* The names are the app's own: its script is a classic one, and `scene`, `THEMES`, `M` and
     `eyeOf` are its top-level bindings. */
  await page.evaluate(() => {
    const air = { left: 90, right: 90, top: 58, bottom: 66 };
    window.pads = () => air;
    /* No light on the table under the model: it would end at the picture's edge, and the
       page has a glow of its own. */
    for (const side of ['ct', 't']) THEMES[side].dark.pool = 0;
    scene.setTheme(THEMES.ct.dark);
    scene.resize();
    scene.setPads(air);
    scene.reset();
    scene.setThrows([]);
  });
  await page.waitForTimeout(2000);
  /* It draws twenty more frames once it is still, and the last is the smooth one. */
  const shoot = async (name) => {
    await page.waitForTimeout(1300);
    await page.screenshot({ path: `${work}book-${name}.png`, omitBackground: true });
  };

  /* Where the five best places to defend from are in the picture, and which way each looks. */
  const places = await page.evaluate(
    ({ width, height }) =>
      [...document.querySelectorAll('#labels .mk-position')].slice(0, 5).map((mark) => {
        const box = mark.getBoundingClientRect();
        return {
          name: mark.getAttribute('aria-label').replace(/^\d+\. /, '').split(',')[0],
          x: Number(((box.x + box.width / 2) / width).toFixed(4)),
          y: Number(((box.y + box.height / 2) / height).toFixed(4)),
          yaw: Math.round(Number.parseFloat(mark.style.getPropertyValue('--yaw'))),
        };
      }),
    VIEW,
  );
  const file = new URL('../../src/sections/opening-book/places.json', import.meta.url);
  writeFileSync(file, `${JSON.stringify(places).replace(/\},/g, '},\n')}\n`);

  await page.evaluate(() => {
    scene.setMarkers([]);
    window.sun = scene._.st.retheme(THEMES.t.dark);
  });
  for (const [index, far] of SUN.entries()) {
    await page.evaluate((k) => {
      window.sun(k);
      scene._.st.shadowDirty = true;
      scene.reset();
    }, far);
    await shoot(`sun-${index}`);
  }
  await page.evaluate((ids) => scene.setThrows(M().lineups.filter(({ id }) => ids.includes(id))), SMOKES);
  await shoot('throws');
  await page.evaluate((id) => {
    scene.setThrows([]);
    /* Picking a throw would move the camera. */
    scene._.rig.to = () => {};
    const lineup = M().lineups.find((one) => one.id === id);
    scene.select(lineup, eyeOf(lineup));
  }, SMOKES[0]);
  await page.waitForTimeout(3500);
  await shoot('smoke');

  /* The same throw in the game: the picture to aim by, and the film of it, for bake.py. */
  const media = await page.evaluate(() => OPENING_BOOK.media);
  for (const [name, from] of [['aim.webp', `img/mirage/${SMOKES[0]}.webp`], ['throw.mp4', `clips/mirage/${SMOKES[0]}.mp4`]]) {
    const answer = await fetch(media + from);
    if (!answer.ok) throw new Error(`${from} answered ${answer.status}`);
    writeFileSync(`${work}book-${name}`, Buffer.from(await answer.arrayBuffer()));
  }
  await page.close();
}
