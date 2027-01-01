import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { mountTablet } from './tablet';

/**
 * The **Arrival**: the other Throws drawn in over the Model, then the picked one thrown, and the
 * Tablet coming up and lighting as it lands.
 *
 * One named, paused, seekable Timeline (ADR 0003). Progress 1 is the markup as it rests, so a
 * reader this module never reaches has the finished composition. A transport moves the playhead
 * and yields the moment it finds a progress it did not write, which is what lets a Check or the
 * Editor seek it; the Eater Map's timeline.ts has the long account of why.
 */

/** A thousandth of the Arrival is already there. */
const SLACK = 0.001;
/** Turning away undoes it quicker than it came. */
const LEAVING = 0.4;
/** Stacked, the Arrival starts when the Model's top is this far down the window. */
const SEEN = 0.72;

const seconds = (root: HTMLElement, token: string, fallback: number) => {
  const raw = getComputedStyle(root).getPropertyValue(token).trim();
  const value = Number.parseFloat(raw);
  if (!Number.isFinite(value)) return fallback;
  return raw.endsWith('ms') ? value / 1000 : value;
};

export default function mountOpeningBook(root: HTMLElement): gsap.core.Timeline | void {
  const stage = root.querySelector<HTMLElement>('[data-opening-book-stage]');
  const tablet = root.querySelector<HTMLElement>('[data-opening-book-tablet]');
  const glass = root.querySelector<HTMLElement>('[data-opening-book-glass]');
  const throws = [...root.querySelectorAll<SVGGElement>('[data-opening-book-throw]')];
  if (!stage || !tablet || !glass || throws.length === 0) return;

  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  gsap.registerPlugin(ScrollTrigger);

  const lines = (group: SVGGElement) =>
    group.querySelectorAll('.opening-book__casing, .opening-book__flight');
  const ends = (group: SVGGElement) =>
    group.querySelectorAll('.opening-book__reach, .opening-book__land');
  // `pathLength` is 1 on every flight, so a dash of 1 is the whole of it whatever its length. The
  // hundredth is the round cap, which would otherwise leave a dot at the thrower's hand.
  const hidden = { strokeDasharray: '1 2', strokeDashoffset: 1.01 };
  const flown = { strokeDasharray: '1 2', strokeDashoffset: 0 };

  const [hero, ...others] = throws as [SVGGElement, ...SVGGElement[]];
  const bloom = hero.querySelector('.opening-book__bloom')!;
  const puff = { rx: bloom.getAttribute('rx')!, ry: bloom.getAttribute('ry')! };

  const arrival = gsap.timeline({ paused: true });
  // The ruler: the whole is exactly 1 long, so every position below is a share of it.
  arrival
    .to({ p: 0 }, { p: 1, duration: 1, ease: 'none' }, 0)
    .fromTo(
      root.querySelectorAll('[data-opening-book-ghost]'),
      hidden,
      { ...flown, duration: 0.3, ease: 'power1.inOut', stagger: { amount: 0.3 } },
      0,
    );
  others.forEach((group, i) => {
    const at = 0.1 + i * 0.07;
    arrival
      .fromTo(lines(group), hidden, { ...flown, duration: 0.28, ease: 'power1.in' }, at)
      .fromTo(ends(group), { opacity: 0 }, { opacity: 1, duration: 0.08 }, at);
  });
  arrival
    .fromTo(ends(hero), { opacity: 0 }, { opacity: 1, duration: 0.08 }, 0.4)
    .fromTo(lines(hero), hidden, { ...flown, duration: 0.42, ease: 'sine.inOut' }, 0.42)
    .fromTo(
      bloom,
      { attr: { rx: 0, ry: 0 } },
      { attr: puff, duration: 0.16, ease: 'power2.out' },
      0.84,
    )
    .fromTo(
      tablet,
      { yPercent: seconds(root, '--opening-book-tablet-lift', 9), opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 0.3, ease: 'power3.out' },
      0.18,
    )
    .fromTo(glass, { opacity: 0.35 }, { opacity: 1, duration: 0.14, ease: 'power1.out' }, 0.44);

  let transport: gsap.core.Tween | null = null;
  const head = { at: 0 };
  let wrote = 0;
  const stop = () => {
    transport?.kill();
    transport = null;
  };
  const drive = (to: number) => {
    stop();
    const from = arrival.progress();
    const time = seconds(root, '--opening-book-arrival', 2.6) * Math.abs(to - from);
    if (still || Math.abs(to - from) < SLACK || !(time > 0)) {
      arrival.progress(to);
      return;
    }
    head.at = wrote = from;
    transport = gsap.to(head, {
      at: to,
      duration: time * (to < from ? LEAVING : 1),
      ease: 'none',
      onUpdate: () => {
        if (Math.abs(arrival.progress() - wrote) > SLACK) return stop();
        arrival.progress(head.at);
        wrote = arrival.progress();
      },
    });
  };

  const clip = mountTablet(root, {
    still,
    // A spot picked part way through the Arrival: finish it, and then throw.
    settle: () => {
      stop();
      arrival.progress(1);
    },
    fly: (group) => {
      if (still) return;
      const puffed = group.querySelector('.opening-book__bloom');
      const time = seconds(root, '--opening-book-throw', 1.1);
      gsap.fromTo(lines(group), hidden, { ...flown, duration: time, ease: 'sine.inOut', overwrite: 'auto' });
      if (!puffed) return;
      const full = { rx: puffed.getAttribute('rx')!, ry: puffed.getAttribute('ry')! };
      puffed.setAttribute('rx', '0');
      puffed.setAttribute('ry', '0');
      gsap.to(puffed, { attr: full, duration: 0.45, delay: time * 0.95, ease: 'power2.out' });
    },
  });

  if (still) {
    arrival.progress(1);
    clip.playing(true);
    return arrival;
  }

  const stacked = () =>
    Number(getComputedStyle(root).getPropertyValue('--opening-book-stacked')) === 1;
  const top = (element: HTMLElement) => element.getBoundingClientRect().top + window.scrollY;
  // In the band the Section arrives when the turn settles on its port, and two pixels early:
  // ScrollTrigger is not active AT its own start, and a port is exactly where the turn stops.
  const start = () =>
    stacked() ? top(stage) - window.innerHeight * SEEN : Math.round(top(root)) - 2;
  const end = () => top(root) + root.offsetHeight;
  const here = (self: ScrollTrigger) => {
    const inside = self.scroll() > self.start && self.scroll() < self.end;
    clip.playing(inside);
    // Scrolled past a stacked Section, it stays finished: coming back up is not arriving again.
    drive(inside || (stacked() && self.scroll() >= self.end) ? 1 : 0);
  };
  const trigger = ScrollTrigger.create({ trigger: root, start, end, onToggle: here, onRefresh: here });
  here(trigger);

  return arrival;
}
