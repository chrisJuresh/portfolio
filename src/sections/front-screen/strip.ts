import { showPhoto } from '../../kernel/photos';

/** How far a flick carries, in milliseconds of its closing speed. */
const FLICK = 260;
/** A press that moves less than this is a click. */
const SLOP = 5;

/**
 * The photograph strip. Touch, wheel and arrow keys are the browser's own
 * scrolling; this adds dragging with a mouse, and opening a photograph.
 */
export function mountStrip(strip: HTMLElement | null, dialog: HTMLDialogElement | null): void {
  if (!strip) return;
  let from = 0;
  let start = 0;
  let last = { x: 0, at: 0 };
  let speed = 0;
  let pressed = false;
  let dragged = false;

  strip.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    pressed = true;
    dragged = false;
    from = event.clientX;
    start = strip.scrollLeft;
    last = { x: from, at: event.timeStamp };
    speed = 0;
  });

  addEventListener('pointermove', (event) => {
    if (!pressed) return;
    if (!dragged && Math.abs(event.clientX - from) < SLOP) return;
    dragged = true;
    strip.classList.add('is-dragging');
    strip.scrollLeft = start - (event.clientX - from);
    const elapsed = event.timeStamp - last.at;
    if (elapsed > 0) speed = 0.6 * speed + (0.4 * (last.x - event.clientX)) / elapsed;
    last = { x: event.clientX, at: event.timeStamp };
  });

  const release = (event: PointerEvent) => {
    if (!pressed) return;
    pressed = false;
    if (!dragged) return;
    if (event.timeStamp - last.at > 80) speed = 0;
    const first = strip.firstElementChild as HTMLElement;
    const step = first.offsetWidth + parseFloat(getComputedStyle(strip).columnGap);
    const left = Math.round((strip.scrollLeft + speed * FLICK) / step) * step;
    strip.scrollTo({ left, behavior: 'smooth' });
    // Snapping comes back once the glide has landed; sooner, it cuts it short.
    const settle = () => strip.classList.remove('is-dragging');
    if (Math.abs(left - strip.scrollLeft) < 1) settle();
    else strip.addEventListener('scrollend', settle, { once: true });
  };
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);

  if (dialog) mountDialog(strip, dialog, () => dragged);
}

function mountDialog(strip: HTMLElement, dialog: HTMLDialogElement, dragged: () => boolean): void {
  const picture = dialog.querySelector('.photo') as HTMLElement;
  const caption = dialog.querySelector('p') as HTMLElement;
  const slides = Array.from(strip.querySelectorAll<HTMLElement>('[data-large]'));
  let at = 0;

  const show = (index: number) => {
    at = (index + slides.length) % slides.length;
    const slide = slides[at] as HTMLElement;
    const small = slide.querySelector('img') as HTMLImageElement;
    showPhoto(picture, slide.dataset.large ?? '', slide.dataset.largeSize ?? '');
    picture.setAttribute('aria-label', small.alt);
    caption.textContent = small.alt;
  };

  slides.forEach((slide, index) => {
    slide.addEventListener('click', () => {
      if (dragged()) return;
      show(index);
      dialog.showModal();
    });
  });
  dialog.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => showPhoto(picture, '', ''));
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') show(at + 1);
    if (event.key === 'ArrowLeft') show(at - 1);
  });
}
