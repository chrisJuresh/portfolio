import { measured } from './page-turn';

/**
 * PROJECTS, HELD AT THE LANDING for as long as the Sections that stand it in
 * their masthead's slot are the ones going past.
 *
 * WHAT THE READER GETS, AND IT IS #193's OWN SENTENCE. Turning from the Gallery
 * to the Eater Map moves the composition and nothing else: the Rail's highlight
 * changes (#192) and the word does not move, so the two screens read as one
 * place rather than as two pages that happen to share a heading. Before this the
 * word was a box at the Front Screen's foot, two screens above the Eater Map by
 * the time that Section owned the window, so it left with the Panel it is the
 * title of and the Eater Map drew the word a second time to stand in for it.
 *
 * THE FIRST PAGE TURN IS UNTOUCHED, and that is the half of this file worth
 * reading first. Everything from the opening screen to the Gallery is the page
 * it was: the word is still the Front Screen's own absolutely positioned box at
 * `--fold`, still cut by the bottom of the window on the first screen, still
 * morphing out of Friz Quadrata across the Turn, and still arriving at the
 * masthead's slot because the DOCUMENT moved and the word did not. Nothing here
 * is true below the landing.
 *
 * THREE STATES ON THE ROOT AND NOT ONE ELEMENT TOUCHED. The Kernel may not read
 * a Section (CONTEXT.md) and the word is the Front Screen's element, so what
 * this publishes is a fact about the PAGE and each Section spends it in its own
 * stylesheet: the Front Screen pins its own word and draws its own roof, and the
 * Eater Map hides its own masthead. That is the same division `--turn` is under
 * — the Kernel owns the number, every Section owns what it does about it — and
 * the same one `data-rail-away` is under, for the reason that one exists:
 * `--landing-past` is a length and a stylesheet cannot branch on one, so the two
 * things CSS has to branch on are attributes.
 *
 * WHICH SECTIONS, ASKED RATHER THAN NAMED. A Section marks itself
 * `data-landing-word` when it stands the landing's word in its own masthead's
 * slot, and the hold runs from the FIRST such Section's resting place to the
 * LAST one's. Every Showcase carries it and the Catalogue deliberately does
 * not — it is not a Showcase, its head is centred over its spine, and a PROJECTS
 * over a Section that is not a project would be a label on the wrong box
 * (`src/sections/catalogue/NOTES.md`, which asked for this decision by name). So
 * a Showcase joins the hold by marking itself and nothing here learns its name,
 * and the Catalogue stays out of it by saying nothing — which is the property
 * `data-turn` has and the reason this is an attribute rather than a list of
 * Sections in the Kernel.
 *
 * AND A CROSSING IS ONE LEG OF THAT RUN, BETWEEN TWO NEIGHBOURS. With three
 * Showcases the middle one's resting place is inside the run and nothing is
 * crossing there either, so the roof comes down at every marked port and not only
 * at the run's two ends, and the distances it is shaped from are the leg's.
 *
 * WHERE IT LETS GO IS THE LAST MARKED SECTION'S OWN RESTING PLACE, and the
 * release is a TRAVEL rather than a switch. Past that port the word goes up at
 * exactly the rate the document does, so it leaves with the Section it is the
 * head of and goes off the top of the screen on the turn onto the Catalogue.
 * Letting the box simply revert there instead is the failure #192 deleted for
 * the Rail: the held word stands at `--landing-top` and its own document
 * position is a screen and a half above the window by then, so reverting is the
 * word VANISHING at the moment the reader asks for the next Section rather than
 * leaving with the one they are reading. `--landing-past` is that travel, and it
 * is the one number here that is ever written per scroll — only for a browser
 * without scroll timelines, which cannot animate it on the word, and only for
 * as long as the word is held, which is the stretch the travel is read across.
 *
 * NOTHING ON THE PAGE DEPENDS ON THIS FILE, in the sense `cut-morph.ts` means
 * it: a browser that never runs it gets the page exactly as it was before this
 * landed — one PROJECTS per screen, the word leaving with the Panel, the Eater
 * Map drawing its own. Below the landing band there is one resting place and no
 * turn to stand still across, so this is inert there by construction rather
 * than by a second copy of the band's two numbers.
 */

/** A pixel of travel is "already there" — the slack page-turn.ts uses. */
const SLACK = 1;

/**
 * The run the word is held across: from the landing to the resting place the
 * last Section that draws the word comes to rest on, with every marked Section's
 * own resting place between them in `stops`.
 *
 * `null` when there is nothing to hold across, and there are two ways for that
 * to be true rather than one. OUT OF THE BAND the document is an ordinary scroll
 * with a single port, so the word is the head of the Section below it and leaves
 * with it — asked as `ports()` rather than as the band's own two numbers, which
 * is the same gate the page turn uses and not a second copy of it. And with only
 * ONE Section drawing the word there is no second screen for it to stand still
 * across, which is the page as it was before #191 gave the Eater Map the
 * Gallery's own box.
 */
function run(): { from: number; to: number; stops: number[] } | null {
  // The cached reading and not a live one: this runs on every scroll event, and
  // page-turn.ts's `measured()` says what asking live cost there.
  const { ports, of } = measured();
  if (ports.length < 2) return null;
  const words = [...document.querySelectorAll<HTMLElement>('[data-section][data-landing-word]')];
  const first = words[0];
  const last = words[words.length - 1];
  if (!first || !last || first === last) return null;
  return { from: of(first), to: of(last), stops: words.map(of) };
}

/**
 * The two neighbouring resting places the page is between. The first leg above
 * the run and the last one below it, so neither end writes a leg nobody is on.
 */
function legAt(stops: number[], y: number): [number, number] {
  let at = 0;
  while (at < stops.length - 2 && y > (stops[at + 1] ?? 0) + SLACK) at += 1;
  return [stops[at] ?? 0, stops[at + 1] ?? 0];
}

export function mountHold(): void {
  const root = document.documentElement;
  /**
   * Whether the Front Screen animates the travel itself — the same query its
   * `@supports` block asks, so the two cannot disagree about who moves the word.
   */
  const timelines = CSS.supports('animation-timeline: scroll()');
  /** The travel already written, so a resting page writes nothing per scroll. */
  let wrote: number | null = null;
  /** The run's two ends and the leg's already written, so a scroll writes none. */
  let wroteFrom: number | null = null;
  let wroteTo: number | null = null;
  let wroteLeg = '';

  const draw = (): void => {
    const held = run();
    if (!held) {
      root.removeAttribute('data-landing-held');
      root.removeAttribute('data-landing-crossing');
      root.style.removeProperty('--landing-past');
      root.style.removeProperty('--landing-from');
      root.style.removeProperty('--landing-to');
      root.style.removeProperty('--landing-leg-from');
      root.style.removeProperty('--landing-leg-to');
      wrote = null;
      wroteFrom = null;
      wroteTo = null;
      wroteLeg = '';
      return;
    }

    const y = window.scrollY;
    const past = Math.max(0, y - held.to);
    /**
     * Held from the landing onward, and LET GO once the word has travelled a
     * whole screen past the last port — by then it is off the top of the window
     * whether it is pinned or in the document, so the two positions agree about
     * everything the reader can see and the swap between them is invisible. What
     * that buys is a `top` that stays a real length instead of running to minus
     * ten thousand pixels down inside a Section that is taller than a screen.
     */
    const on = y >= held.from - SLACK && past <= window.innerHeight;
    root.toggleAttribute('data-landing-held', on);
    /**
     * AND THE ROOF IS UP ONLY BETWEEN TWO RESTING PLACES, which is the whole of
     * why it is a second state rather than the same one.
     *
     * The roof hides what would otherwise pass through the letters, and at REST
     * there is nothing passing — so a roof standing at either port is a roof
     * cutting a composition nobody is turning away from. Measured at #172's four
     * windows, both ends cost something real: at the landing the Gallery's
     * subheading has its cap tops 22 to 48px ABOVE the word's ink bottom, so a
     * permanent roof clips the top of SELF-STACKING at every window in the band;
     * and at the Eater Map's port that Section's first Point draws a hairline
     * across the whole frame 26 to 47px down, with its first grid vertical
     * running from above the window's top edge, so a permanent roof puts a gap
     * in one and starts the other half way down the word.
     *
     * Strictly between, so landing on either port takes it down — and there is
     * nothing to see at either switch, because the roof is shaped out of the
     * leg's two ends below so that it covers nothing at either of them and grows
     * from the baseline as the page moves.
     */
    const resting = held.stops.some((stop) => Math.abs(y - stop) <= SLACK);
    root.toggleAttribute('data-landing-crossing', on && y > held.from && y < held.to && !resting);

    /**
     * AND ONLY WHERE THERE IS NO SCROLL TIMELINE, AND ONLY WHILE IT IS HELD.
     * The travel is read by the held word and by nothing else, and it is a
     * custom property on the ROOT — so every write restyles the whole document,
     * because every element inherits it. Past the release that was the
     * Catalogue's entire scroll paying a full-page style recalculation per frame
     * for a number no rule was reading: 1348 elements a scroll event at
     * 1440x900. Across the screen after the last port it was the same bill for
     * a number one box reads, and a browser with scroll timelines no longer pays
     * it: the Front Screen animates the travel on the word itself off
     * `--landing-to`, and this writes nothing. Where it does write, let go, the
     * travel is taken off once and nothing is written again until the word is
     * held.
     */
    const travel = on && !timelines ? past : null;
    if (travel !== wrote) {
      wrote = travel;
      if (travel === null) root.style.removeProperty('--landing-past');
      else root.style.setProperty('--landing-past', `${travel}px`);
    }

    /**
     * AND WHERE THE RUN AND THE LEG START AND END, as scroll positions — which is
     * what lets the roof arrive without popping. Its top edge is a line in the
     * DOCUMENT rather than on the screen, and its bottom lets go of the page at
     * the next port's top edge; each is a distance into or out of the leg, and
     * the Front Screen reads it off a scroll timeline of its own. `--landing-to`
     * is where the word's release starts, which is the same timeline on the word,
     * and it is the RUN's end and never a leg's: a release whose start moved
     * under the page would take the word with it for a frame at every port.
     *
     * THE ENDS AND NOT THE TRAVEL, AND THAT IS A MEASUREMENT. A custom property
     * written on the root restyles the whole document: one write a frame cost
     * the crossing 19ms of style recalc against 0.6ms without it, at 1536x760 in
     * headless Chromium. The run's two ends only move when the layout does and the
     * leg's once a turn, on its first frame, so the roof's own animation does the
     * per-frame work on the one element that reads it.
     */
    if (held.from !== wroteFrom || held.to !== wroteTo) {
      wroteFrom = held.from;
      wroteTo = held.to;
      root.style.setProperty('--landing-from', `${held.from}px`);
      root.style.setProperty('--landing-to', `${held.to}px`);
    }
    // Written only while the word is held: past the run there is no leg to be on.
    const [legFrom, legTo] = legAt(held.stops, y);
    const leg = `${legFrom} ${legTo}`;
    if (on && leg !== wroteLeg) {
      wroteLeg = leg;
      root.style.setProperty('--landing-leg-from', `${legFrom}px`);
      root.style.setProperty('--landing-leg-to', `${legTo}px`);
    }
  };

  draw();
  window.addEventListener('scroll', draw, { passive: true });
  window.addEventListener('resize', draw);
}
