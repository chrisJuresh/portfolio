import { plan, sheetAcross, TILE, tilesFor } from '../../api/_photos/shuffle.mjs';

/** What the store is called when the page is on the web. Another origin, on purpose. */
const STORE = 'https://portfolio-photo-store.vercel.app';
/** Pixels asked for at once, and photographs. */
const ROOM = 5e6;
const TOGETHER = 32;
const AT_ONCE = 3;
/** Milliseconds of a frame spent on drawing them. */
const SLICE = 4;
/** How far off, in windows, a photograph is asked for. */
const NEAR = 2;
const EMPTY = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

interface Shown {
  root: ShadowRoot;
  /** Its name and the width it is shown at, or on its way at. */
  name: string;
  width: number;
  drawn: boolean;
}
interface Wanted {
  host: HTMLElement;
  name: string;
  width: number;
  pixels: number;
  visible: boolean;
}

const shown = new WeakMap<HTMLElement, Shown>();
const queue = new Set<HTMLElement>();
let busy = 0;
/** Whether the first have come. They go alone: everything asked for at once is made on one processor. */
let begun = false;
let soon = false;

/**
 * A pixel from another origin. Drawn on a canvas first, it makes the browser itself refuse to
 * let any script read that canvas back.
 */
let stain: Promise<HTMLImageElement | null> | undefined;
function stained() {
  const local: Record<string, string> = { localhost: '127.0.0.1', '127.0.0.1': 'localhost' };
  const other = local[location.hostname];
  return (stain ??= new Promise((done) => {
    const dot = new Image();
    dot.onload = () => done(dot);
    dot.onerror = () => done(null);
    dot.src = other ? `http://${other}:${location.port}/photo-store/t.gif` : `${STORE}/t.gif`;
  }));
}

/** How wide a copy the photograph needs: enough to cover its box, and no larger than that. */
function wanted(host: HTMLElement): Wanted | null {
  const [w = 0, h = 0, planes = 1] = (host.dataset.photoSize ?? '').split(' ').map(Number);
  const name = host.dataset.photo;
  // A photograph that moves is asked for at the size of the ruler its Section keeps for it.
  const ruler = host.closest('[data-photos-together]')?.querySelector('[data-photo-ruler]');
  const box = (ruler ?? host).getBoundingClientRect();
  if (!name || !w || !box.width || !box.height || !host.getClientRects().length) return null;
  const contained = getComputedStyle(host).getPropertyValue('--photo-fit').trim() === 'contain';
  const [across, down] = [box.width, (box.height * w) / h];
  const width = Math.min(w, Math.ceil((contained ? Math.min(across, down) : Math.max(across, down)) * devicePixelRatio));
  return { host, name, width, pixels: ((width * width * h) / w) * planes, visible: inSight(host, box) };
}

/** In the window, and not past the end of a strip that is. */
function inSight(host: HTMLElement, box: DOMRect): boolean {
  let { top, right, bottom, left } = box;
  for (let at = host.parentElement; at && at !== document.body; at = at.parentElement) {
    if (getComputedStyle(at).overflowX === 'visible') continue;
    const clip = at.getBoundingClientRect();
    [top, left] = [Math.max(top, clip.top), Math.max(left, clip.left)];
    [right, bottom] = [Math.min(right, clip.right), Math.min(bottom, clip.bottom)];
  }
  return Math.min(right, innerWidth) > Math.max(left, 0) && Math.min(bottom, innerHeight) > Math.max(top, 0);
}

/** Puts photographs up to be asked for. Everything put up in one frame is asked for together. */
function ask(hosts: Iterable<HTMLElement>): void {
  for (const host of hosts) queue.add(host);
  if (soon) return;
  soon = true;
  requestAnimationFrame(() => {
    soon = false;
    next();
  });
}

function next(): void {
  if (busy >= (begun ? AT_ONCE : 1) || queue.size === 0) return;
  const all: Wanted[] = [];
  for (const host of queue) {
    const one = wanted(host);
    const has = shown.get(host);
    if (!one || (has?.name === one.name && one.width <= has.width * 1.04)) queue.delete(host);
    else all.push(one);
  }
  // What can be seen goes first, by itself, so that it waits for nothing else; and the small
  // before the large, which are mostly what stands behind.
  all.sort((one, other) => one.pixels - other.pixels);
  const first = all.some(({ visible }) => visible);
  const batch: Wanted[] = [];
  let room = ROOM;
  for (const one of all) {
    if (one.visible !== first || batch.length === TOGETHER || (batch.length > 0 && one.pixels > room)) continue;
    if (first && one.pixels > 3 * (batch[0]?.pixels ?? one.pixels)) continue; // nor should the small wait for it
    room -= one.pixels;
    batch.push(one);
    queue.delete(one.host);
  }
  if (batch.length === 0) return;
  busy += 1;
  fetchAll(batch)
    .catch(() => new Promise((wait) => setTimeout(wait, 1500)).then(() => fetchAll(batch)))
    .catch((error) => {
      for (const { host } of batch) forget(host);
      console.error('photographs:', error);
    })
    .finally(() => {
      begun = true;
      busy -= 1;
      next();
    });
  next();
}

/** Waits for the next frame once this one has had its share: a page being turned has to keep moving. */
let began = 0;
async function spare(): Promise<void> {
  if (performance.now() - began < SLICE) return;
  await new Promise(requestAnimationFrame);
  began = performance.now();
}

async function fetchAll(batch: Wanted[]): Promise<void> {
  for (const { host, name, width } of batch) {
    const has = shown.get(host);
    // Closed, so that it is out of reach of querySelector and of most things that save pictures.
    const root = has?.root ?? host.attachShadow({ mode: 'closed' });
    if (has && has.name !== name) root.replaceChildren();
    shown.set(host, { root, name, width, drawn: has?.name === name && has.drawn });
  }
  const seed = crypto.getRandomValues(new Uint8Array(32));
  const body = JSON.stringify({
    seed: btoa(String.fromCharCode(...seed)),
    want: batch.map(({ name, width }) => [name, width]),
  });
  const dot = stained();
  const answer = await fetch('/api/photos', { method: 'POST', headers: { 'content-type': 'application/json' }, body });
  if (!answer.ok) throw new Error(`the server answered ${answer.status}`);
  const sealed = new Uint8Array(await answer.arrayBuffer());
  const key = await crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', seed), 'AES-GCM', false, ['decrypt']);
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: sealed.subarray(0, 12) }, key, sealed.subarray(12));
  const length = new DataView(plain).getUint32(0);
  const sizes = JSON.parse(new TextDecoder().decode(new Uint8Array(plain, 4, length))) as [number, number, number][];
  const sheet = await createImageBitmap(new Blob([new Uint8Array(plain, 4 + length)], { type: 'image/jpeg' }));
  const total = sizes.reduce((sum, [w, h, alpha]) => sum + tilesFor(w, h).tiles * (1 + alpha), 0);
  const shuffled = plan(seed, total);
  const put = (at: CanvasRenderingContext2D, w: number, h: number, first: number) =>
    gather(at, sheet, w, h, first, sheetAcross(total), shuffled);
  const taint = await dot;

  let first = 0;
  for (const [i, { host, name, width }] of batch.entries()) {
    await spare();
    const [w, h, alpha] = sizes[i] ?? [0, 0, 0];
    const { tiles } = tilesFor(w, h);
    const mine = shown.get(host);
    // Something else, or a larger copy of the same, was asked for in the meantime.
    if (w && mine && mine.name === name && mine.width === width) {
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const at = canvas.getContext('2d', { alpha: alpha === 1 });
      if (at) {
        if (taint) at.drawImage(taint, 0, 0);
        put(at, w, h, first);
        if (alpha) {
          at.globalCompositeOperation = 'destination-in';
          at.drawImage(await transparency(w, h, (mask) => put(mask, w, h, first + tiles)), 0, 0);
        }
        if (mine.name === name && mine.width === width) show(host, mine, canvas);
      }
    }
    first += tiles * (1 + alpha);
  }
  sheet.close();
}

/** Puts one photograph's tiles back where they were. */
function gather(
  at: CanvasRenderingContext2D,
  sheet: ImageBitmap,
  w: number,
  h: number,
  first: number,
  across: number,
  { place, turn }: { place: number[]; turn: number[] },
): void {
  const { across: own, tiles } = tilesFor(w, h);
  const negative = new Path2D();
  at.imageSmoothingEnabled = false;
  for (let tile = 0; tile < tiles; tile++) {
    const to = place[first + tile] ?? 0;
    const how = turn[first + tile] ?? 0;
    const x = (tile % own) * TILE;
    const y = Math.floor(tile / own) * TILE;
    const [mirrored, over] = [how & 1, how & 2];
    at.setTransform(mirrored ? -1 : 1, 0, 0, over ? -1 : 1, mirrored ? x + TILE : x, over ? y + TILE : y);
    at.drawImage(sheet, (to % across) * TILE, Math.floor(to / across) * TILE, TILE, TILE, 0, 0, TILE, TILE);
    if (how & 4) negative.rect(x, y, TILE, TILE);
  }
  at.resetTransform();
  at.globalCompositeOperation = 'difference'; // white minus a negative is the picture
  at.fillStyle = '#fff';
  at.fill(negative);
  at.globalCompositeOperation = 'source-over';
}

/** Its transparency came as a grey picture, and a canvas wants it as transparency. */
async function transparency(
  w: number,
  h: number,
  draw: (at: CanvasRenderingContext2D) => void,
): Promise<HTMLCanvasElement> {
  const mask = document.createElement('canvas');
  mask.width = w;
  mask.height = h;
  const at = mask.getContext('2d', { willReadFrequently: true });
  if (!at) return mask;
  draw(at);
  for (let y = 0; y < h; y += TILE) {
    await spare();
    const pixels = at.getImageData(0, y, w, TILE);
    for (let i = 0; i < pixels.data.length; i += 4) pixels.data[i + 3] = pixels.data[i] ?? 0;
    at.putImageData(pixels, 0, y);
  }
  return mask;
}

function show(host: HTMLElement, mine: Shown, canvas: HTMLCanvasElement): void {
  const style = 'display:block;width:100%;height:100%;object-fit:var(--photo-fit,cover);object-position:var(--photo-at,50% 50%)';
  canvas.style.cssText = style;
  mine.root.replaceChildren(canvas);
  if (!mine.drawn && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' });
  }
  mine.drawn = true;
  host.dataset.photoDrawn = '';
  const words = host.parentElement?.querySelector<HTMLImageElement>(':scope > .photo-words');
  if (words && !words.src) words.src = EMPTY;
}

function forget(host: HTMLElement): void {
  const mine = shown.get(host);
  if (mine) mine.width = mine.drawn ? mine.width : 0;
}

/** Shows another photograph in the same place, or none. */
export function showPhoto(host: HTMLElement, name: string, size: string): void {
  delete host.dataset.photoDrawn;
  shown.get(host)?.root.replaceChildren();
  host.dataset.photo = name;
  host.dataset.photoSize = size;
  if (name) ask([host]);
}

/** Every photograph on the page, asked for as it comes near. */
export function mountPhotos(): void {
  const hosts = Array.from(document.querySelectorAll<HTMLElement>('[data-photo]'));
  const groups = new Map<Element, HTMLElement[]>();
  for (const host of hosts) {
    const group = host.closest('[data-photos-together]') ?? host;
    groups.set(group, [...(groups.get(group) ?? []), host]);
  }
  const near = new Set<Element>();
  const watch = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) {
          near.delete(target);
          continue;
        }
        near.add(target);
        ask(groups.get(target) ?? []);
      }
    },
    // A strip clips what is in it, so it needs a margin of its own; a browser that has none
    // asks for those photographs as they come into view.
    { rootMargin: `${NEAR * 100}% 100%`, scrollMargin: '0px 100%' } as IntersectionObserverInit,
  );
  for (const group of groups.keys()) watch.observe(group);

  // A window made larger, or dragged to a sharper screen.
  let later = 0;
  addEventListener('resize', () => {
    clearTimeout(later);
    later = window.setTimeout(() => ask([...near].flatMap((group) => groups.get(group) ?? [])), 250);
  });
  deter();
}

/** Deterrents, for what they are worth. The marks in the photographs are what counts. */
function deter(): void {
  const isPhotograph = (event: Event) =>
    event.target instanceof Element && event.target.closest('.photo, [data-photo-cover]') !== null;
  for (const kind of ['contextmenu', 'dragstart', 'selectstart']) {
    addEventListener(kind, (event) => {
      if (isPhotograph(event)) event.preventDefault();
    });
  }
  const inView = () =>
    Array.from(document.querySelectorAll('[data-photo-drawn]')).some((host) => {
      const { top, bottom, width } = host.getBoundingClientRect();
      return width > 0 && bottom > 0 && top < innerHeight;
    });
  let back = 0;
  const away = () => {
    document.documentElement.toggleAttribute('data-photos-away', true);
    clearTimeout(back);
    back = window.setTimeout(() => document.documentElement.removeAttribute('data-photos-away'), 2500);
  };
  // Saving the page does not save a canvas, and the print stylesheet leaves the photographs out,
  // so neither needs stopping: somebody may well want the résumé on paper.
  addEventListener(
    'keydown',
    (event) => {
      if ((event.metaKey && event.shiftKey) || event.key === 'PrintScreen') away(); // before the key that takes the picture
    },
    true,
  );
  addEventListener(
    'keyup',
    (event) => {
      if (event.key !== 'PrintScreen' || !inView()) return;
      away(); // Windows has taken it by now, so what it took is replaced
      navigator.clipboard?.writeText('Photograph © Chris Juresh, chrisj.uk').catch(() => {});
    },
    true,
  );
}
