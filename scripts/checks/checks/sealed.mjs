import { readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

/** The pictures that are files on purpose: the projects as they run, textures, the corner
 *  pictures' outlines, CS2 Guide's renders and frames of a game, the cards a link unfurls to, and the icon, which is two letters. A photograph is none of these (docs/agents/photographs.md). */
const FILES = /^(_astro\/(\w+-shape|(film|paper)-\d+|plinth-[\w-]+|cifar-cnn|film-index|rcr-job-plan|record-engine|tf2-cosmetics)\.[\w-]+\.webp|_astro\/(sun-\d\d|sun(rise|set)-\d+|(throw|tablet)-c?t)\.[\w-]+\.avif|projects\/og\.jpg|portfolio\/icon\.png|portfolio\/video\/.*|portfolio\/img\/(1100328\.jpg|(tex|eater)\/.*|corner\/\w+-shape\.webp))$/;

/** No photograph is a file, each one near the reader is drawn, and a page that means to cannot read one back. */
export const check = {
  name: 'sealed',
  title: 'photographs are drawn, are at no address, and cannot be read back',

  async run({ browser, origin, dist }) {
    const failures = readdirSync(dist, { recursive: true, withFileTypes: true })
      .filter((one) => one.isFile() && /\.(jpe?g|png|webp|avif|gif|heic|tiff?)$/i.test(one.name))
      .map((one) => relative(dist, join(one.parentPath, one.name)).replaceAll('\\', '/'))
      .filter((file) => !FILES.test(file))
      .map((file) => `${file} is a picture at an address: seal it, or say in this Check why it is not a photograph`);

    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    try {
      // What somebody taking them would try first: to be there before the page is.
      await context.addInitScript(() => {
        const roots = (window.taken = []);
        const attach = Element.prototype.attachShadow;
        Element.prototype.attachShadow = function (how) {
          const root = attach.call(this, how);
          roots.push([how.mode, root]);
          return root;
        };
      });
      const page = await context.newPage();
      await page.goto(`${origin}/portfolio`);
      const near = () =>
        Array.from(document.querySelectorAll('[data-photo]')).filter((host) => {
          let { top, left, right, bottom } = host.getBoundingClientRect();
          for (let box = host.parentElement; box && box !== document.body; box = box.parentElement) {
            if (getComputedStyle(box).overflowX === 'visible') continue;
            const clip = box.getBoundingClientRect();
            [top, left, right, bottom] = [Math.max(top, clip.top), Math.max(left, clip.left), Math.min(right, clip.right), Math.min(bottom, clip.bottom)];
          }
          return right > left && bottom > top && top < innerHeight && left < innerWidth && !('photoDrawn' in host.dataset);
        });
      await page.waitForFunction(`document.querySelector('[data-photo]') && (${near})().length === 0`, undefined, { timeout: 20_000 }).catch(async () => {
        const missing = await page.evaluate(`(${near})().map((host) => host.dataset.photo)`);
        failures.push(`never drawn on the first screen: ${missing.join(', ') || 'there are no photographs'}`);
      });
      failures.push(
        ...(await page.evaluate(() => {
          const wrong = new Set();
          const canvases = window.taken.flatMap(([mode, root]) => {
            if (mode !== 'closed') wrong.add('a photograph is in an open shadow root');
            return [...root.querySelectorAll('canvas')];
          });
          if (canvases.length === 0) wrong.add('no photograph is on a canvas in a shadow root');
          const ways = {
            toDataURL: (canvas) => canvas.toDataURL(),
            toBlob: (canvas) => canvas.toBlob(() => {}),
            getImageData: (canvas) => canvas.getContext('2d').getImageData(0, 0, 1, 1),
            captureStream: (canvas) => canvas.captureStream(),
          };
          for (const canvas of canvases) {
            for (const [name, way] of Object.entries(ways)) {
              try {
                way(canvas);
                wrong.add(`${name} reads a photograph back`);
              } catch (error) {
                if (error.name !== 'SecurityError') wrong.add(`${name}: ${error}`);
              }
            }
          }
          const host = document.querySelector('[data-photo]');
          if (host && host.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }))) {
            wrong.add('a right click on a photograph opens the menu');
          }
          return [...wrong];
        })),
      );
      return failures;
    } finally {
      await context.close();
    }
  },
};
