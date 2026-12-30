import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountStage, type Stage } from './stage';

import mountDrop from './drop';
import { seconds } from './duration';
import mountGlass from './glass';
import { mountLeaders } from './leaders';
import { mountTitle } from './title';
import mountRedraw from './redraw';
import { assemble } from './assemble';

/**
 * The **Lift**: the Exploded View going from the flat screenshot to the Slab
 * tilted under one camera with the three Cards standing off its face.
 *
 * ONE NAMED SEEKABLE TIMELINE (ADR 0003), AND IT ANIMATES AWAY FROM THE MARKUP.
 * `--eater-map-lift` rests at 1 in the component's own stylesheet, which is the
 * finished composition — so a reader whose scripts never arrived, and a reader
 * who asked for reduced motion, each keep the Exploded View, and nothing in this
 * Section is contingent on this module turning up. Nothing is hidden here and
 * uncovered later: progress 0 is the composition #176 built, at the same scale,
 * with every Card opaque and every word selectable, and the Timeline's whole job
 * is to travel from there back to where the markup already reads.
 *
 * WHAT THE PROGRESS MEANS. 0 is flat and bare, 1 is raised and whole: the first
 * quarter is the ASSEMBLY — the grid, the words and the Points coming on
 * (assemble.ts) — and the back three quarters are the three Cards
 * climbing, their four parts one after another, each rule drawing out to its part
 * as it goes. That mapping is fixed and holds at every window, so `seek(0.4)` is
 * a deterministic frame for a Check to read and for the Editor to scrub. The
 * FEEL is inside the Timeline since the assembly — each track carries its own
 * ease, the Cards' overshooting — and the transport below is linear, so a seek
 * is the frame the choreography designed and a turn back plays it backwards.
 * The Timeline is still the authority on where the drawing is, and nothing else
 * writes a transform.
 *
 * IT IS PAUSED, ALWAYS. Nothing here plays it; a transport tween moves its
 * playhead, exactly as the Turn's ScrollTrigger scrubs the Kernel's. A Timeline
 * that plays itself cannot be held: `hold()` disables every ScrollTrigger, which
 * stops a scrub dead, and does not touch a `play()` already in the air — so a
 * Check that seeked this to 0.25 would watch it drift back out from under the
 * read. The transport reads the playhead back on every tick and yields the moment
 * it finds a progress it did not write, so a seek is never scrubbed out from under
 * whoever took it. NOTES.md says why no Check catches that guard being removed and
 * why it is here anyway.
 *
 * WHERE IT IS TRIGGERED, AND THE ONE PIXEL THAT MATTERS. The Lift runs when the
 * turn settles on this Section's resting place and reverses if the reader turns
 * back before it finishes — retargeting the transport from wherever the drawing
 * has got to rather than starting again. ARRIVE below carries why the trigger
 * starts two pixels ABOVE the port rather than on it — a fact about ScrollTrigger
 * whose symptom would be a Lift that never fires at all.
 *
 * AND IT DOES NOT RUN BELOW THE BAND AT ALL (#179). Down there the composition
 * has collapsed — the Slab flat and full-bleed with the four features under it —
 * so there is no Exploded View to assemble and no resting place to assemble it
 * on. `collapsed()` is how this module is told, and it is told by the stylesheet
 * rather than by a second copy of the breakpoint.
 */

/**
 * Where the Cards begin, and how long each one's climb takes. Later and shorter
 * than they were, because the first quarter of the playhead is the ASSEMBLY now —
 * the grid, the words and the map coming on — and the Cards leave a Slab that has
 * just been lit rather than one that was always there. NOTES.md, "The assembly".
 */
const LAG = 0.2;
const RISE = 0.5;

/**
 * How long after LAG each part leaves the map: one after another, from the top of the map
 * down. Every piece moves up the screen, so in this order none slides over another: the sheet
 * first covers the strip, and the search bar's results before the Offline button cover that.
 * LAG + RISE + the last of them = 1.
 */
const LEAVES: Record<string, number> = { offline: 0, search: 0.1, lines: 0.2, details: 0.3 };
const leaves = (part: string) => LEAVES[part] ?? 0;

/**
 * The climb's own ease, and it overshoots: each Card comes off the map a little
 * past its height and settles back onto it, which is what makes three sheets of
 * glass read as having weight. Inside the Timeline rather than on the transport
 * since the assembly, because a transport ease is one curve for every track on
 * the playhead and the grid drawing itself does not want the Cards' curve. Past 1
 * is a larger rise on the same arithmetic — every length on a Card is a term of
 * its lift — so the overshoot is the drawing continued and not a second state.
 */
const CLIMB = 'back.out(1.35)';

/**
 * How the playhead travels, and it is LINEAR now. Every track on the Timeline
 * carries its own ease, so the transport's only job is time: a turn in plays the
 * choreography as it was laid out, and a turn back plays it backwards.
 */
const EASE = 'none';

/** Going back down is quicker than coming up: a Section being left is being left. */
const LEAVING = 0.5;

/** A thousandth of the Lift is "already there", for either end and for a retarget. */
const SLACK = 0.001;

/**
 * How far above the resting place the Lift is armed, in pixels.
 *
 * NOT A FUDGE, AND NOT A TOKEN. ScrollTrigger's own `isActive` is
 * `progress > 0 && progress < 1` — so a trigger starting exactly ON the port is
 * at progress 0 when the reader is standing on it, is therefore not active, and
 * never fires. The page turn eases onto the port and stops there to the pixel,
 * which is exactly the case that would never fire. Two pixels earlier is two
 * pixels of an 800ms ease and nothing a reader can see.
 */
const ARRIVE = 2;

/**
 * Has the composition collapsed — is there an Exploded View here to lift at all?
 *
 * Below the band there is not (#179): the Slab lies flat and full-bleed with the
 * four features under it, and that is the state the drawing STAYS in rather than
 * one it starts from. So the Lift never runs down there, and this is how it knows.
 *
 * ASKED OF THE STYLESHEET RATHER THAN OF `matchMedia`, and that is the whole
 * reason `--eater-map-collapsed` exists. A `matchMedia('(min-width: 1100px)')`
 * here would be the breakpoint written a second time, in a second language, in a
 * file the first one cannot see — and the day the composition collapses at some
 * other width, this module goes on lifting a drawing that is not there, silently.
 * The stylesheet has already decided; this reads the answer.
 *
 * ASKED LIVE rather than at mount, because a window crosses the boundary: a
 * resize refreshes every ScrollTrigger, `onRefresh` below re-asks, and the drawing
 * is put where the regime it is now in says it belongs.
 */
function collapsed(root: HTMLElement): boolean {
  return Number(getComputedStyle(root).getPropertyValue('--eater-map-collapsed')) === 1;
}

export default function mountLift(root: HTMLElement): gsap.core.Timeline | void {
  // THE SERIF TITLE, AND IT IS NOT PART OF THE TIMELINE EITHER — nor of the
  // drawing. It is here for the same mechanical reason `mountStage` is:
  // `src/kernel/loader.ts` calls this module and no other, so this is the
  // Section's only mount point (src/kernel/NOTES.md).
  //
  // BEFORE THE GUARD BELOW AND NOT AFTER IT. That guard is about there being
  // nothing to LIFT, and a Section with no Cards on its Slab still has a masthead
  // with a title under it — returning first would leave the title on the
  // stylesheet's fallback for a reason that has nothing to do with it. And before
  // the leader lines are first drawn, because sizing the title changes the head's
  // height and every rule leaves a row whose place that moves.
  mountTitle(root);

  const plane = root.querySelector<HTMLElement>('[data-eater-map-plane]');
  const cards = [...root.querySelectorAll<HTMLElement>('[data-eater-map-card]')];
  // Nothing to lift. Registering a Timeline anyway would give the `moments` Check
  // one that scrubs perfectly and animates nothing, which is the exact failure it
  // exists to catch — so this Section registers none, as it did before #177.
  if (!plane || cards.length === 0) return;

  // THE STAGE, AND IT IS NOT PART OF THE TIMELINE. `stage.ts` is the boundary the
  // part that draws the SLAB sits behind, and it is started here for one
  // mechanical reason: `src/kernel/loader.ts` calls this module and no other, so
  // this is the Section's only mount point (src/kernel/NOTES.md). Nothing waits
  // for it and nothing depends on it — the DOM stage is what the markup already
  // reads as, so a stage that never lands costs the reader nothing, which is the
  // same promise this whole file keeps. A failure is reported rather than
  // swallowed: a reader who ASKED for the other stage and got neither should not
  // have to guess.
  let stage: Stage | null = null;
  void mountStage(root)
    .then((mounted) => {
      stage = mounted;
    })
    .catch((error: unknown) => {
      console.error('eater-map: the stage did not mount', error);
    });

  // THE CARDS' GLASS, AND IT IS NOT PART OF THE TIMELINE EITHER (#190). A blurred
  // copy of the Slab behind every glass surface and an edge round every one of
  // them, measured off the vendored stylesheet in an offscreen ruler. Here for the
  // same mechanical reason the stage is — this module is the Section's only mount
  // point — and, like the stage, nothing waits for it: a Card with no copy behind
  // it is the app's own translucency over the map, which is what a reader whose
  // scripts never arrived gets. Synchronous and measured once, because what it
  // measures is frozen to the viewport the Cards were exported at; everything that
  // moves with the window is a CSS expression it writes rather than a number it
  // computed.
  mountGlass(root);

  gsap.registerPlugin(ScrollTrigger);

  // THE CARDS, and the Section's own `--eater-map-lift` is not written here any
  // more. Its one reader is each Card's fallback, and the tween below writes every
  // Card's own the moment it is built, so the fallback is never consulted while
  // this module runs — and a custom property changed on the ROOT is inherited by
  // all thousand elements under it, so tweening it had the browser recalculate the
  // whole Section's style on every frame of the Lift, about nine milliseconds of
  // each, to move nothing. It stays the stylesheet's: the regime's answer for a
  // reader this module never reaches. NOTES.md has the measurement.
  //
  // AND THE ASSEMBLY'S PROPERTIES ARE WRITTEN ON THE LEAVES FOR THE SAME REASON —
  // a grid line, a title line, a row, a rule, a dot — never on the root. The one
  // thing the root carries is the gate below, which is an attribute and is
  // toggled twice a Lift rather than written every frame.
  const lift = gsap.timeline({ paused: true });

  // THE RULER: one inert tween the whole length, so the duration is exactly 1 and
  // every position below is a share of the Lift whatever ends last.
  lift.to({ p: 0 }, { p: 1, duration: 1, ease: 'none' }, 0);

  lift
    // Each Card at its own part's moment, and the search Card at the search bar's.
    .fromTo(
      cards,
      { '--eater-map-card-lift': 0 },
      { '--eater-map-card-lift': 1, duration: RISE, ease: CLIMB, stagger: (_, card: Element) => leaves(card.getAttribute('data-eater-map-card') ?? '') },
      LAG,
    )
    // The Offline button is drawn on the search Card and leaves before it, so it has a lift of
    // its own (cards-drop.css). Written on the Card and inherited, because a re-glass rebuilds
    // two of the button's three boxes and a tween would be left holding the old ones.
    .fromTo(
      cards.filter((card) => card.getAttribute('data-eater-map-card') === 'search'),
      { '--eater-map-offline-lift': 0 },
      { '--eater-map-offline-lift': 1, duration: RISE, ease: CLIMB },
      LAG + leaves('offline'),
    );

  // THE LEADER LINES REDRAW ON EVERY TICK OF THE LIFT, and this is the whole of
  // "they stay attached throughout it": a rule's far end is a corner of a Card
  // being turned under the camera, and where that corner lands is a fact only
  // the compositor has. Hung on the Timeline's own onUpdate rather than on the
  // transport, so a Check seeking a moment and the Editor scrubbing one move the
  // rules exactly as a reader turning the page does — one line, three callers.
  //
  // AFTER the two tweens are added, because a `fromTo` renders immediately: the
  // drawing is at the flat frame by the time mountLeaders takes its first
  // reading, which is the frame the rules are first drawn on.
  const redraw = mountLeaders(root);

  // THE ASSEMBLY, AFTER THE RULES ARE FIRST DRAWN, because it times each rule's
  // shoulder off the rule's own two legs — and before anything reads the gate.
  // assemble.ts has the choreography; none of it moves a box a rule is drawn from.
  const gated = assemble(root, lift, { lag: LAG, rise: RISE, leaves });
  gated.regime(collapsed(root));

  lift.eventCallback('onUpdate', () => {
    gated.gate(lift.progress());
    redraw?.();
  });
  gated.gate(lift.progress());

  // AND ALL THREE OF THEM AGAIN WHENEVER THE EDITOR MOVES A TOKEN (#196, #214),
  // which costs a reader nothing: `redraw.ts` looks for the Editor's own footprint
  // and observes nothing if there is none. What it draws again is exactly the three
  // calls above, in the order they were first made. `stage` is still null while its
  // dynamic import is in flight, so a drag in that first moment redraws the Cards
  // and finds the Slab a beat later — a beat and not a state.
  //
  // BELOW `mountLeaders` AND NOT ABOVE IT, WHICH IS THE WHOLE OF #214'S SECOND
  // HALF. The rules were left out of this because the redraw to give it did not
  // exist yet where this call used to stand, and the Tokens that decide where a
  // rule ENDS reach the page through nothing else: an anchor is a zero-sized box,
  // so moving it resizes nothing and the ResizeObserver in `leaders.ts` never
  // fires — the eight anchors and the shoulder's reach wrote their file and left
  // all four rules where they were until a reload. The Lift's own `onUpdate` is
  // still what keeps them attached while a piece MOVES; this is what keeps them
  // attached while the composition is being TUNED.
  mountRedraw(root, () => {
    stage?.redraw?.();
    mountGlass(root);
    redraw?.();
  });

  // THE DROP, AND IT IS NOT PART OF THE TIMELINE — it is the Lift's antonym rather
  // than a second one of it (#213). Hovering a Card or the Point that names it
  // lowers that one piece back onto the Slab, through `--eater-map-card-drop`,
  // which this Timeline never writes and that module never reads: the stylesheet
  // composes the two into the one coefficient a Card's rise and slides are terms
  // of, so a reader who hovers a piece part way up gets both rather than whichever
  // wrote last. Here for the mechanical reason the stage and the glass are — this
  // module is the Section's only mount point — and given the leader lines' redraw
  // for the reason the Timeline is given it: a rule has to stay attached to a
  // piece that is moving, whatever is moving it.
  //
  // ABOVE THE REDUCED-MOTION BRANCH, because that branch returns. A reader who
  // asked for stillness is asking about a Lift that runs at them unbidden, not
  // about an answer they asked a question to get — so the Drop is still wired up
  // down there, and puts the piece where the pointer says with nothing to watch.
  mountDrop(root, redraw);

  const lessMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  // A reader who asked for stillness gets the finished composition and NOTHING
  // MOVES — not even the jump a Lift driven straight to its end would make. So
  // the drawing is put where the markup already had it and no trigger is built at
  // all. The Timeline is still registered and still seekable, because the Editor
  // scrubs it and a reader's setting is not the author's.
  //
  // WHICH FINISHED COMPOSITION IS THE REGIME'S ANSWER AND NOT THIS READER'S
  // (#179). In the band it is the raised Exploded View; collapsed it is the flat
  // full-bleed Slab, which is the SAME drawing every other reader gets down there
  // — the collapse is one composition and not a third arrangement. The listener
  // is what keeps that true across a resize: it moves nothing on its own, and
  // without it a window carried over the boundary would leave a raised playhead
  // standing on a collapsed drawing, filling glass that never left the map.
  if (lessMotion?.matches === true) {
    const place = () => {
      gated.regime(collapsed(root));
      lift.progress(collapsed(root) ? 0 : 1);
    };
    place();
    window.addEventListener('resize', place, { passive: true });
    return lift;
  }

  let transport: gsap.core.Tween | null = null;
  const head = { at: 0 };
  /** The last progress this module put on the playhead, read back off it. */
  let wrote = lift.progress();

  function stop(): void {
    transport?.kill();
    transport = null;
  }

  /** Take the drawing to `to`, from wherever it has got to. */
  function drive(to: number): void {
    stop();
    const from = lift.progress();
    const distance = Math.abs(to - from);
    const time = seconds(
      getComputedStyle(root).getPropertyValue('--eater-map-lift-time'),
      2.2,
    );
    if (distance < SLACK || !(time > 0)) {
      lift.progress(to);
      wrote = lift.progress();
      return;
    }
    head.at = from;
    // Where the transport is starting from is also the last progress this module
    // is answerable for. Without this line a transport that yielded once leaves
    // `wrote` behind at wherever it stopped, and the NEXT transport reads that
    // stale number as somebody else's seek and yields on its first tick — a Lift
    // that ran once and then froze for the rest of the session.
    wrote = from;
    // The time spent is the DISTANCE LEFT and not the whole Lift, so a turn back
    // taken a third of the way up undoes a third of a Lift rather than easing for
    // as long as the whole one would have taken.
    transport = gsap.to(head, {
      at: to,
      duration: time * distance * (to < from ? LEAVING : 1),
      ease: EASE,
      onUpdate: () => {
        // SOMETHING ELSE HAS THE PLAYHEAD: a Check seeking a moment, or the
        // Editor scrubbing. This transport is precisely what would scrub it back
        // out from under them, and `hold()` cannot stop it — that disables every
        // ScrollTrigger, which stops a scrub dead and does not touch a tween
        // already in the air. So the transport yields to whoever moved the
        // playhead last, and does not resume on its own: `release()` refreshes
        // every trigger, and the refresh below is what puts the drawing back into
        // the state the scroll asks for.
        if (Math.abs(lift.progress() - wrote) > SLACK) {
          stop();
          return;
        }
        lift.progress(head.at);
        wrote = lift.progress();
      },
      onComplete: () => {
        transport = null;
      },
    });
  }

  /**
   * Is the reader standing on this Section's resting place?
   *
   * Asked of the LIVE SCROLL rather than read off `self.isActive`, because
   * `onRefresh` is called at points in ScrollTrigger's own cycle where `isActive`
   * has not been recomputed — and `onRefresh` is what `release()` runs, so a
   * stale answer there leaves the drawing wherever a Check left it.
   *
   * BOTH COMPARISONS ARE STRICT, AND THE FIRST ONE COST A DIAGNOSIS. This has to
   * be the same question ScrollTrigger asks itself — `progress > 0 && progress < 1`
   * — and at `scroll === start` those differ: ScrollTrigger says NO and `>=` says
   * yes. The leaving toggle is delivered at exactly that position about half the
   * time, and it read as a Lift that reversed on some turns back and ran on to the
   * end on others. Measured: `toggle scroll=1706 start=1706 active=false
   * arrived=true`.
   *
   * AND COLLAPSED THE ANSWER IS NO WHEREVER THE READER IS STANDING, because below
   * the band there is no resting place to arrive at and no Exploded View to
   * assemble if there were (#179). The trigger is still built down there, and
   * deliberately: it is what re-asks this on a resize, so a window carried across
   * the boundary either way lands on the composition it is now in.
   */
  const arrived = (self: ScrollTrigger) =>
    !collapsed(root) && self.scroll() > self.start && self.scroll() < self.end;

  const trigger = ScrollTrigger.create({
    trigger: root,
    start: `top top+=${ARRIVE}`,
    end: 'bottom top',
    onToggle: (self) => drive(arrived(self) ? 1 : 0),
    // Two things arrive here: a resize, which may have moved the resting place
    // under a Lift that has already run, and `release()`, which is how a Check or
    // the Editor hands the page back after holding it. Both want the same answer
    // — put the drawing where the scroll says it should be.
    onRefresh: (self) => {
      gated.regime(collapsed(root));
      drive(arrived(self) ? 1 : 0);
    },
  });

  // The reader may already be standing here: a deep link to /portfolio/eater-map
  // opens the document at this Section, and this Section mounts after the arrival.
  // `onRefresh` above answers for that in the ordinary case — but ScrollTrigger
  // defers its first refresh in some load orders, and a trigger that has not
  // refreshed has a `start` and an `end` of 0, which reads as "not here". So the
  // question is asked once more now, when the answer is certainly available.
  drive(arrived(trigger) ? 1 : 0);

  return lift;
}
