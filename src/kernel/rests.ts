/**
 * One tick of the wheel, one Rest.
 *
 * A Rest is a place the page is meant to be looked at. The wheel and the keys glide from
 * one to the next, and the scroll-driven animations play on the way. Sections say where
 * theirs are in the markup:
 *
 *   data-rests="0 0.4 1"   on a box with a pinned stage: how far through it each one is
 *   data-rest              on anything else: it is brought into the window, and read a
 *                          windowful at a time if it does not fit
 *
 * The top and the end of the page are always Rests. Touch and the scrollbar stay the
 * browser's, and so does everything where the page stands still: see `stands`.
 */

/** Two Rests nearer than this share of the window are one. */
const NEAR = 0.12;
/** What a windowful moves by, and the air left above and below what is read that way. */
const PAGE = 0.8;
const AIR = 0.06;

/** A glide, in ms: this, and this much more for each window it crosses, up to a limit. */
const GLIDE = 650;
const GLIDE_WINDOW = 550;
const GLIDE_MOST = 1900;
/** How fast it sets off against its average speed, so that a tick is answered at once. */
const START = 0.9;

/** Wheel events further apart than this, in ms, are separate pushes. */
const NOTCH_GAP = 140;
const TRACKPAD_GAP = 200;
/** The least a notch moves, in px. A trackpad's first event is smaller. */
const NOTCH = 40;
/** What a trackpad has to move, in px, before it is a push and not a resting hand. */
const TOUCHED = 12;

const still = matchMedia('(prefers-reduced-motion: reduce)');
const moves =
  CSS.supports('animation-timeline: view()') && CSS.supports('scale: tan(atan2(1px, 1px))');
/** Whether the page is the one that stands still, which scrolls as any page does. */
const stands = () => !moves || still.matches || document.querySelector('dialog[open]') !== null;

function rests(): number[] {
  const tall = innerHeight;
  const end = document.documentElement.scrollHeight - tall;
  const found = [0];
  for (const element of document.querySelectorAll<HTMLElement>('[data-rests], [data-rest]')) {
    const { top: above, height } = element.getBoundingClientRect();
    const top = above + scrollY;
    if (element.dataset.rests !== undefined) {
      for (const part of element.dataset.rests.split(' ')) found.push(top + Number(part) * (height - tall));
    } else if (height <= tall) {
      found.push(top - (tall - height) / 2);
    } else {
      const last = top + height - tall * (1 - AIR);
      for (let at = top - tall * AIR; at < last - tall * NEAR; at += tall * PAGE) found.push(at);
      found.push(last);
    }
  }
  const kept: number[] = [];
  for (const at of found.map((one) => Math.min(Math.max(one, 0), end)).sort((a, b) => a - b)) {
    if (kept.length === 0 || at - (kept.at(-1) ?? 0) > tall * NEAR) kept.push(at);
  }
  /* Nothing may stop just short of the end. */
  if (kept.length > 1 && end - (kept.at(-1) ?? 0) <= tall * NEAR) kept.pop();
  return [...kept, end];
}

/** The glide in the air: where to, how fast it is going, how far along it is. */
let glide: { to: number; speed: number; along: number; at: number } | null = null;
let frame = 0;

function stop(): void {
  cancelAnimationFrame(frame);
  glide = null;
}

/** Leave from where the page is at the speed it has, and arrive standing still. */
function glideTo(to: number): void {
  const from = scrollY;
  const far = to - from;
  const carried = glide?.speed ?? 0;
  stop();
  if (Math.abs(far) < 1) return;
  const time = Math.min(GLIDE + (GLIDE_WINDOW * Math.abs(far)) / innerHeight, GLIDE_MOST);
  /* Any faster this way and it would run past and come back; any faster the other way and
     it would go on for too long before it turned round. */
  const share = carried === 0 ? START : Math.min(Math.max((carried * time) / far, -0.6), 2.4);
  const start = share * far;
  const [cube, fourth, fifth] = [10 * far - 6 * start, 8 * start - 15 * far, 6 * far - 3 * start];
  const now: NonNullable<typeof glide> = { to, speed: start / time, along: 0, at: from };
  glide = now;
  let spent = 0;
  let last = performance.now();
  const step = (now_: number) => {
    /* Somebody else has moved the page: a finger, the scrollbar, a link. */
    if (Math.abs(scrollY - now.at) > 3) return stop();
    /* A frame that comes late makes the glide longer and never makes it jump. */
    spent += Math.min(Math.max(now_ - last, 0), 50);
    last = now_;
    const s = Math.min(spent / time, 1);
    now.along = s;
    now.speed = (start + s * s * (3 * cube + s * (4 * fourth + s * 5 * fifth))) / time;
    scrollTo({ top: s === 1 ? to : from + s * (start + s * s * (cube + s * (fourth + s * fifth))), behavior: 'instant' });
    now.at = scrollY;
    if (s === 1) return stop();
    frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
}

/** To the next Rest that way, counting from where the page is already going. */
function turn(way: number): void {
  const from = glide && (glide.to - scrollY) * way > 0 ? glide.to : scrollY;
  const all = rests();
  const next = way > 0 ? all.find((at) => at > from + 4) : all.findLast((at) => at < from - 4);
  if (next !== undefined) glideTo(next);
}

/** Whether a wheel or a key that is being held may turn again. */
const readyAgain = () => glide === null || glide.along > 0.6;

/* A push, and not an event or a gesture. A trackpad goes on sending events for a second
   after the fingers have left it, and those must not turn anything; but a second flick
   into the first one's tail has to. The browser does not say which is which, so it is read
   off the shape: a push rises and a tail only falls. A mouse wheel is told by its notches,
   which come in 120s, or all of one size where the display is scaled: every one of them,
   because one event of a trackpad's can by chance. */
let last = -Infinity;
let direction = 0;
let notched = false;
let size = 0;
let peak = 0;
let trough = 0;
let falling = false;
let moved = 0;
let used = false;

function isPush(event: WheelEvent): boolean {
  /* Asked first: Firefox answers `deltaY` in lines only to somebody who has. */
  const unit = event.deltaMode;
  const px = Math.abs(event.deltaY) * (unit === 1 ? 33 : unit === 2 ? innerHeight : 1);
  const way = Math.sign(event.deltaY);
  const units = (event as WheelEvent & { wheelDeltaY?: number }).wheelDeltaY ?? 0;
  const since = event.timeStamp - last;
  if (since > TRACKPAD_GAP) size = px;
  const whole = unit === 1 || (units !== 0 && units % 120 === 0) || (px >= NOTCH && Math.abs(px - size) < 0.5);
  const notch = whole && (notched || since > TRACKPAD_GAP);
  let begins = since > (notch ? NOTCH_GAP : TRACKPAD_GAP) || way !== direction;
  notched = notch;
  last = event.timeStamp;
  direction = way;
  if (!begins && notch) {
    begins = used && readyAgain();
  } else if (!begins && falling) {
    trough = Math.min(trough, px);
    begins = px >= trough * 2 && px >= 4;
  } else if (!begins) {
    peak = Math.max(peak, px);
    falling = px <= peak / 2;
    trough = px;
  }
  if (begins) {
    peak = trough = px;
    falling = used = false;
    moved = 0;
  }
  moved += px;
  if (used || (!notch && moved < TOUCHED)) return false;
  used = true;
  return true;
}

/** Whether something under the pointer scrolls up and down by itself. */
function scrolls(target: EventTarget | null): boolean {
  for (let at = target instanceof Element ? target : null; at && at !== document.body; at = at.parentElement) {
    if (at.scrollHeight > at.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(at).overflowY)) return true;
  }
  return false;
}

function onWheel(event: WheelEvent): void {
  if (event.defaultPrevented || event.ctrlKey || event.shiftKey || stands()) return;
  if (Math.abs(event.deltaX) >= Math.abs(event.deltaY) || scrolls(event.target)) return;
  event.preventDefault();
  if (isPush(event)) turn(Math.sign(event.deltaY));
}

const KEYS: Record<string, number> = { ArrowDown: 1, PageDown: 1, ' ': 1, ArrowUp: -1, PageUp: -1 };

function onKey(event: KeyboardEvent): void {
  const way = KEYS[event.key];
  if (way === undefined || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || stands()) return;
  const target = event.target instanceof Element ? event.target : null;
  if (target?.closest('input, textarea, select, [contenteditable]') || scrolls(target)) return;
  if (event.key === ' ' && target?.closest('button, a, summary')) return;
  event.preventDefault();
  if (!event.repeat || readyAgain()) turn(event.key === ' ' && event.shiftKey ? -1 : way);
}

/** A link to a place on the page glides there too. */
function onClick(event: MouseEvent): void {
  if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || stands()) return;
  const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
  const place = link && document.getElementById(link.hash.slice(1));
  if (!link || !place) return;
  event.preventDefault();
  history.pushState(null, '', link.hash);
  glideTo(place.getBoundingClientRect().top + scrollY);
}

export function mountRests(): void {
  addEventListener('wheel', onWheel, { passive: false });
  addEventListener('keydown', onKey);
  addEventListener('click', onClick);
  addEventListener('touchstart', stop, { passive: true });

  /* A window that changes size keeps its Rest. */
  let resting = { index: -1, of: 0 };
  addEventListener('scrollend', () => {
    if (glide) return;
    const all = rests();
    resting = { index: all.findIndex((at) => Math.abs(at - scrollY) < 2), of: all.length };
  });
  addEventListener('resize', () => {
    stop();
    const all = rests();
    const at = all.length === resting.of ? all[resting.index] : undefined;
    if (at !== undefined) scrollTo({ top: at, behavior: 'instant' });
  });
}
