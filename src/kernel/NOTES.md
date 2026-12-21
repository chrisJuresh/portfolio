# The Kernel

The small set of things every Section may rely on, and the only thing permitted
to cross a Section boundary: the faces, the theme and the Turn, the Effect Stack,
the corner pictures with the Moonlight and the Stars, the Rail, the Section
loader, and the page turn with the landing it arrives at.

It is also the only place in `src/` allowed to write a global selector. Adding
one is a decision rather than a convenience.

The Kernel has Tokens of its own, one file per part in `tokens/`. The Editor
reaches each as `kernel-<stem>`.

"The band" below always means `(min-width: 1100px) and (min-height: 700px)`.
Inside it the document is a page turn; outside it the document is a scroll.
"The Gallery" is the Projects Panel.

## What each file owns

| file | owns |
| --- | --- |
| `faces.css`, `tokens/faces.css` | the `@font-face` rules, the face roles, and the page's own type size: the zoom, the ceiling and the give-way |
| `ground.css`, `tokens/ground.css` | the two papers, the Turn across them, `--page-across`, `--fold`, the shade, and that the document never scrolls sideways |
| `corners.css`, `corners.ts`, `tokens/corners.css` | the plate, the car and the eye: geometry, which rung, and the lift that carries their band off |
| `tokens/moonlight.css` | the Moonlight's numbers; `corners.css` draws it |
| `stars.css`, `stars.ts`, `tokens/stars.css` | the night sky behind the Moonlight, in the same band |
| `rail/`, `tokens/rail.css` | the Rail: its words, its two regimes, which entry is current |
| `effect-stack/`, `tokens/effects.css` | the nine layers and the grain tile |
| `theme.ts` | which paper, where it is stored, who is told when it changes |
| `turn.ts` | the Turn as a named seekable Timeline, how far it runs, which boxes it is written on, and `onTurn()` for anything CSS cannot draw against it |
| `landing.css`, `tokens/landing.css` | the measure the Sections share across the page turn, and the resting places |
| `page-turn.ts` | one wheel push between two resting places, links into a Section, `ports()`, `portOf()`, `measured()`, `snapping()` |
| `hold.ts` | PROJECTS standing still across the turns between the Sections that carry it |
| `wheel.ts` | who owns a wheel gesture: the page, or a roll inside it |
| `loader.ts` | mounting Sections |
| `motion.ts` | `hold()` and `release()` |
| `handles.ts` | `window.portfolio`, the only thing on the page a Check or the Editor may reach for |
| `content.ts` | `defineContent`, how Content is typed |
| `Kernel.astro` | the part of the Kernel that stands before the Sections |

## Two things a Check has to know

**Call `hold()` before you seek a Timeline, and `release()` after.** A scrubbed
Timeline is recomputed from the scroll position on the next tick, so a bare
`seek()` survives about one frame and geometry read after it is a coin toss. The
symptom is readings that are identical at every progress, which looks like a
broken Timeline. `window.portfolio.hold()`, seek as many moments as you like,
`release()`.

**One mount point per Section.** The loader registers a Timeline under the
Section's `data-section` name, so a second element with the same name silently
replaces the first one's Timeline in the register. It shows up later as a
Timeline that will not seek. A Check that wants a mount point of its own gives it
a name of its own and passes it to `window.portfolio.observeSection`.

## The faces

Four self-hosted families in seven static files, plus Georgia. `fonts/README.md`
has the sources, licences and metrics.

- Vollkorn 400, 700 and 400 italic: `--face-body`.
- Spectral 400: `--face-label`.
- Source Serif 4 400: `--face-year`.
- Host Grotesk 400 and 500: `--face-panel`, which the Sections after the first
  and the Rail are set in.
- Georgia: `--face-lead`, the bio's opening line. It is a system face on purpose
  and its size was chosen against Georgia, so substituting another face changes
  its apparent size.

**Host Grotesk's second file is drawn at wght 514 and declared 500.** 514 is the
weight whose stem matches Friz Quadrata's at the same cap height, so it is the
instance the Cut Title morphs into. CSS needs a rung, hence 500. Do not re-cut
the file at 500: the masthead and the morphed word stop being one drawing.

## The Turn

`--turn` is 0 on paper and 1 on dark. `turn.ts` is its only writer. Every colour
that crosses is a `color-mix` on it. `--dark` is pure black, and
`--projects-panel-bg-far` has to stay equal to it, because inside the band the
Panel paints no ground of its own.

**How far it runs.** From the top of the document:

- In the band, to the second resting place, `ports()[1]`, which is the Panel's.
  Not the document's whole scroll: spread over that, the Panel would rest a shade
  off black and the crossing would finish in a Section that has nothing to do
  with it.
- Outside it, over the first Section's own height, so the page is dark at the
  moment the Panel's top edge reaches the top of the window. That height is
  measured, because out there the first Section is as tall as its content and
  only floored at `--fold`.

Both are capped at the scroll the document has. `data-turn` on an element would
move where the crossing starts. Nothing carries it, so it starts at the top.

The span is published on the root as `--turn-span` for the Effect Stack, because
CSS can measure neither length. It is rewritten on every ScrollTrigger refresh.

The Timeline is built paused and driven from a separate ScrollTrigger, so that a
`seek()` during a `hold()` stays put.

**It is written on boxes, not only on the root.** See "What a frame costs".

## Outside the band: one crossing, four rules

The whole page starts on paper and arrives at dark on one number, at one rate.
The `crossing` Check holds all four of these at 820x1180 and 1440x640.

1. **The Panel's palette mixes from the theme's `--paper`, never from
   `--ground`.** `--ground` is itself a mix on `--turn`, so mixing into it
   composes two crossings. Both agree at 0 and at 1, so a still of either end
   looks right, and between them there is a hard step at the Panel's top edge
   that travels with the scroll. That step is what "banding" means in this
   repository.
2. **The Turn's span is the first Section's height**, as above. Over the whole
   document's scroll the page is still a quarter short of black when the Panel
   owns the screen.
3. **The word is cut by the fold and never by a box.** The reader has to meet
   PROJECTS part-cut on the first screen, and has to find a whole word when they
   reach the Section it heads. `.front-screen__cut > a` is given the full cap
   slab and hands the difference back as a negative bottom margin, so it
   contributes exactly `--front-screen-cut-show` of the slab to the flow and the
   letters hang past the Section's foot. Nothing below it moves. Clipping it with
   a box breaks the second requirement. Growing the box without the negative
   margin breaks the first: the column is `flex: 1 1 auto` inside a Section
   floored at `--fold`, so it absorbs the taller box and the whole word stands
   above the fold. The Check allows at most nine tenths of the cap on the first
   screen and requires a box the full height of the slab.
4. **The Panel's masthead is `visibility: hidden` at every window**, because the
   cut word is that Section's title everywhere. Do not gate the rule on the band:
   the page then says PROJECTS twice, in two faces, a few lines apart. It must
   not be `display: none` either. Its box is a stated height in the composition,
   and the Section's `aria-labelledby` names it.

A continuous crossing has one unreadable moment in it, because ground and ink
cross on the same number and must share a luminance somewhere in the middle.
Spanning it over one screen keeps that short. A hard flip, an eased `--turn` or a
drawn edge would remove it, and each is a design change for the author.

`src/sections/projects-panel/NOTES.md` has the Panel's side of the arithmetic.

## The landing, and why the measure is the Kernel's

`landing.css` is the far end of the first page turn. In the band the Front
Screen's Cut Title stands in the Panel masthead's slot, at that masthead's cap,
and the word neither travels nor resizes to get there: the document moves past
it.

Two Sections have to agree about one length. The word is drawn at the Panel
masthead's cap, and the Panel is solved for the height the Front Screen gives up.
A Section may read only the Kernel, so the width both depend on is solved here
once. The answers are `--landing-w`, `--landing-cap`, `--landing-mast-top`,
`--landing-top` and `--landing-mast-size`. `--landing-side` and `--landing-inset`
are terms the Sections read as well.

They are declared on the body, not the root, because the width branch reads
`--page-across`, which the root cannot resolve.

`--landing-w` is the smaller of two branches:

- **Width**: `side + W + stone x W = --page-across`, solved for `W`. The Plinth
  overhangs the Frame's right foot and the Frame is flush with the composition's
  right edge, so the stone's share is what puts the marble's right end on the
  page's right edge.
- **Height**: `(--fold - --landing-inset - --landing-name-lead) / --landing-fit`.
  The top margin is spent once, because the Plinth stands on the page's bottom
  edge and there is no margin under it.

The height branch binds at nearly every window a browser actually has. Measure at
heights like 760, 980 and 1311, not 900, 1080 and 1440: a maximised browser gives
about 100px of the screen to its own chrome. Where the height branch binds, the
composition is narrower than the page, and the Panel's
`--projects-panel-reach` carries the stage and its stone out to the edge. The
reach is the width branch's residue, so it is exactly 0 when that branch binds.

Rules:

- **Three things are restated from the Panel**: `--landing-mast-share`,
  `--landing-plinth-share` and the ratio inside `--landing-fit`. The `turn` Check
  compares the published cap, drop and stone with the Panel's own arithmetic. A
  drift draws a wrong page that nobody can see is wrong.
- **`--landing-w` must never depend on anything the Cut Title computes.** That is
  a cycle. It is why the fit substitutes the masthead's own drop out of the
  equation.
- **The two margins are two numbers, and neither is `--front-screen-rhyme`.** The
  rhyme belongs to the Front Screen's one-screen budget. Sharing it put type on
  the page's edge and left a 44.6px Rail in a 35.4px column at 2560x1311, with
  all three names running off the left of the page.
- **Both margins are in `vh`, including the left one.** The composition is a
  function of the screen's height, so a `vw` margin would grow while the drawing
  beside it shrank.
- **Read `--page-across` for anything that has to land on the page's edge**, and
  `vw` only for something that bleeds past it. `100vw` counts a classic
  scrollbar's gutter, which is a 15px miss. `--page-across` is a registered
  `<length>` fed by `100cqw` and declared on the body; `ground.css` says why each
  of those three is needed.

**Air at the top is paid for in width, and the whole composition moves with it.**
The composition is self-similar and, on the height branch, fills the screen. A
top margin `d` deeper is a composition `d / --landing-fit` narrower, about
`1.7 d`, and everything in it shifts. At 2560x1311, 22px of extra air took 37px
off the width. Do not promise that one part of the Panel will move and the rest
will stay. The alternatives fail: growing row one's track pushes the composition
past the page's foot, letting the drawing hang off the bottom gives up the
Plinth's corner, and taking the air out of `--projects-panel-points-air` spends a
length nobody asked to change.

**A further Section joining this measure is a decision, not a convenience.** The
Eater Map joined it: it stands PROJECTS in the same slot, so its masthead reads
`--landing-mast-size` and its padding is `--landing-top` less
`--landing-mast-top`. The Catalogue reads only the two margins.

### No second Cut Title

Cutting a second word off the Panel's foot into the next Section's masthead slot
was measured and refused. The device costs the Section carrying the word
`d = --front-screen-cut-gap + --front-screen-cut-clip` at its foot, which is 0.62
of the next Section's cap plus the air above it. In px:

| window | `d` | width branch | height branch | `--landing-w` with `d` | cost |
| --- | --- | --- | --- | --- | --- |
| 1100x700 | 54.7 | 984.8 | 1116.5 | 984.8 | 0 |
| 1536x760 | 64.9 | 1388.4 | 1212.2 | 1103.4 | 108.7 (8.97%) |
| 1920x980 | 83.7 | 1733.7 | 1563.0 | 1422.9 | 140.2 (8.97%) |
| 2560x1311 | 112.3 | 2311.3 | 2091.7 | 1903.5 | 188.1 (8.99%) |

- The cost is `d / --landing-fit`, about 9% of the Panel at every window where
  the height branch binds.
- PROJECTS shrinks with it, since its cap is a share of `--landing-w`: 96.8px to
  88.1 at 1920x980.
- The Plinth's foot leaves the page's foot by the whole of `d` at every window in
  the band, including the one where the width costs nothing. The space there is
  where the cut word has to be, so no equivalent of the reach can fill it.

It is worth revisiting only if the Panel stops being solved to fill the screen's
height. A next masthead a third the size makes the bill smaller but not zero, and
does not save the corner. Re-measure first: every number is a share of a width
the Panel's composition sets.

## The page turn

In the band the document is resting places and nothing between. A resting place
is called a port. The first is a zero-height `body::before`, and every Section
after the first is one, stated as `[data-section] ~ [data-section]` so a new
Section is a port without the Kernel learning its name. Today there are four: the
top, the Gallery, the Eater Map and the Catalogue. Nothing counts them.

- The top port is not the first Section, because a snap area is the transformed
  border box and a Section's own reveal can move it. It is not the body either: a
  snap area taller than the window makes every position covering it valid.
- Do not wrap Sections in another element. That breaks the sibling selector.
- `ports()` reads `scroll-snap-align` off each Section and never
  `scroll-snap-type` off the root, because the ease switches that off for its own
  duration and a turn in flight would report no band.
- A port is the box's top less its own `scroll-margin-top`. `portOf()` is the one
  place that is written. `ports()` clamps it to the reachable scroll; other
  callers want the raw line.

**To place the page between two ports, call `window.portfolio.snapping(false)`
first and `snapping(true)` after.** Otherwise every `scrollTo` is pulled straight
back onto the port it left, silently, and a sweep reads a document that jumps.

The turn is a script and not the browser's snap fling, because the fling owns the
scroller while it flies and drops a notch taken the other way until it lands.
`turnPage()` eases with a curve that carries the current speed and acceleration,
so a reversal mid-flight is continuous. Snapping has to be off for the length of
the ease, or each frame is pulled back to the port it left. Reduced motion jumps.

A click on a link to a Section goes through the same `turnPage()`, so a notch
taken mid-flight retargets it. It replaces the history entry rather than adding
one. Below the band, and for reduced motion, the browser follows the link itself.

A deep link (`/portfolio/<section>`) is a path and not a fragment, so the Shell
makes the jump. It follows the Section for up to four seconds, because Sections
above it change height as they mount, and stops when the reader scrolls.

### One push is one turn

The unit is a push. It is not a wheel event and not a whole gesture:

- **Not an event.** A trackpad delivers a flick as a rise and then a decaying
  tail that keeps arriving for over a second. Decided per event, the tail turns
  the next page and the next, and one flick runs the whole document.
- **Not a gesture.** The tail is not silence, so the gesture does not end when
  the fingers lift. Decided per gesture, a second deliberate flick made during
  the first one's momentum is swallowed and the page refuses to move.

`WheelEvent` has no momentum phase, so `page-turn.ts` infers pushes from the
shape. A push is over once the wheel has fallen to half its peak (`EBB`). A new
one has begun once it has risen to twice its trough (`RISE`), which a decaying
tail can never do. A floor of 4px (`FLOOR`) stops a flat run of tiny notches at
the end of a tail reading as a rise. Deltas are normalised to px first, for
devices that report lines. A silence of `GESTURE_GAP` (200ms, `wheel.ts`) also
starts a new push. Do not add a timer: momentum lasts as long as it lasts, and
the reader must not be made to wait for it.

The `turn` Check asserts that ports moved equals pushes delivered, from both ends
of the document. A test stream has to have a flick's shape. Identical notches are
a finger held at one speed, which the page may read as push after push.

### Who owns a notch

Two things can claim a wheel gesture: the Front Screen's photograph strip and the
page turn. `wheel.ts` gives a gesture to whatever it began on until the wheel
stops, unless the strip had no travel left in that direction. The strip wants the
opposite rule from the turn, since one held push should keep it spinning, so the
push logic lives in `page-turn.ts` and only the silence is shared. Ask
`wheelGesture()` rather than timing a second copy of the gap.

The arbitration listens in the capture phase and is non-passive although it never
prevents anything. A passive listener lets Chromium scroll first and deliver the
event afterwards, so the target is hit-tested against a page that has already
moved, and the strip takes notches begun beside it.

### Past the last port the Kernel stands aside

The last port is the Catalogue's, and the Catalogue is taller than a screen.
Beyond its port, and everywhere below the band, the wheel is the browser's. Two
things have to come off there, not only the decision to turn.

**Both document-level wheel listeners are re-registered passive.** Non-passive,
Chromium may not scroll until the main thread has run. Measured 300px inside the
Catalogue at 1440x900: 41ms for a notch to be handled, against 24ms with the
listeners off, and still 41ms with every Timeline held.

- A passive listener still runs, so push tracking continues across the line.
- The swap is never decided mid-turn. A reversal can overshoot a port, and
  standing aside on that frame would leave the rest of the push unable to prevent
  the default. `land()` asks instead.
- The push on which the line is crossed is the browser's, whichever way it went,
  because a registration governs only the events after it.
- The `scroll` listener compares against the ports as last read and reads layout
  only when that disagrees with where the listeners stand.

**The mandatory snap comes off too, or every notch scrolls the Catalogue twice.**
At the end of a wheel scroll Chromium snaps in the notch's direction from where
the notch landed. Inside a snap area taller than the window every position is a
snap position, so that snap is the notch again. Measured with OS wheel ticks at
1440x900: one 100px event moved the page 200px.

- **No headless wheel shows this.** `page.mouse.wheel` and CDP deliver precise
  deltas that Chromium applies in one frame and never animates. Reproduce it with
  an OS-level tick (`SendInput`) into a headed browser.
- **The snap goes back on at `scrollend`, after the reader is back over the port,
  and no sooner.** Put back on the scroll that crosses the port, the notch still
  in the air is carried on to the Eater Map, 905px for a notch of 100. Put back
  after a short silence it does the same, because `scrollend` arrives about 380ms
  after the last moving frame and the browser's snap is taken then.
- If the notch overshot the port, the page eases onto the nearest one first.
  Switching the snap on under a page that is not on a port is a jump.

The `turn` Check asserts the listeners (through CDP's `DOMDebugger`, since the
DOM does not report its own) and the root's computed snap, at four places. It
never asserts a time.

## The hold: PROJECTS standing still between the Showcases

Turning from the Gallery to the Eater Map moves the composition and the Rail's
highlight and leaves the word where it is. `hold.ts` publishes state on the root
and touches no element, because the Kernel may not read a Section. Each Section
spends the state in its own stylesheet.

| on the root | when | who reads it |
| --- | --- | --- |
| `data-landing-held` | from the landing until a screen past the last marked port | the Front Screen pins its word; the Eater Map hides its own masthead |
| `data-landing-crossing` | strictly between the two ports | the Front Screen draws the roof |
| `--landing-from`, `--landing-to` | the two ports, rewritten only when the layout moves them | the roof's and the word's scroll timelines, and the corner pictures' lift |
| `--landing-past` | only in a browser without scroll timelines, and only while held | the held word's fallback |

**Which Sections.** A Section marks itself `data-landing-word` when it stands the
landing's word in its own masthead's slot. The hold runs from the first marked
Section's port to the last one's. The Gallery and the Eater Map carry it. The
Catalogue does not, by decision: it is not a Showcase
(`src/sections/catalogue/NOTES.md`). With fewer than two marked Sections, or
below the band, nothing is held.

**Letting go is a travel, not a switch.** Past the last marked port the word goes
up at the document's own rate, on the registered `--front-screen-cut-past`
animated off `scroll(root)`. Reverting the box to its document position instead
makes the word vanish in one frame, because that position is a screen and a half
above the window. The state comes off after a whole screen of travel, when both
positions are out of sight.

**What it costs.** The held word is a drawing whose box is its ink, so it stands
six pixels left of the ink of the Eater Map's title and copy at 1536x760. The
three ways out are in `src/sections/eater-map/NOTES.md`, and the choice is the
author's.

### The roof

The document has to pass behind the held word. The roof is what it passes behind:
the word's own column, painted `--ground`, from the window's top edge to the
word's baseline, dissolving across the J's descender. `FrontScreen.astro` draws
it.

**It is up only between the two ports.** At rest nothing is crossing, so it would
cut a resting composition. In the band the Gallery's subheading has its cap tops
22 to 48px above the word's ink bottom, and the Eater Map's first Point hairline
is 26 to 47px down the window. A z-index cannot separate them: the hairlines are
at -1 and the type that has to be hidden is at 0.

**It is the word's own width.** Every block that crosses under the word has ink
39 to 84px narrower than the word, and the Gallery's copy, which stands beside
it, starts 33 to 69px to its right. The `turn` Check asserts that the roof never
reaches the copy. Measure ink and not boxes: a range over block children returns
line boxes, which read 90 to 190px wider than the word.

**Its sides are feathered by measured amounts**, in shares of the cap:

- Right: opaque to the S's outer edge, then gone over 0.12
  (`--front-screen-cut-roof-feather`). The Gallery's frame starts 0.127 past the
  word at 1536x760 and its copy 0.536 at every window. A longer feather smudges
  the frame at 1100x700, 1920x980 and 2560x1311, where the frame starts under the
  word. Feathering back into the word puts the fade in the S's bowl.
- Left: it hangs 0.12 into the Rail's column, whose words stop at least 0.18
  short of the word. It cannot feather inward, because every crosser starts on
  the word's left edge.

**It grows rather than switching on.** Its top edge is a line in the document,
starting 0.04 of the cap above the baseline and rising with the page, so it never
covers the photographs above the word. Switched on whole, it drops a black slab
over them in one frame. At the last port it lets go the same way in reverse. The
fade under the baseline starts one fade-length up and slides down, because the
subheading's cap tops are within 3px of the baseline at rest and would be dimmed
on the first frame. Every ramp is a five-step smoothstep, because a linear one
has a visible start and end.

Its two moving distances are registered, non-inheriting properties on the roof
alone. Written on the root they cost 19ms of style recalculation a step against
0.6ms, at 1536x760.

### Write a scroll-driven animation in longhands

Never write `animation:` followed by `animation-timeline:`. The build's minifier
folds the pair into one shorthand, Chromium drops that declaration, and only
`animation-range` survives. The element then has `animation-name: none` and sits
on its registered initial values, which are the fallback, so nothing on the page
says so. It still works in `astro dev`. To know a timeline is running, read
`getAnimations()` on the served `dist/`.

## The Rail

Three names marking which Showcase the reader is in front of, and the Catalogue
for everything else. There is exactly one Rail and it belongs to the Kernel, so
turning a page moves the highlight and nothing else.

**Where it stands.** `src/pages/portfolio.astro` places it between the Front
Screen and the Gallery, and both regimes need that. Outside the band it is in
flow, a row at the head of the index. In the band it is `position: fixed`, so it
costs no height and does not move across a turn. The `rail` Check compares its
box at the resting places.

**Its column in the band is `--landing-side`**, the margin the composition leaves
and the word stands on. That margin has to stay wider than one rotated line of
the Rail's type, or the names run off the page. The names spread `space-between`,
so `--rail-inset` is exactly where the first and last stand. They are rotated per
item, because rotating the list would reverse their order.

**It needs its `z-index: 1`.** Without it the Rail still paints correctly,
because the Panel has no ground in the band. But `.projects-panel` is positioned
and follows it in tree order, so it is hit-tested first and every link in the
Rail is dead at the Gallery while working at the Eater Map. No screenshot shows
it. The Check asks `document.elementFromPoint` at each entry. 1 is below the
Effect Stack's lowest layer, so the treatment still prints over the Rail.

**It arrives on `--turn`, and is unreachable until then.** The first screen is
not part of the index, so its opacity is `--turn`. `opacity: 0` leaves a box
clickable and focusable, so `rail.ts` sets `data-rail-away` through `onTurn()`
while the Turn is at 0, and the rule is `visibility: hidden`.
`pointer-events: none` would leave three invisible tab stops. A reader with no
scripts gets the Rail at full opacity through `@media (scripting: none)`.

**Which entry is current is derived**: the last Section at or above the reader
that the Rail names. The markup marks the first entry, so the script agrees with
the server at the top of the page. A reader without scripts who opens a deep link
to the Eater Map therefore sees the Gallery's entry marked. That is a known
limit, because every deep link serves the same document (ADR 0001).

**An entry is a route if it has an `href`**, and the fragment names the Section.
A Showcase that is promised but not built is an entry without one, and carries a
visually hidden qualifier for screen readers. There is none today, so the Check's
assertion about them is only a note. `aria-current` goes on the link, where it is
announced. `role="list"` is there because VoiceOver drops list semantics when
`list-style` is `none`.

**Outside the band** the row wraps, because the three names do not fit one line
at 360 or 320. Both gaps are multiples of the type size, so the row scales as one
drawing. `--rail-crown` is clearance for the cut word, which hangs past the Front
Screen's foot and over the Rail.

**The split is the band, not the width.** A wide, short window gets the row. It
scrolls like everything else outside the band, so there is no turn for a pinned
index to stand still across, and a third regime would be a third set of rules. A
pinned index would be wrong there anyway: the Panel's composition is capped by
height and centred, 359px in from the edge at 1440x450, and the Kernel cannot
read that offset. So the Rail and the composition do not share a left edge there,
and the Check compares them only at the stacked window.

**Its words are the one Content file the Editor cannot reach.** The Editor's
Content boundary discovers `src/sections/*` only, so `rail/content.ts` is changed
by hand.

## The page's own type size

`faces.css` sets the root `font-size`, and every measure, gap and glyph on the
page is in rem:

- everywhere: `--type-zoom x --type-ceiling`
- in the band: `--type-zoom x min(--type-ceiling, --type-scale x 100vh)`

**The give-way (`--type-scale`) protects the photograph strip.** The Front Screen
is composed to exactly one screen and the strip is what is left over. At a 16px
rem it is 27px tall at 1440x700, which is not a photograph of anything. So the
type gives way on a short screen instead. The number is measured at the band's
corners and not derived. `carousel` holds it by asserting that the strip clears
`--front-screen-strip-min` at both ends of the band. A smaller rem than needed
only makes the strip larger. A rem that is too big is what fails. It is tuned at
one width, so a very wide, short window gets a smaller strip and never an
overflow.

**`--type-zoom` is how the whole drawing is scaled.** It is outside the `min()`,
because inside it would be another ceiling and could only make type smaller.
There is no per-element width to drag instead: the Front Screen's column is
`width: 100%` inside a `max-width`, and its height is a flex fill, so dragging
either does nothing.

**The zoom and the give-way move together.** Their product is the slope a short
screen gives way along, and it has to stay 0.016: `1.192 x 0.01342`. Pick the
zoom, then set `--type-scale` to 0.016 divided by it. Every window under about
1192px tall then keeps its size to the pixel, and only the ceiling moves. Raising
the zoom alone takes the size from screens with nothing to give: 1.428 against an
unchanged 0.016 cuts a 1920x1080 photograph from 312px to 96px, and `carousel`
refuses it. At the current values there is 90px of slot above the floor at
1440x700.

**In the band a zoom is a redistribution.** Everything with a stated size grows
and the strip pays for it. From a zoom of 1 at 2560x1311, 1.3 took the column
from 432px to 562px and a photograph from 288px wide to 250px. Making the
photographs bigger is a change to the Front Screen's type ladder. Past what the
screen can afford the column overflows the fold. Drag it while looking at the
page; the Editor's `scale everything` toggle does that from a corner drag.

The band query in `faces.css` is a second copy of the one in `FrontScreen.astro`,
and `carousel` is what catches them drifting.

## What a frame costs: a custom property on the root is the whole page

**Changing an inherited custom property restyles every element under it, whether
or not anything reads it.** Chromium's fast path for inherited changes does not
apply to custom properties. One write and one forced flush at 1440x900, on a
document of 1441 elements:

| written | ms |
| --- | --- |
| any custom property on `:root`, even one nothing reads | 11-16 |
| a registered one, `inherits: true` | 17 |
| a registered one, `inherits: false` | 0.1 |
| `color` on `:root` | 1.5 |
| a custom property on `.front-screen` (170 elements) | 0.9 |
| a custom property on `.eater-map` (1009 elements) | 9.4 |

So:

- **Put a number that changes per frame on the smallest box that reads it**, off
  a scroll timeline where it can be.
- **Write nothing on the root while the Catalogue is read, nor on the screen
  PROJECTS leaves on.** Per-scroll root writes inside the Catalogue cost 588ms of
  style recalculation over thirty notches, against 52ms without them. The `turn`
  Check counts the root's style writes across both stretches and requires none.
- **In a scroll handler, read ports from `measured()`**, not from `ports()`,
  `portOf()`, `getComputedStyle` or `getBoundingClientRect`. The Turn has just
  dirtied style, so a live read forces that recalculation mid-frame and the
  frame's own style pass runs it again. `measured()` is refreshed by a
  ResizeObserver on every Section and the document, and by a window resize.

**How `--turn` is written.** It is registered with `inherits: false`. `turn.ts`
writes it on the root, whose own paint reads it, and on each of the body's
top-level boxes. `body > *` derives `--ground`, `--ink` and `--ink-soft`, and
`body * { --turn: inherit }` hands the number down. On each refresh `turn.ts`
sorts the boxes. Those the reader can see during the crossing are written every
frame. The rest, the Eater Map and the Catalogue, which are most of the document,
are written when the Turn reaches an end, when something other than the scroll
moves it, or 150ms after the scroll stops. A write and a flush is 2.5ms, against
14ms on the root, and the first turn runs at 57-60fps instead of 38-42.

Four ways to break that:

- **Declaring anything on `:root` from `--turn`, `--ground` or `--ink`** brings
  the whole-document restyle back, silently.
- **Pinning a subtree does not stop the restyle.** Redeclaring every changing
  property as a constant on the Eater Map measured 15ms against 14. The only
  lever is which element is written.
- **A probe that reads the ground, the ink or the veil has to stand inside a
  top-level box**, not on the root or the body. `effect-stack` appends its probe
  to `.fx`.
- **The sort is geometry**, with a pixel of grace. A Section that later grows
  into the crossing is wrong until the scroll stops, which is one late frame.

`content-visibility: auto` does not help. Chromium keeps such a box rendered
within about a screen and a half of the viewport, and each Section is one screen
from the next. A flush timed in the task that sets it reads 3ms, because the box
starts locked, where a real frame pays 15.

Profiling a turn:

- Keep the pointer off the photograph strip, or the harness times the strip.
- The first turn in a fresh browser stalls about 430ms while the GPU process
  compiles shaders. That is not the page. Measure a second tab or a second turn.

## The shade

`--shade` (0 to 1) darkens everything the dark theme's first screen treats as
background. `.kernel-shade` is a fixed layer of `--dark`, and its opacity is
`--shade x (1 - --turn)`.

- **Dark theme only, as a rule and not a value.** Over white, 0.5 is `#808080`. A
  per-theme value could be dragged back into grey, and the rule cannot.
- **What it covers is a z-index.** It stands at 5, the same as
  `--front-screen-type-z`, and tree order puts the type over it. Below it are the
  ground, the corner pictures (-1), the Rail (1), and `paper` (2) and `halftone`
  (4) with their filters.
- **It is a layer and not a change to `--paper`.** `paper` and `halftone` blend
  against what is beneath them, so darkening the paper alone would leave the
  texture brighter relative to it.
- **It ends on `--turn`, never on a length**, so there is no edge to scroll past.
- **`pointer-events: none` is required**, or every link on the page dies.
- `position: fixed` is safe here because the shade has no blending children. It
  is not safe on `.fx`.

It moves what is painted and not `--ground`, so the Front Screen's soft greys,
which are mixed towards `#131211`, gain contrast as it rises. Over white they
would wash out, so a light-theme shade would first need the shaded ground
published as a colour of its own.

The `ground` Check reads the ground's colour and not a screenshot, so no paint
layer over the page can fail it. That includes this one.

## The Moonlight

One cool light over the dark theme's first screen, cast from just inside the
top-right corner and breathing. The plate and the eye stand in it as lit things,
and the car hangs in it as a silhouette. `corners.css` draws it,
`tokens/moonlight.css` is its twelve numbers, and it is `kernel-moonlight` in the
Editor. The light theme takes none of it, as a rule and not a value, for the
shade's reason.

**It is drawn inside `.kernel-corners`, under the pictures.** The band is a
stacking context, so the car's blend reaches only what that band painted before
it. A light beside the shade would be invisible to the car. The light scrolls off
with the pictures and needs no term in `--turn`.

**The band paints `var(--ground)`, and that is for the car.** Over a transparent
backdrop `multiply` does nothing, and the car would show as its pale print
wherever the light does not reach. The canvas behind is already that colour, so
nothing else changes.

**The car is cut out of the light by `multiply`.** In the dark theme
`--car-opacity` (0.55) is how deep the cut goes and not how strong a print shows.
The car keeps its dark ladder. It has no moonlit ladder and must not get one.

**The plate and the eye are their moonlit ladders.**
`design/plate/build-plate.py` bakes `<stem>-moonlit-<width>.webp`: graded from
black to the light's own colour with a black point under it, then relit, with the
picture's luma as a height field and a stated light direction. In the dark theme the Kernel draws that file
as the picture, with `normal` blending and its blacks left black, and draws
nothing else of either. Neither has a dark ladder.

Two treatments fail here:

- A faded grey print over the lit ground. As the ground brightens, the print
  loses contrast and the whole picture just goes whiter.
- The moonlit ladder screened over that print. The print already stands above the
  sky, so the eye's lattice glows like a radiograph however dim the light is.

The black point (0.08 on the plate, 0.2 on the eye) holds the mast's interior at
black while its members stay lit, which the contrast curve cannot do alone.
Measured at 1536x760 after the shade, of 255: the mast is 4 at its top and 17 at
its middle over a sky of 18. The plate's shadowed stone is 5 and its lit stone
13. At the bottom of a breath the plate is 8 to 11 over a ground of 7, and the
eye is at the sky's level.

**The throw.** Baked normals know which way a face turns and not how far it is
from the moon. So the two lit layers are masked by a second falloff from the same
centre, wider than the sky's (`--moonlight-throw`) and with a floor
(`--moonlight-throw-floor`). It is live, so moving the moon moves it.

**The breath is one animation, on the band.** It carries `--moonlight-swell`,
which is registered `inherits: true` and read by the sky and both lit layers. An
animation per layer would drift apart after a theme flip. `--moonlight-breathe`
at `0s` holds the light at full. What animates is opacity, so the breath is a
composite and not a repaint. `--moonlight-breathe-floor` is 0.3: the pictures are
their light, so a floor of 0.1 takes them away between swells, and at 0.6 the
breath cannot be seen.

**A reduced-motion rule needs the selector of the rule that starts the
animation**, `:root[data-theme='dark'] .kernel-corners`. A bare `.kernel-corners`
loses the cascade and does nothing.

**The foot is masked whatever `--moonlight-reach` says.** The last quarter of the
band dissolves the layer, so no reach can leave a line at the foot. At 1.6 the
last 30px carry 1 of 255. On a portrait phone the light is nearly uniform across
the top of the screen, because the reach is wider than the page.

**Where the numbers came from.** The colour was measured off a reference clip, as
an added light of about 22, 30, 42 of 255 over a ground of 8. The strength (0.4)
is about half the reference's, by the author's eye, and the reference is no
longer the target.

Which lever is which:

- `--moonlight-strength` is the sky. The shade stands over it, so half of what it
  asks for reaches the screen at the shipped 0.5.
- `--moonlight-plate` and `--moonlight-eye` are how much of each picture shows,
  and stop at 1.
- What the light does to a picture (its colour, exposure, relief, glint) is the
  two Moonlight blocks of `design/bake/plate/recipe.json`. It moves nothing until
  the Bake has run. A picture that has to be brighter than its Token at 1 needs a
  higher `HIGHLIGHT` or `EXPOSURE_TARGET` there.
- The Editor's slider for a percentage runs to four times the value, so type
  `--moonlight-y` to move the light further than that.

The carousel's photographs are untouched, by decision. There is no Check on the
light itself, because its failures are visible. A missing moonlit file is the
`assets` Check's.

## The Stars

The night sky behind the Moonlight: a star field, 28 twinkling stars and three
meteors. `.stars` is the first child of the corner band, so the light veils it,
the car is cut out of it, and the plate and the eye stand in front.
`tokens/stars.css` is `kernel-stars`. Dark only, by `display: none`, and
`stars.ts` paints nothing until the theme is dark.

- **It is masked by the pictures' own alpha**, not only drawn under them. The
  plate and the eye fade to `--moonlight-breathe-floor`, and a star behind the
  dome would show through. The mask takes each picture's file at the geometry its
  layer is drawn at, so a change to a picture's position has to be made in
  `stars.css` as well. `--eye-column` is declared on the band so both read one
  line.
- The mask also clears the glare round the moon (`--stars-clear`) and dissolves
  the foot from 68% of the band, so there is no line to scroll past.
- **One sky.** Every star is placed from a fixed seed in a 1600x900 sky laid on
  like `cover`, so a reload, a resize and a phone show the same constellations. A
  star's radius follows only the square root of the scale, clamped.
- **Drawn once, never per frame**: one canvas, density capped at 2, repainted
  when the band's size or the density changes. What moves is opacity and
  transform. The twinkle's keyframes are constants and each star's brightness is
  its colour's alpha, so they run on the compositor.
- **It breathes against the moon**, losing `--stars-moon-dim` at the top of each
  swell, on the Moonlight's clock.
- Reduced motion keeps the sky and stops the twinkle and the meteors, with the
  selectors that start them.
- Canvas stars are drawn near full alpha, because the shade halves them and the
  halftone's dots eat faint ones. To judge the drawing, hide `.kernel-shade`,
  `.fx` and the band's other children.
- **No Milky Way, by decision.** Under the shade and the halftone it read as a
  flat grey stripe.

## The corner pictures

Three baked photographs behind the opening composition, all scaled to `--fold`.

| | stands | sized by | crop |
| --- | --- | --- | --- |
| plate | bottom-left, from the page's edge | `--plate-fill` of the fold less `--plate-y` | the foot |
| car | top-right, from the page's edge | `--car-fill` of the fold | the top |
| eye | beside the photograph strip | `--eye-fill` of the fold | the foot |

**`corners.ts` restates numbers it has to agree with.** Each picture's `fill` is
its `--<stem>-fill` Token and `max` is the 2400px ceiling on its width. `RUNGS`
is `OUT_WIDTHS` in `build-plate.py`. A drift picks the wrong rung, silently.

**Which files.** Four widths each. The plate and the eye have a light and a
moonlit ladder, the car a light and a dark one, and only the theme on screen is
fetched.

- A missing dark rung is not an error. The generator writes no dark ladder while
  dark's grade matches light's, so `corners.ts` retries the light rung once. The
  `assets` Check forgives that and nothing else. Only the car takes this path.
- A moonlit rung has no fallback, because the generator writes all of them or
  none.
- A picture whose whole ladder is missing is asked for again on every resize and
  theme flip. That is deliberate: remembering the failure would also remember a
  network blip.
- Save-Data and 2G connections get no pictures.

`LADDER_BASE` is the only line in `src/` that knows where the files are. The
build does not produce them; `scripts/assemble-dist.mjs` lays them into `dist/`.

**`--eye-x` is a gap and not a distance from the page's edge.** It runs from the
left edge of the Front Screen's column, which is the first photograph's, to the
picture's own left edge. The strip is in a centred column, so a picture anchored
to the window drifts from it by half a pixel per pixel of width. At this opacity
nobody notices.

- `corners.css` restates `--front-screen-measure` and `--front-screen-side` on
  the band to find that column, since the Kernel may not read a Section. They are
  not Tokens on purpose: a second draggable copy would come to disagree. The
  `carousel` Check measures the gap on the page, so either one drifting fails.
- It uses `--page-across` and never a percentage. A percentage in
  `background-position` is a share of the box less the image, so it would move
  with `--eye-w`, and so with the window's height.
- On a phone the column's edge is floored at the page's margin and the gap
  carries most of the picture off the right. That is accepted.

**The lift.** The band is one fold tall and the Gallery rests a little short of
one fold down, so the foot of the first screen's sky would still show at the
Gallery's port, 93px of it at 1440x900. `.kernel-lift` carries the band off
slightly faster than the page across the first turn, on a scroll timeline ending
at `--landing-from`. It is a box of its own because the band already runs the
breath. Without scroll timelines, or below the band, it does nothing.

**There is no hold on the type while the pictures load.** Delaying the Front
Screen's reveal until the plate it is printed on arrives would need
`mountCorners()` to say when pictures are outstanding, and it does not.

## The Effect Stack's one invariant

**`.fx` must not declare `z-index`, `isolation`, `mask`, `filter`, `opacity` or
anything else that makes it a stacking context.** An isolated group hands every
blending child a transparent backdrop, so the layers stop blending and start
painting. The symptom is a flat grey wash that reads as the strengths being too
high. Before touching a strength, measure a bare patch of paper: it should be
exactly `#fff`, and with a z-index in it measured 182 of 255 under the film
alone. The same goes for the body, which has to stay `position: relative` and
must not become a stacking context. `scripts/check-source.mjs` fails the build on
both.

A z-index on a layer is safe. They are even, 2 to 18, so content excluded from
the stack has an odd one to stand on between any two. `.fx` is last in the body
and paints over the Sections by order alone.

### The nine layers

Each is inert until named in `<html data-fx>`. The Shell lights `halftone paper`.

| layer | what its Tokens draw |
| --- | --- |
| `paper` | a 512px tile drawn at `--fx-paper-size`, through a filter (invert, lift, contrast) |
| `halftone` | a dot screen: pitch, dot as a share of the pitch, angle |
| `film` | a scratched frame sized by `--fx-film-scale` against what would cover `--fx-band`, and repeated, through the same kind of filter; its strength is halved up to 700px wide |
| `grain` | a noise tile drawn at boot, jumping between eight positions; `--fx-grain-fps` is the real frame rate |
| `grille` | phosphor stripes; the pitch is a triad |
| `scan` | scan lines and a flicker |
| `roll` | a light bar travelling up, `--fx-roll-period` |
| `tube` | rounded corners and an inner shadow |
| `vignette` | darkening from `--fx-vignette-start` outward |

Film, paper and halftone are stated again for the dark theme, because a texture
over black is a different picture.

- `--fx-band` is one screen and is only what the film is scaled against. It is
  not the stack's height.
- The grain tile is drawn at boot and only if `grain` is lit then. Switching it
  on later leaves it with no tile unless something redraws it.
- `tube` and `vignette` frame the stack's box and not the screen. Framing the
  screen would need `position: fixed`, which is a stacking context.

### It leaves with the Turn, and stops where nobody can see it

**The veil ends the stack, not a length.** `--fx-veil` runs 1 to 0 between
`--fx-veil-from` and `--fx-veil-to` on `--turn`, so the treatment goes out with
the paper and there is no seam. It is derived on `.fx` and not on the root, for
the restyle cost above. It is a mask on each layer, never an `opacity` or a mask
on `.fx`. A mask on a blending layer is applied before the blend and is harmless.

**The box stops at the last pixel the veil can be open over:**

`height: calc(var(--turn-span) * var(--fx-veil-to) + 100lvh - var(--fx-y))`

At the document's full height a phone is asked for textures its compositor cannot
allocate, and a layer it cannot allocate loses tiles: words and photographs
vanish and leave their gaps. On a Pixel 7:

| | full document | now |
| --- | --- | --- |
| stack | 4297 css px | 1859 |
| halftone | 16,921 device px | 4,995 |
| paper, which carries the `filter` | 11,280 device px | 4,880 |

`MAX_TEXTURE_SIZE` on that hardware is 4096 or 8192. One screen tall is the
opposite mistake: a seam at the fold with the next Section untreated.

- `100lvh` and not `--fold`. `--fold` is `100svh`, a phone with its URL bar
  shown, so the stack would come up one bar short when the bar hides.
- With no script `--turn-span` is unset, the declaration is invalid, `height` is
  `auto`, and `bottom: 0` stretches the stack over the document. That is right
  for a reader whose veil never closes, and it is why there is no `@supports`.
- `bottom: 0` means the document's foot only because `ground.css` positions the
  body.
- `--fx-fade` is a share of the layer, so it follows this height. It is 0 today.
- Promoting the Front Screen's blocks onto their own layers on touch screens
  (`FrontScreen.astro`) is a separate fix for the same symptom. Keep both.

**The halftone is oversized by exactly what its rotation needs.** A box `W` by
`H` turned by `t` needs `W|cos t| + H|sin t|` across and `W|sin t| + H|cos t|`
down. A flat 150% is the arithmetic for a square: at 11 degrees over a tall stack
it missed a corner by 317px and was half as tall again as it needed to be. Each
axis takes its own measure as a percentage and the other as a length. The stack's
height is therefore named on `:root`, with `--fx-height-safe` beside it, because
the halftone needs a size even when `--turn-span` is unset. Too big is safe
there, and absent is not.

Changing the stack's height moves the phase of the halftone's dots, by up to 31
of 255 in a screenshot diff. That is the same screen shifted and not a
regression. The Panel's recording is a playing video and also differs between any
two shots.

The `effect-stack` Check sweeps three windows. Wherever any veil is left the
stack has to cover the window, its foot may be no more than one sweep step past
the last place the veil is open, and the halftone has to reach the stack's
corners. It reads the veil through a probe's `opacity` and not `--turn-span`, so
it asserts the requirement and not the mechanism.

## A Section mounts when the browser is idle

`mountSections` queues every Section behind `requestIdleCallback`, one per
callback. The `IntersectionObserver`, at half a screen's margin, is the deadline
for a reader who gets there first.

**The observer alone is wrong.** The second Section is one page turn away, so
"approaching" is the middle of the reader's first turn. Mounting the Eater Map
there is a task of 100-230ms at 1536x760, and a Section that grows as it mounts
moves the port the ease is flying to.

**The queue waits for the page's opening to finish, because idle is not still.**
The Front Screen's reveal runs 2.6s, mostly on properties Chromium animates on
the main thread, and `requestIdleCallback` fires in the gaps between those
frames. A mount there froze the reveal for 190-250ms at 1600x900, and for over a
second at 4x CPU throttling. `whenOpened` waits for every finite animation on the
document's clock that is running at boot. The Moonlight's breath is infinite and
scroll-driven animations use another clock, so neither counts.

- `OPENING_BY` (4s) and `IDLE_BY` (2s) are deadlines and not delays: a page that
  never goes still or idle must still mount.
- A reader who turns the page during the opening gets the mid-turn mount back.
  That is the accepted price.

The in-app browser pane never delivers an `IntersectionObserver` entry, and
animations never tick there. It mounts Sections only because of the queue and its
deadlines, so do not trust it for anything about motion.

## The build fingerprints anything it can see

The fonts and the Effect Stack's textures are referenced from CSS `url()`, so
Vite emits them into `/_astro/` under a content hash, cached immutably.

**The corner pictures are not fingerprinted**, because their URLs are built in
script. They carry `?v=<LADDER_VERSION>` and are cached for a day, so
`LADDER_VERSION` in `corners.ts` has to be bumped in the same commit as a
re-bake. `build-plate.py` prints the value.
