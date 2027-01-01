/**
 * Picking a spot to stand in, and the Tablet answering.
 *
 * Every word and address the Tablet needs is on the button as `data-*`, so the page carries one
 * copy of it and this module only moves it. The clip has no `src` in the markup: a reader who
 * runs no script, or who asked for less motion, keeps the picture and is not sent the film.
 */
export interface Tablet {
  /** Is the reader at this Section? The clip is fetched and played only while they are. */
  playing(on: boolean): void;
}

interface Hands {
  still: boolean;
  settle: () => void;
  fly: (group: SVGGElement) => void;
}

export function mountTablet(root: HTMLElement, { still, settle, fly }: Hands): Tablet {
  const one = <T extends Element>(name: string) => root.querySelector<T>(`[data-opening-book-${name}]`);
  const spots = [...root.querySelectorAll<HTMLButtonElement>('[data-opening-book-spot]')];
  const glass = one<HTMLElement>('glass');
  const picture = one<HTMLImageElement>('picture');
  const scene = one<HTMLImageElement>('scene');
  const clip = one<HTMLVideoElement>('clip');
  let playing = false;
  let on = spots[0];
  const ahead = spots.slice(1);

  const play = () => {
    if (!clip || !on || still) return;
    if (!playing) return clip.pause();
    const wanted = on.dataset.clip!;
    if (clip.getAttribute('src') !== wanted) clip.src = wanted;
    // Refused when the browser is saving power, and the poster is the answer to that.
    clip.play().catch(() => {});
  };

  const pick = (spot: HTMLButtonElement) => {
    settle();
    on = spot;
    const said = spot.dataset;
    for (const other of spots) other.setAttribute('aria-pressed', String(other === spot));
    for (const group of root.querySelectorAll<SVGGElement>('[data-opening-book-throw]')) {
      const picked = group.dataset.openingBookThrow === said.openingBookSpot;
      group.classList.toggle('is-on', picked);
      if (!picked) continue;
      // Last in the drawing is on top of it.
      group.parentNode?.append(group);
      fly(group);
    }
    for (const word of root.querySelectorAll<HTMLElement>('[data-opening-book-say]')) {
      word.textContent = said[word.dataset.openingBookSay!] ?? '';
    }
    for (const type of ['smoke', 'molotov', 'flash']) glass?.classList.toggle(`is-${type}`, type === said.type);
    if (picture) picture.src = said.picture!;
    if (scene) scene.src = said.scene!;
    if (clip) clip.poster = said.picture!;
    const from = said.stood!.split(' ') as [string, string];
    const to = said.landed!.split(' ') as [string, string];
    const place = (name: string, values: Record<string, string>) => {
      for (const [key, value] of Object.entries(values)) one(name)?.setAttribute(key, value);
    };
    place('line', { x1: from[0], y1: from[1], x2: to[0], y2: to[1] });
    place('from', { cx: from[0], cy: from[1] });
    place('to', { cx: to[0], cy: to[1] });
    play();
  };

  for (const spot of spots) spot.addEventListener('click', () => pick(spot));

  return {
    playing(now) {
      if (now === playing) return;
      playing = now;
      // The other spots' pictures, once: the words change at a press, and a picture still on its way
      // would be the last spot's picture under this one's words.
      for (const { dataset } of ahead.splice(0)) {
        new Image().src = dataset.picture!;
        new Image().src = dataset.scene!;
      }
      play();
    },
  };
}
