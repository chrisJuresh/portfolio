import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { progressAt, share, sunAt, BOX, SHEET, type Side } from './drawing';
import { mountFilm } from './film';
import { mountFrames } from './frames';

/**
 * The **Day**: the Sun going over the Model, from the CT sunrise to the T
 * sunset, and everything that is lit by it changing on the way.
 *
 * ONE NAMED SEEKABLE TIMELINE (ADR 0003). Progress 1 is the markup: sunset, with
 * the T throw in all three places. Progress 0 is the other side of the day. The
 * two buttons, a hand on the Sun and the arrival are three ways of asking for a
 * progress, and nothing else here keeps a second idea of which side it is.
 *
 * IT IS PAUSED, and a transport tween moves its playhead. The transport reads the
 * playhead back on every tick and lets go the moment it finds a progress it did
 * not write, so a Check or the Editor that seeks is never scrubbed out from under.
 */

/** Two pixels above the port: ScrollTrigger calls a trigger that starts exactly on it inactive. */
const ARRIVE = 2;
/** How far up a phone's window the stage has to come before the Sun sets off. */
const IN_VIEW = 0.7;
/** How long an arrival waits for the frames before it crosses without them, in ms. */
const PATIENCE = 1500;
const SLACK = 0.001;
const EASE = 'power2.inOut';

const sideAt = (progress: number): Side => (progress < 0.5 ? 'ct' : 't');

function seconds(raw: string, fallback: number): number {
  const value = Number.parseFloat(raw);
  if (!Number.isFinite(value)) return fallback;
  return raw.trim().endsWith('ms') ? value / 1000 : value;
}

export default function mountDay(root: HTMLElement): gsap.core.Timeline | void {
  const one = <E extends Element>(selector: string) => root.querySelector<E>(selector);
  const all = <E extends Element>(selector: string) => [...root.querySelectorAll<E>(selector)];

  const sun = one<HTMLElement>('.opening-book__sun');
  const disc = one<HTMLElement>('.opening-book__disc');
  const sheet = one<HTMLElement>('.opening-book__sheet');
  const model = one<HTMLElement>('.opening-book__model');
  const sunrise = one<HTMLElement>('[data-model="ct"]');
  if (!sun || !disc || !sheet || !model || !sunrise) return;

  gsap.registerPlugin(ScrollTrigger);
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const frames = mountFrames(model, still);
  const film = mountFilm(root, still);

  // The CT half is `hidden` for a page without this module. From here the
  // Timeline says which half is showing.
  for (const element of all<HTMLElement>('[data-of="ct"], [data-model="ct"]')) element.removeAttribute('hidden');
  root.dataset.live = '';

  const of = (side: Side, selector: string) => all(`${selector}[data-of="${side}"]`);
  const day = gsap.timeline({ paused: true });

  // THE RULER, so the duration is exactly 1 whatever ends last.
  day.to({ p: 0 }, { p: 1, duration: 1, ease: 'none' }, 0);

  /** Something only one side has: shown from `from` to `to` of the Day for CT, and the mirror of it for T. */
  const swap = (selector: string, from: number, length: number) => {
    const going = of('ct', selector);
    const coming = of('t', selector);
    day
      .fromTo(going, { autoAlpha: 1 }, { autoAlpha: 0, duration: length, ease: 'none' }, from)
      .fromTo(coming, { autoAlpha: 0 }, { autoAlpha: 1, duration: length, ease: 'none' }, 1 - from - length);
  };
  swap('.opening-book__wash', 0.2, 0.6);
  swap('.opening-book__glow', 0.2, 0.6);
  swap('.opening-book__places', 0, 0.14);
  swap('.opening-book__said > div', 0.42, 0.08);
  swap('.opening-book__ask > span', 0.42, 0.08);

  // A picture gives way to the one under it, so the box never empties between them.
  for (const selector of ['video', '.opening-book__tablet > img']) {
    day
      .fromTo(of('t', selector), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.001, ease: 'none' }, 0.42)
      .fromTo(of('ct', selector), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.14, ease: 'none' }, 0.43);
  }

  // The throws are drawn rather than faded: one side's run back into the hands
  // they came from, and the other's fly out.
  for (const [side, from, to, start] of [
    ['ct', 1, 0, 0],
    ['t', 0, 1, 0.68],
  ] as const) {
    const group = of(side, '.opening-book__throws');
    const paths = group.flatMap((g) => [...g.querySelectorAll('.opening-book__flight')]);
    const marks = group.flatMap((g) => [...g.querySelectorAll('circle')]);
    day
      .fromTo(
        paths,
        { strokeDashoffset: 1 - from },
        { strokeDashoffset: 1 - to, duration: 0.2, ease: 'power1.inOut', stagger: 0.016 },
        start,
      )
      .fromTo(marks, { autoAlpha: from }, { autoAlpha: to, duration: 0.1, ease: 'none' }, side === 'ct' ? 0.02 : 0.84)
      .fromTo(group, { autoAlpha: from }, { autoAlpha: to, duration: 0.01, ease: 'none' }, side === 'ct' ? 0.33 : 0.67);
  }

  const buttons = all<HTMLButtonElement>('[data-choose]');
  let shown: Side | null = null;

  /** What a progress looks like, where a tween cannot say it. */
  const draw = () => {
    const progress = day.progress();
    const { x, y } = sunAt(progress);
    Object.assign(sun.style, share(x, y));
    if (!frames.draw(progress)) {
      // No frames: a reader who asked for stillness, or an arrival that beat
      // them. The two ends dissolve into each other and the Sun still crosses.
      // Sunrise is the upper of the two, so it alone is what dissolves.
      sunrise.style.opacity = String(1 - progress);
    } else {
      sunrise.style.opacity = progress < 0.5 ? '1' : '0';
    }
    const side = sideAt(progress);
    if (side === shown) return;
    shown = side;
    root.dataset.side = side;
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.choose === side));
    film.show(side);
  };
  day.eventCallback('onUpdate', draw);
  /** The steps, and the picture again once they are here. */
  const fetchFrames = () => frames.load().then(draw);

  /** Where the playhead is meant to be, whoever has it at the moment. */
  let wanted = 1;
  let transport: gsap.core.Tween | null = null;
  const head = { at: 1 };
  let wrote = 1;

  const put = (progress: number) => {
    day.progress(progress);
    wrote = day.progress();
    draw();
  };
  const stop = () => {
    transport?.kill();
    transport = null;
  };
  const drive = (to: number) => {
    stop();
    wanted = to;
    const from = day.progress();
    const distance = Math.abs(to - from);
    const time = seconds(getComputedStyle(root).getPropertyValue('--opening-book-day'), 2.6);
    if (still || distance < SLACK || !(time > 0)) {
      put(to);
      return;
    }
    head.at = from;
    wrote = from;
    transport = gsap.to(head, {
      at: to,
      duration: time * Math.max(0.35, distance),
      ease: EASE,
      onUpdate: () => {
        if (Math.abs(day.progress() - wrote) > SLACK) {
          stop();
          return;
        }
        day.progress(head.at);
        wrote = day.progress();
      },
      onComplete: () => {
        transport = null;
      },
    });
  };

  put(1);

  // ---- the two buttons, and a hand on the Sun -------------------------------
  /** Whether the reader has met the Day, by arriving at it or by asking for it. */
  let met = still;
  for (const button of buttons) {
    button.addEventListener('click', () => {
      met = true;
      void fetchFrames();
      drive(button.dataset.choose === 'ct' ? 0 : 1);
    });
  }

  const under = (event: PointerEvent) => {
    const box = sheet.getBoundingClientRect();
    return progressAt(
      ((event.clientX - box.left) / box.width) * BOX.width - SHEET.left,
      ((event.clientY - box.top) / box.height) * BOX.height - SHEET.top,
    );
  };
  disc.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    met = true;
    stop();
    void fetchFrames();
    disc.setPointerCapture(event.pointerId);
  });
  disc.addEventListener('pointermove', (event) => {
    if (disc.hasPointerCapture(event.pointerId)) put(under(event));
  });
  disc.addEventListener('lostpointercapture', () => drive(sideAt(day.progress()) === 'ct' ? 0 : 1));

  // ---- the arrival ------------------------------------------------------------
  if (still) return day;

  // Nobody is here yet, so the day goes back to its beginning and waits.
  wanted = 0;
  put(0);

  const near = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      near.disconnect();
      void fetchFrames();
    },
    { rootMargin: '70% 0px' },
  );
  near.observe(root);

  const arrive = () => {
    if (met) return;
    met = true;
    const patience = new Promise((done) => window.setTimeout(done, PATIENCE));
    void Promise.race([fetchFrames(), patience]).then(() => {
      if (wanted === 0 && !transport) drive(1);
    });
  };

  const stage = one<HTMLElement>('.opening-book__stage') ?? root;
  /** Is the Section a whole resting place, or a column being scrolled? Asked of the page and not of a breakpoint. */
  const held = () => getComputedStyle(document.documentElement).scrollSnapType.includes('mandatory');
  const here = (self: ScrollTrigger) => self.scroll() > self.start && self.scroll() < self.end;
  const trigger = ScrollTrigger.create({
    trigger: root,
    start: () =>
      held()
        ? root.getBoundingClientRect().top + window.scrollY - ARRIVE
        : stage.getBoundingClientRect().top + window.scrollY - window.innerHeight * IN_VIEW,
    end: () => root.getBoundingClientRect().bottom + window.scrollY,
    onToggle: (self) => {
      if (here(self)) arrive();
    },
    // A resize, or a Check handing the page back: put the Sun where it was going.
    onRefresh: (self) => {
      if (here(self)) arrive();
      if (!transport && Math.abs(day.progress() - wanted) > SLACK) drive(wanted);
    },
  });
  // A deep link has the reader standing here before the first refresh.
  if (here(trigger)) arrive();

  return day;
}
