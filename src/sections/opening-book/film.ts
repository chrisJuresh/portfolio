import { SIDES, type Side } from './drawing';

import throwCt from './assets/throw-ct.mp4';
import throwT from './assets/throw-t.mp4';

/**
 * The clip, and the throw on the Model that is the same throw.
 *
 * As the grenade leaves the hand in the clip, its path on the Model draws itself
 * from where the player stands, and arrives as the clip shows it land.
 *
 * NO SOURCE IS IN THE MARKUP. A reader who asked for stillness gets the poster
 * and a play button, and nothing is fetched until they press it.
 */
const CLIPS: Record<Side, string> = { t: throwT, ct: throwCt };

/** When the grenade leaves the hand and when it lands, in seconds, read off each clip. */
const FLIGHT: Record<Side, [number, number]> = { t: [1.05, 2.9], ct: [1.35, 2.5] };

export function mountFilm(root: HTMLElement, still: boolean): { show(side: Side): void } {
  const clips = new Map<Side, HTMLVideoElement>();
  const trails = new Map<Side, SVGPathElement>();
  for (const side of SIDES) {
    const clip = root.querySelector<HTMLVideoElement>(`[data-clip="${side}"]`);
    const trail = root.querySelector<SVGPathElement>(`[data-of="${side}"] .opening-book__trail`);
    if (clip) clips.set(side, clip);
    if (trail) trails.set(side, trail);
  }
  const box = root.querySelector<HTMLElement>('.opening-book__film');
  const button = root.querySelector<HTMLButtonElement>('.opening-book__play');

  let side: Side = 't';
  let visible = false;
  /** Whether the reader wants it moving. Theirs to change either way. */
  let wanted = !still;
  let frame = 0;

  const trace = () => {
    for (const [of, trail] of trails) {
      const clip = clips.get(of);
      const [leaves, lands] = FLIGHT[of];
      // Nothing has played: the whole path stands there, which is the still picture of it.
      const started = clip !== undefined && clip.currentTime > 0;
      const flown = started ? Math.max(0, Math.min(1, (clip.currentTime - leaves) / (lands - leaves))) : 1;
      trail.style.strokeDashoffset = String(1 - flown);
    }
  };
  const follow = () => {
    trace();
    frame = requestAnimationFrame(follow);
  };

  const settle = () => {
    const play = wanted && visible;
    for (const [of, clip] of clips) {
      if (play && of === side) {
        if (!clip.src) clip.src = CLIPS[of];
        void clip.play().catch(() => {});
      } else if (!clip.paused) {
        clip.pause();
      }
    }
    cancelAnimationFrame(frame);
    if (play) follow();
    else trace();
    if (!button) return;
    button.toggleAttribute('data-paused', !wanted);
    button.setAttribute('aria-label', (wanted ? button.dataset.pause : button.dataset.play) ?? '');
  };

  if (button) {
    button.hidden = false;
    button.addEventListener('click', () => {
      wanted = !wanted;
      settle();
    });
  }
  if (box) {
    new IntersectionObserver(
      (entries) => {
        visible = entries.at(-1)?.isIntersecting ?? false;
        settle();
      },
      { threshold: 0.25 },
    ).observe(box);
  }
  settle();

  return {
    show(next) {
      if (next === side) return;
      side = next;
      const clip = clips.get(next);
      if (clip && clip.readyState > 0) clip.currentTime = 0;
      settle();
    },
  };
}
