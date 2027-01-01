/**
 * Films the photo vault for the Projects Panel. docs/agents/recapture.md is how to use it.
 *
 *   node design/censor/recapture.mjs <a scratch folder, for pictures to look at>
 *   node design/censor/recapture.mjs <a scratch folder> --if-new    nothing, if it still looks as it did
 *
 * One screenshot for each place the page passes through, so a slow machine makes the filming
 * slower and not the clip.
 */
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { link, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { chromium } from 'playwright';
import { STILLS, VIEWS } from './capture-frame.mjs';
import { choosePhotos, drawn, openVault, unanswered } from './vault-page.mjs';

const REPO = fileURLToPath(new URL('../../', import.meta.url));
const VIDEO = join(REPO, 'portfolio/video');
const CLIP = join(REPO, 'src/sections/projects-panel/clip.ts');
const run = promisify(execFile);
const ffmpeg = (...args) => run('ffmpeg', ['-y', '-v', 'error', ...args]);

const FPS = 60;
/** Down and back up, still at both ends so that the loop reads as a pause. In milliseconds. */
const HOLD = 400;
const TRAVEL = 900;
const TURN = 250;
const FRAMES = Math.round(((HOLD + TRAVEL + TURN + TRAVEL + HOLD) / 1000) * FPS);

/** How far down the page is at a frame, as a share of its travel. */
function down(frame) {
  const at = (frame / FPS) * 1000;
  const leg = at < HOLD + TRAVEL + TURN / 2 ? (at - HOLD) / TRAVEL : (HOLD + TRAVEL + TURN + TRAVEL - at) / TRAVEL;
  const t = Math.min(Math.max(leg, 0), 1);
  return t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
}

function fail(message) {
  console.error(`error: ${message}`);
  process.exit(1);
}

/** The vault in one view, or a refusal if it is not what was meant. */
async function open(browser, name, photos, scale) {
  const view = VIEWS[name] ?? STILLS[name];
  const page = await openVault(browser, name, photos, { scale });
  const looks = await page.evaluate(() => ({
    theme: document.documentElement.dataset.theme,
    header: document.querySelector('.topbar, header.title')?.innerText.replace(/\s+/g, ' ') ?? '',
    top: Math.round(document.querySelector('.topbar, header.title h1')?.getBoundingClientRect().top ?? -1),
  }));
  if (looks.theme !== 'light') fail(`${name}: the page is ${looks.theme}, not light`);
  if (!looks.header.includes('Best photos')) fail(`${name}: not sorted by Best photos. It says "${looks.header}"`);
  if (looks.top !== view.top) fail(`${name}: the toolbar or title is ${looks.top}px down and not ${view.top}`);
  if (unanswered.get(page).length) fail(`${name}: the interface now asks for what design/censor/ has no answer to: ${unanswered.get(page).join(', ')}`);
  return page;
}

/** A still with the pixels for a 4K screen. Of a clip, it is the first frame. */
async function still4k(browser, name, photos, folder) {
  const { still, file } = VIEWS[name] ?? STILLS[name];
  const page = await open(browser, name, photos, still);
  const png = join(folder, `${file}-4k.png`);
  await page.screenshot({ path: png });
  await page.close();
  const webp = join(folder, `${file}-4k.webp`);
  await ffmpeg('-i', png, '-c:v', 'libwebp', '-quality', '86', webp);
  await rm(png);
  return webp;
}

/** How much of a still has to have changed by more than encoding it again does, in levels of 255. */
const ENOUGH = 0.0015;
const LEVELS = 20;
async function share(before, after) {
  if (!existsSync(before)) return 1;
  const pixels = async (file) => (await run('ffmpeg', ['-v', 'error', '-i', file, '-vf', 'scale=630:-2:flags=area,format=rgb24', '-f', 'rawvideo', '-'], { encoding: 'buffer', maxBuffer: 1e8 })).stdout;
  const [one, other] = await Promise.all([pixels(before), pixels(after)]);
  if (one.length !== other.length) return 1;
  let changed = 0;
  for (let at = 0; at < one.length; at += 3) {
    if ([0, 1, 2].some((channel) => Math.abs(one[at + channel] - other[at + channel]) > LEVELS)) changed += 1;
  }
  return changed / (one.length / 3);
}

/** Film one view into `portfolio/video/`. */
async function film(browser, name, photos, shots) {
  const view = VIEWS[name];
  const page = await open(browser, name, photos, view.scale);
  const put = (y) => page.evaluate((to) => new Promise((done) => {
    scrollTo({ top: to, behavior: 'instant' });
    requestAnimationFrame(() => requestAnimationFrame(done));
  }), y);
  /* Once over the whole way first, so that every picture is already there. */
  for (const share of [0.5, 1, 0]) {
    await put(view.travel * share);
    await drawn(page);
  }

  const frames = await mkdtemp(join(tmpdir(), 'portfolio-frames-'));
  const file = (frame) => join(frames, `${String(frame).padStart(4, '0')}.png`);
  const still = await page.screenshot({ path: file(0) });
  /* The holds and the way back up are pictures there already are: a third of the frames are new. */
  const taken = new Map([['0.0', 0]]);
  for (let frame = 1; frame < FRAMES; frame += 1) {
    const at = (view.travel * down(frame)).toFixed(1);
    if (taken.has(at)) {
      await link(file(taken.get(at)), file(frame));
      continue;
    }
    await put(Number(at));
    await page.screenshot({ path: file(frame) });
    taken.set(at, frame);
  }
  if (still.equals(await readFile(file(FRAMES >> 1)))) fail(`${name}: the page does not scroll. The frames are in ${frames}`);
  await put(0);
  await drawn(page);
  if (!still.equals(await page.screenshot())) fail(`${name}: the page does not come back as it was. The frames are in ${frames}`);
  await page.close();

  const from = ['-framerate', String(FPS), '-i', join(frames, '%04d.png')];
  const to = (kind) => join(VIDEO, `${view.file}.${kind}`);
  const cut = ['-vf', `scale=${view.cut}:-2:flags=lanczos`];
  const clip = (kind, size, crf, name) => ffmpeg(...from, ...size, '-pix_fmt', 'yuv420p', ...(kind === 'webm'
    ? ['-c:v', 'libvpx-vp9', '-crf', String(crf), '-b:v', '0', '-row-mt', '1', '-tile-columns', '2', '-cpu-used', '3']
    : ['-c:v', 'libx264', '-crf', String(crf), '-movflags', '+faststart']), name);
  const large = (kind) => join(VIDEO, `${view.file}-2x.${kind}`);
  await Promise.all([
    clip('webm', cut, 32, to('webm')),
    clip('mp4', cut, 22, to('mp4')),
    ...(view.large ? [clip('webm', [], 36, large('webm')), clip('mp4', [], 25, large('mp4'))] : []),
    ffmpeg('-i', join(frames, '0000.png'), ...cut, '-c:v', 'libwebp', '-quality', '86', to('webp')),
    still4k(browser, name, photos, VIDEO),
  ]);
  /* Off the clip and not off the frames: what is looked at is what ships. */
  await ffmpeg('-i', to('webm'), '-vf', `select='not(mod(n\\,15))',scale=${name === 'phone' ? 240 : 480}:-2,tile=4x3`, '-frames:v', '1', join(shots, `${name}-clip.png`));
  await rm(frames, { recursive: true });
  const made = [to('webm'), to('mp4'), to('webp'), join(VIDEO, `${view.file}-4k.webp`), ...(view.large ? [large('webm'), large('mp4')] : [])];
  return Promise.all(made.map((one) => readFile(one)));
}

const shots = resolve(process.argv[2] ?? fail('say where to put the pictures to look at: a scratch folder outside the repository'));
if (shots.startsWith(resolve(REPO)) || /[\\/]Documents[\\/]photos/i.test(shots)) fail(`${shots} is inside a repository, and these are photographs`);
await mkdir(shots, { recursive: true });

const photos = choosePhotos();
const browser = await chromium.launch();
if (process.argv.includes('--if-new')) {
  const shares = await Promise.all(Object.keys({ ...VIEWS, ...STILLS }).map(async (name) => share(join(VIDEO, `${(VIEWS[name] ?? STILLS[name]).file}-4k.webp`), await still4k(browser, name, photos, shots))));
  console.log(`different from the last film: ${shares.map((one) => `${(100 * one).toFixed(2)}%`).join(', ')}`);
  if (shares.every((one) => one < ENOUGH)) {
    await browser.close();
    process.exit(0);
  }
}
const hash = createHash('sha256');
for (const files of await Promise.all([
  ...Object.keys(VIEWS).map((name) => film(browser, name, photos, shots)),
  ...Object.keys(STILLS).map(async (name) => [await readFile(await still4k(browser, name, photos, VIDEO))]),
])) {
  for (const file of files) hash.update(file);
}
await browser.close();

const stamp = hash.digest('hex').slice(0, 8);
await writeFile(CLIP, (await readFile(CLIP, 'utf8')).replace(/(VERSION = '\?v=)[0-9a-f]{8}/, `$1${stamp}`));
console.log(`in portfolio/video/, stamped ${stamp}. ${Object.keys(VIEWS).map((name) => `${name}-clip.png`).join(' and ')} are in ${shots}.`);
