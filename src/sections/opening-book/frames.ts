import { STEPS } from './drawing';

/**
 * The Model with the Sun part way over: pictures taken a step apart, drawn on a
 * canvas that stands over the two sharp ends for as long as the Sun is moving.
 *
 * They are the app's own renderer at each step, so the shadows swing rather than
 * dissolve. Between two steps the next is laid over the last in proportion, which
 * is exact at the edges because the camera never moves and so neither does the
 * outline.
 *
 * NOT FETCHED BY A READER WHO ASKED FOR STILLNESS, who is only ever shown an end.
 */
const files = import.meta.glob<string>('./assets/sun/*.avif', {
  eager: true,
  query: '?url',
  import: 'default',
});
const URLS = Object.keys(files)
  .sort()
  .map((name) => files[name] as string);

/** A canvas this size on a phone is a picture it cannot show, so it takes every other step. */
const NARROW = '(max-width: 639.98px)';
/** How much of each end of the Day the canvas spends giving way to the sharp picture. */
const HANDOVER = 0.06;

export type Frames = {
  /** Ask for the steps. Safe to call again. */
  load(): Promise<boolean>;
  /** Draw a progress. False when there is nothing to draw it with. */
  draw(progress: number): boolean;
};

export function mountFrames(model: HTMLElement, still: boolean): Frames {
  const canvas = model.querySelector('canvas');
  const pen = canvas?.getContext('2d') ?? null;
  const none: Frames = { load: () => Promise.resolve(false), draw: () => false };
  if (!canvas || !pen || still || URLS.length !== STEPS) return none;

  let steps: ImageBitmap[] = [];
  let asked: Promise<boolean> | null = null;
  let last = 0;

  const draw = (progress: number): boolean => {
    last = progress;
    if (steps.length < 2) return false;
    const moving = progress > 0 && progress < 1;
    canvas.hidden = !moving;
    if (!moving) return true;
    const at = progress * (steps.length - 1);
    const from = steps[Math.floor(at)];
    const to = steps[Math.ceil(at)];
    if (!from || !to) return false;
    canvas.style.opacity = String(Math.min(1, progress / HANDOVER, (1 - progress) / HANDOVER));
    pen.clearRect(0, 0, canvas.width, canvas.height);
    pen.globalAlpha = 1;
    pen.drawImage(from, 0, 0);
    pen.globalAlpha = at - Math.floor(at);
    pen.drawImage(to, 0, 0);
    return true;
  };

  const load = (): Promise<boolean> => {
    asked ??= (async () => {
      const wanted = window.matchMedia(NARROW).matches
        ? URLS.filter((_, i) => i % 2 === 0 || i === URLS.length - 1)
        : URLS;
      const got = await Promise.all(
        wanted.map(async (url) => createImageBitmap(await (await fetch(url)).blob())),
      );
      const [first] = got;
      if (!first) return false;
      canvas.width = first.width;
      canvas.height = first.height;
      steps = got;
      draw(last);
      return true;
    })().catch((error: unknown) => {
      console.warn('opening-book: the steps between sunrise and sunset did not load', error);
      return false;
    });
    return asked;
  };

  return { load, draw };
}
