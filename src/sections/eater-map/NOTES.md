# The Eater Map Section

The Portfolio's third Section and third resting place: the Showcase for the
Eater restaurant map. In the band it is one screen of three standing blocks:

- **Left:** the masthead PROJECTS, a four-line serif project title under it, and
  the copy at the foot of the column.
- **Middle:** the **Exploded View**. The Slab stands turned in a parallel
  projection, and five of the Eater app's own surfaces, on three Cards, rise off
  it together.
- **Right:** four numbered Points, each joined by a leader line to the part it
  names.

Below 1100px wide the same drawing lies flat and full-bleed with the Points as a
list under it.

**The Slab does not move.** Its attitude, projection, size and thickness are
constants at both ends of the Lift. Only the Cards move. Do not multiply an angle
or the Slab's depth by the playhead.

## How it is put together

**The markup rests in the raised state** (`--eater-map-lift: 1`), and the Lift
animates from down towards it. So a reader whose scripts never arrived, and a
reader who asked for reduced motion, get the finished Exploded View for nothing.
Never hide something in CSS and uncover it from the Timeline: the scriptless
reader gets a hole, and the Check fails it.

A script is needed only for what a stylesheet cannot make: the thickness of
every solid, the blurred copies of the map behind the Cards' glass, the leader
lines, the measured title sizes, the Lift and the Drop. Without one a reader
loses drawing conventions and no claims.

`timeline.ts` is the only mount point. It mounts the title, the stage, the glass,
the leader lines, the assembly, the redraw and the Drop. `mountTitle` runs first,
before the guard that returns when the plane or Cards are missing.

**Export a Timeline that moves something, or none.** An empty Timeline has no
duration, so `progress(0.25)` reads back 0. The `moments` Check then fails twice,
and the first failure looks like a broken `hold()`. `mountLift` returns nothing
when there is nothing to lift.

The grid is twelve columns and **one row, `minmax(0, 1fr)`**. A bare `1fr` floors
at min-content and pushes the Section past the fold. The writing is columns 1-4
(head start-aligned, copy end-aligned, in the same cell), the stage 5-10, the
Points 11-12.

"Stage" means two things here. `.eater-map__stage` is a grid area; `stage.ts` is
the boundary between the two renderers of the Slab.

## The plane, and the one piece of arithmetic it turns on

Everything on the plane is drawn at

```
the Slab's drawn width  /  393, the width of the phone Eater was captured at
```

`slab.ts` holds the capture's geometry, and the composition takes it from there:
393x852 (the file is 786x1704, proportion 2.17). The Cards carry the app's own
frozen pixel sizes, off the same phone: search 369x48, results 369x112, lines 369x54,
details 393x390. At any other scale a Card is a sticker over a map of the wrong size. The
scale is a `transform` and never a width, because a width reflows the vendored
markup.

`calc()` cannot divide one length by another. `tan(atan2(a, b))` is `a / b`, and
it is the only way to get a unitless ratio of two lengths in a stylesheet.
`@supports` leaves the constant 0.72 for an engine without those functions.

**The Check reads the scale at two windows because of that constant.** At
1440x900 the derived answer is 0.7185 (Slab 282.36px wide), so a Check there
passes with the derivation deleted. At 1100x700 it is 0.5588.

**The Check takes the plane's `transform` off for that read.** The
`getBoundingClientRect` of a turned box is the bounding box of the projected quad,
not the box's width. Reading `--eater-map-app-scale` instead would only ask the
composition to confirm its own arithmetic.

### The Slab's size

Its height is the stage's height times `--eater-map-slab-fill`; its width follows
from the capture's proportion. It is also capped by the width of the stage. A
`w x tall·w` rectangle turned by the swing `s` spans

```
w · (cos s + tall · sin s)
```

across the screen (the tilt leaves x alone), so the height that fits a stage `W`
wide is `tall · W` over that bracket. Without the cap the outline is 599px in
528px of room at 1100x700, and runs under the writing and the Points. It is a
`max-height`, not a width, so the aspect ratio survives.

**An element is not its own container.** A `cqw` on the Slab's own rule resolves
against the stage. The cap uses that deliberately; everything else on the plane
puts its `cqw` on a descendant of the Slab.

**A Card's `-x` and `-y` are both shares of the Slab's width**, because `top` is
written in `cqw` and not as a percentage. That is why `--eater-map-card-details-y`
is 1.1756. `--eater-map-card-scale` multiplies the derived scale; 1 is life size.

The plane is not clipped. Cards overhang it by design, and `overflow` is a
grouping property (below).

## The Lift, and the boxes it needs

```
.eater-map__stage              grid area, container
  .eater-map__slab             the size; container for the plane
    .eater-map__plane          the one projection and the one rotation
      the Slab's edge slices   24, built by the DOM stage
      .eater-map__still        the captured map
      .eater-cards             host of the vendored stylesheet
        .eater-map__card       place, rise, drift, scale
          .eater-map__stack    one per glass surface: its side
            .eater-map__side   the pane's body
            .eater-map__film   24 slices of highlight
          .eater-map__face     flat; the copies of the map and the content
            .eater-map__glass  one blurred copy per glass surface
            .eater-map__surface   display: contents; the vendored root
            .eater-map__hang   search Card only; the results dropdown
```

Two rules force the boxes apart:

- **A grouping property flattens `preserve-3d`, silently.** `overflow` other than
  `visible`, `opacity` below 1, `filter`, `mask`, `contain` and `container-type`
  all do it: the computed value still says `preserve-3d` and the depth is gone.
  The shipped drawing is flat (next section), but two Variants restore the 3D
  chain, so keep these off the plane, the host and the Cards.
- **An element is not its own container**, so the box that sets the size cannot
  also be the one that spends `cqw`.

A Card's transform is `translate(…) scale(…)` with the translate first, so its
distances are in the plane's units and not the Card's.

`.eater-map__face` must stay `flat`. If a Card is ever `preserve-3d` again, the
copy of the map and the content are both at `z: 0`, `z-index` stops deciding
between them, and the two interleave.

**The numbers.** `--eater-map-rise` is 0.3 of the Slab's width. The depths are
search 1, lines 0.94, details 0.88, so the three rises agree within 12%. The
Check allows 20% and requires the order. Spread the depths and the drawing reads
as three objects at three heights; make them equal and it reads as one raised
plate. Each Card drifts by its own `-slide-x` and `-slide-y`; one gap multiplied
by depth would only translate the whole stack.

## The drawing is flat, and a parallel projection is why it can be

The projection is `rotateX(52deg) rotateZ(33deg)` with **no `perspective()`**.
Under a parallel projection a depth is an offset in the plane, so it can be
written out. A depth `d` behind the plane lands at

```
x = -d · tan(tilt) · sin(swing)
y = -d · tan(tilt) · cos(swing)
```

`--eater-map-depth-x` and `-y` hold those two magnitudes (0.6971 and 1.0734 at the
shipped angles, which are also the fallbacks). Nothing in the composition carries
a `translateZ`.

**Do not put `preserve-3d` or a `translateZ` back.** The browser rasterises an
element in a 3D context square and then resamples it, and the app's text goes
soft. It is the whole chain or nothing: one `translateZ` left anywhere keeps it a
3D scene. Measured at 1600x900, DPR 2, on the details paragraph, as mean
|Laplacian| over standard deviation:

| what is flat | sharpness |
| --- | --- |
| nothing | 0.869 |
| the Cards, with the plane still 3D | 0.862 |
| the whole chain | 1.043 |

The drawing does not move between them. Card rects match to three decimals; the
details Card is 484.665 x 294.390 at 516.254, 341.340 in both.

A flat parent has no depth sort, so `extrude` inserts slices deepest first.

`projection-perspective` and `projection-collage` restore `preserve-3d` and
restate the rise. They cannot restore a slice's depth, which is in inline style.

The Slab's bottom wall projects to `thickness · sin(52deg)` of its width: 6.7px at
1440x900 and 11.3px at 2560x1440.

## Glass cannot be carried off a surface, so the map is carried instead

Each glass surface has its own blurred copy of the Slab behind it (`glass.ts`):
blur 26px in capture pixels, brighten 1.32, saturate 1.05. The brighten is there
because a dark map behind a dark surface reads as a hole.

**Do not go back to `backdrop-filter`.** In a turned 3D context Chromium hands it
an empty backdrop and it does nothing, silently, from the first degree of tilt.
In the flat drawing it works, and costs the text its sharpness (below).

- **The copy is offset by the Card's resting place and never by its drift.** That
  is what makes the map slide under a rising Card, and what lines every copy up
  with the map below the band.
- **One backdrop per surface, never one per Card.** There are five: `.search`,
  `.offline-button` and `.results-shell` on the search Card, `.lines-dock`,
  `.details-panel`. One box round the search pair welds two pills with an 8px gap
  into one component the app does not have.
- **The app's own `backdrop-filter`s are turned off by name everywhere**
  (`--glass-filter`, `--glass-filter-heavy`, `--glass-filter-fine`). They add a
  second frost and a render surface each. At 1600x900, DPR 1, the text's sharpness
  is 1.357 with them and 2.142 without.
- Below the band the copies give the same picture. A scriptless reader gets the
  app's plain translucency, which works because the Cards are dark.

**Every offset and radius is measured, never typed.** The markup is rendered into
an offscreen ruler at its natural size. A rect read on the plane comes back
projected, and a radius typed here is a second opinion about a number the export
holds. A pill states `999px`; `fitRadii` clamps it the way a browser does, to 24.

**It is measured once**, because the Cards are frozen to the window they were
exported at. Everything that does change is a CSS expression `glass.ts` writes.

**Divide by the boost.** The copy's size, offsets and blur divide by
`--eater-map-card-scale`, or a boosted Card shows a bigger map than the one beside
it. At a boost of 1 the missing division is invisible, so the Check applies 1.1
for one read. `scale()` leaves Z alone, which is why `Solid` carries `filletBack`
apart from `fillet`.

### The results dropdown

It is the search Card's third glass surface, not a fifth part. A part is a
component a Point names; the dropdown is what the search bar in Point 01 does.
So: three Cards, four parts, five surfaces. It is a second vendored root inside
the same Card, so the two share one `scale()`.

`.eater-map__hang` is a real box, unlike `.eater-map__surface`, because the
collector writes `margin: 0 !important` on every vendored root and the gap has to
go on something that rule cannot reach.

**The clearance is derived from the thickness and the tilt.** A wall of thickness
`t` projects down-screen by `t · sin(tilt)`; a gap `g` along the plane projects by
`g · cos(tilt)`. So the dropdown clears the bar's edge when `g > t · tan(tilt)`,
which is about 8 plane-px at 0.016 and 52deg. `EaterMap.astro` spends twice that,
because at exactly the minimum the two are a hairline apart. Write it from the two
Tokens and never as a number, or a change to either walks the edge back into the
bar. Below the band nothing projects, and the gap is the app's own 8px.

No Check asserts the clearance, since that would recompute the page's own
arithmetic. The Check asserts that no two surfaces overlap on the plane, at both
ends of the Lift.

This is the one length in a Card that is not frozen. The ruler is given a
clearance of 0, and a hung surface's top is written as
`<px> + var(--eater-map-results-clear)`. Measured instead, the dropdown would
slide out from under its glass when somebody dragged the thickness.

**Restate the row cap as the app's variable, never as a height.** The app sets
`--mobile-search-visible-results` inline on the root, and the collector strips a
root's inline style. Without the restatement on `.eater-map__hang` (2, read from
`cards.json`) the panel falls back to 4 rows and overflows its host box silently.

**Nothing in a Card scrolls.** The app scrolls the dropdown, the stations strip, the
write-ups and the row of buttons, and holds each scroll where it is, so a finger on its
way down the page would move the app's words and not the page. `cards.ts` refuses the
dropdown the pointer, inline, because `cards.css` gives it `pointer-events: auto`.
`cards-shape.css` hides the overflow of the rest, which leaves their text selectable.
Never write an inline style on the strip's `.row`: it has one of the app's own, which
draws the fade under the arrow, and the parser keeps only the first.

### What the Cards are painted with

They arrive in the app's own dark theme. **Below the band they keep it**: the drawing is
the app's screen, so it wears the app's paint, its hairlines and its shadows, and the
copies of the map use the app's own frost (blur 30px, saturate 1.6, no brighten). **In
the band only the glass is restated**: four thinner tints, so the map comes through a
raised Card, and no rims or shadows, which would draw a line where a face meets its side.

`.eater-map__card` sets only variables that `cards.css` already publishes, and the Check
asserts that each name exists there. Set them on the Card and not on the host, where they
would tie with the host's own rule. `-glass-float` is the details sheet and the strip,
and is almost nothing, so their words sit on blurred map. Shadows that `cards.css` writes
as literals stay.

### A shape is the one thing a variable cannot carry

`border-radius` does not inherit, a scoped selector cannot reach markup that
arrives through `set:html`, and `:global()` fails `check-source.mjs`. So shape
rules are plain unscoped stylesheets: `cards-shape.css` (the details sheet's
foot), `cards-anchor.css` (the leader lines' ends) and `cards-drop.css` (a
component's travel). Three rules for all of them:

1. **Never write inside `assets/cards/`.** It is generated.
2. **Never name the `svelte-…` hash.** It is a build's fingerprint. The export's
   rules are (0,3,0), so reach (0,4,0) from real handles.
3. **Select only through `.eater-cards`, `.eater-map__face`,
   `.eater-map__surface` and `.eater-map__hang`.** Those are the ruler's only
   ancestors. A rule anchored on `.eater-map__card` applies to the page and not to
   the ruler, so the surface rounds while its backdrop and edge stay square.
   Deepening the ruler is not the fix: the Card carries the plane's scale, so a
   clone measured inside one comes back scaled.

The details sheet's square foot is the export's default, `var(--r-sheet)
var(--r-sheet) 0 0`. The zeroes are in the rule, so **overriding `--r-sheet` does
nothing**; restate the `border-radius`. The Check requires four non-zero corners
on every glass surface, so re-vendoring a surface that is meant to be square will
fail and needs a decision.

## The assembly

The Lift's Timeline also brings the rest of the screen on. At progress 0 there is
no grid, no title, no copy and no Points; the masthead and the map are there
throughout. `assemble.ts` lays it out, as shares of the Timeline:

| what | from | to |
| --- | --- | --- |
| the grid's verticals | 0 | 0.34 |
| the Points' hairlines | 0.05 | 0.485 |
| the title's lines | 0.03 | 0.405 |
| the copy's rule, then the copy | 0.02 | 0.48 |
| the Points' rows, then their icons | 0.08 | 0.57 |
| the four parts: offline, search, lines, details, 0.1 apart | 0.2 | 1 |
| the leader lines, in the same order | 0.24 | 0.8 |

The parts leave from the top of the map down. Every piece moves up the screen, so in this
order none covers another: the sheet before the strip slides over it, and so do the search
results over the Offline button. The Offline button is
drawn on the search Card and has a lift of its own, `--eater-map-offline-lift`, which
`timeline.ts` writes on the Card because a re-glass rebuilds the button's boxes.

Each leader line draws while its Card is climbing; its tip pops as it lands and a
ring goes out from it.

**The rule it is built round: nothing a rule is drawn from may move.** The leader
lines are read off live layout, so a row, a hook, an anchor, a Card or the plane
that the assembly moved would drag a line with it. It uses only clips, dashes,
opacity, a scale about a dot's own centre, and translates on the number, title and
figure inside a row. The row's accent rule is not touched.

- **Nothing in the stage goes to opacity 0**, and the map is untouched
  throughout. The author removed both a veil and a scan line over it.
- It is gated by `data-eater-map-assembling`, present only while progress is under
  1 and the drawing is not collapsed. The collapsed drawing rests at progress 0,
  so without the second half its text would be hidden.
- Properties are written on the leaves and never on the Section's root (see "What
  the Lift costs a frame").
- The rules use `pathLength="1"`, because the Lift changes their real length every
  frame. The dash gap is twice the dash, so no round cap is left at the far end.
- `assemble()` runs after `mountLeaders()`, because a shoulder's timing is read
  off the rule's own points.
- The ring is `display: none` outside the assembly.

`--eater-map-lift-time`, `--eater-map-assemble-rise` and `--eater-map-ping-reach`
are the author's. The track positions are choreography and not Tokens.

## What drives the Lift

The Timeline is always paused. A linear transport tween moves its playhead, and
each track carries its own ease (the Cards' is `back.out(1.35)`). Do not ease the
transport: one curve over every track squashes the early ones into a blink. A turn
back plays the same choreography in reverse at `LEAVING`, half the time, and a
retargeted transport takes time in proportion to the distance left.

**The transport yields when the progress is not the one it wrote.** `hold()`
disables ScrollTriggers and does not stop a tween already running. No Check
catches that guard being removed: `settle()` waits for the network to go quiet,
which outlasts a whole Lift. It protects the Editor, where the author can scrub
within a second of arriving. `drive()` must reset `wrote`, or a Lift that yielded
once never runs again.

**The trigger starts 2px above the port.** ScrollTrigger's `isActive` is
`0 < progress < 1`, so a trigger starting exactly at the resting place never fires
for a reader standing on it, and the page turn stops there to the pixel.

**`arrived()` compares the live scroll, and both comparisons are strict.**
`isActive` is stale inside `onRefresh`, which `release()` relies on to put the
drawing back. `>=` disagrees with ScrollTrigger at `scroll === start`, and the
leaving toggle arrives at exactly that position about half the time, so a turn
back would sometimes run on to 1. It looks like a flaky reversal.

The final `drive(arrived(trigger))` at mount covers a deep link.

**Reduced motion** builds the Timeline, puts it at the end its regime wants,
registers it so the Editor can scrub it, and creates no trigger. A `resize`
listener re-places it.

## The Drop, and why leaving a piece is not what puts it back

Hovering a Card lowers the whole Card back onto the Slab. Hovering a Point lowers
only the component that Point names. Everything else stays where it is.

`timeline.ts` owns `--eater-map-card-lift`; `drop.ts` owns
`--eater-map-card-drop` and `--eater-map-part-drop`. The stylesheets compose them:

```css
--eater-map-card-held: calc(var(--eater-map-card-lift) * (1 - var(--eater-map-card-drop)));
--eater-map-part-fall: calc(
  (var(--eater-map-card-lift) - var(--eater-map-part-lift) * (1 - var(--eater-map-part-drop))) *
    (1 - var(--eater-map-card-drop))
);
```

The rise and both slides are terms of `held`, so a lowered piece rests exactly
where the Lift's near end puts it. **Do not drive one property from both
modules**: whichever writes last wins, and hovering during the Lift breaks
silently. `--eater-map-card-rise` and the two drifts keep their names because the
Check and two Variants use them.

**A piece does not go back up on `pointerleave`.** It lowers out from under the
cursor, so it would rise, be hovered again and flicker under a pointer nobody is
moving. It stays down while the pointer is inside the footprint it covered when
raised. `standing()` reads that with the drop taken off, fresh at each choice. An
axis-aligned box is right here, because it is bigger than the Card and errs
towards staying down.

- **Mouse pointers only, asked of the event.** A finger dragging the page would
  lower everything it crossed. `(hover: hover)` answers once and gets a laptop
  with a touchscreen wrong.
- **A component is three separate boxes**: the surface, its backdrop and its edge
  stack, all tagged `data-eater-map-part`. Look them up each time, because
  re-glassing rebuilds two of them. The body is inside the stack and is not
  tagged, or it would fall twice.
- A component travels `-held · d · reach / card-total`, in the Card's own units.
- `data-eater-map-point` is on the `<li>`; the hook cannot be hovered. `cardOf` is
  the fallback for a part with no elements.
- `choose()` asks `collapsed()`, so a piece cannot hold a drop across the
  breakpoint. Ask it only after `next === chosen`, because it forces a style
  recalc.
- Reduced motion still gets the Drop, with no tween, so `mountDrop` is called
  above that branch.

`--eater-map-drop-time` is the only Token it has.

### Paint order

```
z-index = lift · (1 - max(drop, sunk)) · rise · depth · 10000
```

The Cards lie in parallel planes, so whichever is higher covers the other and the
formula is exact. It is multiplied because `z-index` is an integer. Ties fall back
to document order, which is the app's, and the plane's transform contains it all.
Without it a lowered Card is painted over one still raised above it.

`--eater-map-card-sunk` is the deepest component drop on the Card, needed because
a Card is one stacking context. Inside a Card, `translate` makes
`.eater-map__hang` a stacking context too, and the app stands its dropdown at 12
over the topbar's 10. So `glass.ts` reads each surface's level in the ruler and
sets it on the backdrop, the edge and the hang box.

### Where the pieces lie on the map

The flat places are the app's own, off the phone the Cards were taken from: `x` and `y`
in `assets/cards/cards.json` over 393. **The Check compares the two below the band**, so
a re-vendoring that moves a surface fails until the Tokens follow. A raised Card shows
`y + slide-y`, so change both together to keep the raised drawing where it is. `-y` also
decides which piece of map the glass carries.

On the phone the strip lies 8px above the sheet. Raised, it slides across as far as the
sheet does and 0.027 less far down, so the two stay a pair with a narrow gap. The author
found them too far apart when the strip slid up on its own.

## The leader lines, and why a stylesheet cannot draw one

The four parts are `search` and `offline` (both on the search Card), `lines` and
`details`. The Slab is not a part. The Content schema fails the build if a part
has no Point or two Points name one.

Where a projected corner lands is known only to the compositor, so a script draws
these. A scriptless reader loses them, and the overlay is `aria-hidden`.

### The anchor

**Each part carries a zero-sized `.eater-map__anchor`, because a zero-sized box
projects to a point.** Do not use the Card's rect: the corners of its bounding box
are nowhere on the Card. The rules were 3 to 71px out that way, and one 263px.

**It sits inside the surface, not the Card**, so
`--eater-map-anchor-<part>-x/-y` are shares of the component itself. `cards.ts`
plants it first inside the surface. Measuring where the Offline button sits
instead would go stale when the app moves it.

`cards-anchor.css` gives the surface its containing block through
`:has(> [data-eater-map-anchor])`. Do not do it with a second `style` attribute:
the parser keeps the first, and the anchor would silently resolve against the
whole Card.

`--eater-map-anchor-inset` is 16px. Every surface is rounded, so the box's own
corner is outside the visible outline. The floor is `0.293 · r`, 8.2px at the
sheet's 28px radius. At 10 and 14 the dot sits on the outline; at 18 it lands on
the app's tick and close control. It moves inwards on both axes by
`(0.5 - share) · 2 · inset`, which is right for any corner. All eight anchor
Tokens rest at the top right, so no rule crosses its own component.

### The shoulder and the dots

A rule leaves its Point horizontally for `--eater-map-leader-reach`, which is the
**width** of `.eater-map__hook`. A custom property's computed value is its token
stream (`0.9rem`), so a script that needs pixels has to read a real property.

`leaders.ts` works out which side the rule leaves by from where the part is. The
stylesheet says which edge of the row the hook stands on.

The lit dot and the shoulder dot are written from the polyline's own vertices.
Their radii are gated on `[cx]`, because a circle with no centre sits at the
overlay's origin and a scriptless reader would get four dots in a corner.

The glow is two `drop-shadow`s with zero offsets, because the Check reads the
centre of the painted box. An invalid Token inside a `filter` computes to `none`
and says nothing, so the Check looks for that.

### One line from the row to the part

The leader is the row's accent rule continued. Row border, hook and stroke share
`--eater-map-accent` and `--eater-map-accent-weight`. `--eater-map-rule-weight` is
for the neutral rules: the grid's and the copy's.

- **The hook's box is the row rule's box**: `top` is minus the accent weight and
  its height is the accent weight. `leaders.ts` uses its centreline. At `top: 0`
  the line jogs by half a pixel, one device pixel at DPR 1. The Check allows 0.05px
  here (`ONE_LINE`) because its 1px for the ends would swallow that.
- **Do not snap the y in `leaders.ts`.** Borders snap to the device grid and SVG
  strokes antialias, so the two differ slightly: a peak of 69 against 79 at
  1440x900. Snapping depends on DPR and fails `ONE_LINE`. The honest fix, if it is
  ever wanted, is to draw the shoulder as a border.

### When it redraws

On the Timeline's `onUpdate`, on a `ResizeObserver` (the Section, the Points and
the Slab), on `fonts.ready`, as a piece drops, and from `redraw.ts`, since a
zero-sized anchor that moves resizes nothing.

It asks the overlay's own `display` and not `--eater-map-collapsed`.
`display: none` also clears rules drawn before a resize.

## The collapse below the band

At `not all and (min-width: 1100px)` the Slab lies flat, runs to both edges of the
window, and the Points become a list under it. The rules act on the resting state:
`--eater-map-lift` and `--eater-map-solid` to 0, `--eater-map-collapsed` to 1,
`transform: none` on the plane, a negative margin on the stage, and the Slab at
`width: 100%` with no `max-height`.

**One composition for three readers**: the narrow window, reduced motion and no
scripts. The Check compares them with each other rather than describing each. It
compares the playhead as well as the boxes, because `transform: none` pins the
geometry whatever the playhead holds while the glass still follows it.

- **`transform: none` is the only thing that flattens the plane.** Without it a
  column carries a Slab tilted 52 degrees.
- **The Points come after the stage in the markup**, not through `order` or
  `grid-row`, so a reader looking and a reader listening get one sequence.
- **Never use `100vw` for the bleed.** It counts the scrollbar's gutter: 390px wide
  at x = 27.64 in a 375px document. Spend the page's margin back instead.
- Reset `grid-row: auto` as well as the column.
- **Scripts ask `--eater-map-collapsed`, live.** A `matchMedia` would write the
  breakpoint a second time. The trigger is still built below the band, which is
  what makes a resize across it work.
- **`--eater-map-solid` closes the edge**, since the thickness is not a term of the
  playhead. It is a regime and not a number, so it lives in the component and not
  in `tokens.css`. It is the only window-driven input to the edge. Add a second
  and `redraw.ts`'s watch is wrong, silently and only below the band.
- The title's lines may wrap here. The Points' inset and the grid's verticals go;
  the horizontals stay.

A short wide window (1440x600) keeps the Exploded View on purpose. The collapse
and the Lift ask one question: is the Exploded View drawn here.

**Full-bleed has no ceiling.** The picture is 2.17 times as tall as the window is
wide: 845px at 390 and 2220px at 1024. If the tall end reads as wrong, add a
second breakpoint and not a cap.

## The stage, and the two renderers behind it

`stage.ts` is the boundary. `stage-dom.ts` is shipped; `stage-webgl.ts` is the
alternative, drawn with `three`. **Which one stays is still open**, and it is
chosen by looking. The loser goes with its dependency, `three`'s line in
`check-source.mjs`'s allowlist, and the boundary.

**The boundary is round the Slab and not round the Cards.** The Cards have to stay
selectable, readable text, so they are DOM under both stages. That is why the
slice stack is in `edge.ts`, which `stage-dom.ts` and `glass.ts` both call. The
WebGL stage replaces the `<img>` with a `<canvas>` and touches nothing else.

Neither stage animates.

**Selecting one.** `?stage=dom|webgl` and `?edge=flat|thick|wrapped`, or
`data-eater-map-stage` and `-edge` on `<html>`, which win. An unknown spelling
falls back to what ships: `dom` and `wrapped`. `pnpm check -- --stage webgl` and
`-- --edge thick` run every Check that way, and all six combinations pass.
`--edge flat` and `--stage webgl` skip the Slab's edge group with a printed note.

`scripts/checks/lib/page.mjs` reads those flags when a page is opened, never at
module scope. At module scope it runs before `run.mjs` sets them, and the suite
passes while testing the shipped stage under the other one's name.

### The solid

| Token | value | what it is |
| --- | --- | --- |
| `--eater-map-slab-thickness` | 0.03 | the depth |
| `--eater-map-slab-edge-radius` | 0.045 | the plan corner; not clamped to the depth |
| `--eater-map-slab-fillet` | 0.008 | the roll; clamped by the thickness in both stages |

All are shares of the Slab's width.

**Keep the plan corner and the fillet apart.** Each slice is cut to
`plan corner - its own inset`, and the insets run out to the fillet. With the two
equal the innermost ring's corner is 0, the normal turns ninety degrees in one
step there, and a hard light/dark strap runs round the object. The Check's
`CORNER_SURVIVES` requires a quarter of the corner to survive.

**The fillet's ceiling is about 0.015.** Past it the DOM stage's rings show as a
comb across anything with a hard edge, first at a restaurant pin near the Slab's
foot. Compared at 0.006, 0.009, 0.012 and 0.020 at actual size. At 0 the solid is
a prism and builds no rings.

The picture is clipped back by exactly the fillet, with a rounded clip of
`plan - fillet`, and not scaled. A full-size picture would draw map outside the
solid's cross-section.

**`wrapped` is the map running round the edge**, like a phone with a curved
screen, and it is what the author asked for. `thick` and `wrapped` are the same
geometry. Only the fillet's paint differs; the wall is edge colour in both. The
wrapped fillet is unshaded in both stages.

A slice and the face are concentric, so the picture needs only `center` and two
sizes, with `u` the texture's inset at that ring:

```
background-size: 1 / (1 - 2u/W)   1 / (1 - 2u/H)
u = roll · (1 - 2φ/π)
```

The shape puts a ring at plan distance `r·sin φ` and depth `-r(1 - cos φ)`; the
texture spreads the same band evenly along the arc. Both meet the flat face at
φ = 0 and the silhouette at φ = π/2.

**Do not build the edge from four hinged walls.** Each has to be inset by the
corner radius at both ends, which leaves open notches of 17.1 x 11.4px on a 380px
Slab. A slice is a full perimeter, so its corners are closed.

### The camera is the same camera

To match `rotateX(T) rotateZ(S)` in three.js:

- **Negate both angles.** CSS's y axis runs down and three's runs up.
- **Keep the order.** Three's default Euler order composes the same way.
- **Use an `OrthographicCamera` whose frustum is the canvas in CSS pixels.** A
  very long lens only approaches a parallel projection.

The two stages then agree within a pixel of antialiasing at each edge.

The canvas is a sibling of the plane, or it would be turned twice. It is grown to
the box of the eight projected corners, because a tilted solid reaches outside the
Slab's box.

### What the comparison found

```bash
pnpm build
pnpm stages
```

writes `design/stages/index.html`: both stages crossed with the three edges, both
themes, both ends of the band, at the raised end of the Lift. `--progress 0` shows
the near end. Every cell is drawn.

|  | `dom` | `webgl` |
| --- | --- | --- |
| the solid | 24 flat slices | a swept mesh |
| the fillet | faceted in depth, smooth in plan | smooth |
| past a roll of about 0.015 | a comb at hard edges | clean |
| code sent to a reader | 4 KB | 508 KB of `three`, in a dynamic chunk |
| cost in the page turn | 24 elements restyled a frame | none of those elements |
| sees a Variant's `transform` | yes | no, it reads Tokens |

So the question is narrow: at the size the Slab is drawn, can a reader tell a
faceted 24-slice fillet from a swept one? At the shipped 0.008 it is under the
measured crossover.

`projection-isometric` only moves Tokens, so the WebGL stage follows it.
`projection-perspective` and `projection-collage` restate a transform, and it
cannot see the plane's.

### Three things about the WebGL stage that are decisions

- **The topology is fixed and positions are rewritten in place**, because a
  dragged Token changes the thickness every frame.
- **It is a frame loop with a signature of its inputs.** Nothing announces a
  custom property changing. The loop reads the angles, the solid's dimensions, the
  light and the edge colour each frame, and draws only when one moved. That is why
  `redraw` is optional on the stage interface.
- **It never calls `Color.setStyle`**, which warns on a syntax it does not know and
  fails the `console` Check. The stage parses `rgb()` itself and draws an
  unreadable colour as mid grey. So keep `--eater-map-slab-edge` a plain sRGB
  colour.

A failed decode throws before the `<img>` is removed, so the picture survives it.

## The edge has a direction, and one page-fixed light gives it

`stage.ts` says where the light stands (azimuth 315deg, elevation 38deg, ambient
0.42) and `edge.ts` runs it round a perimeter as a `conic-gradient`.

- **The light is fixed to the page and not to the object.** The local normal goes
  through `Rx(tilt)·Rz(swing)`, y down, before it is dotted. Fixed to the object,
  the light turns with it.
- **`extrude` reads the light and angles off its host**, so two callers cannot
  light one drawing two ways. `stage.ts`'s fallbacks are a floor under a missing
  Token, because one `NaN%` invalidates the whole background. Do not assert that
  they equal `tokens.css`.
- **A straight side is one flat shade, correctly.** The ramp is only at the
  corners. A square corner is one hard stop, so the Check skips a step between two
  stops at the same angle.
- **Only two of the four sides can be lit.** Opposite normals are exact negatives.
  The Slab's head and right flank sit at the ambient 0.42, the foot at 0.665 and
  the left at 0.646. The reader can see the right flank and the foot, so what
  shows is a lit foot beside a darker flank.
- **The gradient does not depend on scale**, so it is computed once at mount. Widths
  of 220, 380 and 478 give one string. State an outline as proportions and never
  measure it off a drawn box: rounding to whole pixels moves a stop by 0.0627deg.
  For the same reason a Card's plan is not divided by its boost.

### What a slice costs, and what may be written on one

**A declaration holding a `var()` is substituted and parsed again on every style
recalc of its element.** The Kernel writes `--turn` on the root on every frame of
a page turn, so 144 slices full of `var()`s are paid for even while the Section is
off screen. So:

- **The colour goes through `currentColor`.** The slice carries one short
  `color: var(…)` and the stops mix from there. It stays live in CSS.
- **The lengths have their Tokens substituted.** `resolved` reads each off the host
  once per solid.
- **`100cqw` and `100%` stay.** They are units and not variables: parsed once, and
  re-evaluated when the container resizes.

Measured at 1536x760 on a real GPU. First the lengths, as p90 frame / worst
recalc:

| turn | with `var()` | substituted |
| --- | --- | --- |
| into the Gallery | 24.3 / 21ms | 18.3 / 16ms |
| into the Eater Map | 12.3 / 15ms | 12.2 / 10ms |
| back off it | 18.0 / 17ms | 12.3 / 10ms |
| to the Front Screen | 18.3 / 20ms | 18.3 / 17ms |

The colour took the worst recalc of the same four turns from 36, 28, 32 and 36ms
to 29, 19, 20 and 27ms. The floor, with the Section deleted, is about 10ms. Inline
style across the slices is about 284,000 characters.

**Do not resolve the lengths to pixels.** Then every resize needs the stack
rebuilt, which is a 57ms task, and it measures no faster than keeping the
container units.

What is given up is a Token moving under a mounted drawing, which `redraw.ts`
covers.

## A Card's edge is glass

Thickness `--eater-map-card-thickness` 0.016, roll `--eater-map-card-edge-radius`
0.005, clamped by the thickness. At 0.01 the side was two or three pixels, too
little for any material to read on.

**The side is made of the face's own material.** `body()` in `glass.ts` is a
second copy of the surface's frost at the same offset, under the same tint. The
tint is read off the surface on the page, because the ruler is outside the Card
where the palette is remapped.

- The body is cut to the solid's silhouette: the hull of the outline and its
  translate along the depth.
- **Its tint is cut out where the face is** (`path(evenodd, …)`). The app already
  tints inside the outline, and twice reads as a darker frame.
- The face's frost is clipped back by the fillet, or it covers every ring and the
  edge looks cut square.

**The slices are only the light on it.** They sit in `.eater-map__film`, screened
over the body at `--eater-map-card-side-film`. They carry the mirror term alone:
no diffuse term, because a white film in soft light greys the pane. It peaks half
way round the roll, is zero on the wall, and has a fainter copy on the far side
(`GLINT_FAR`). It is also taken from the light turned 40 degrees (`GLINT_TURN`),
so it sits round the bottom-right corner.

Tried and removed, because each reads as a second material: a glossy film, a
bright ring round the outline, and the app's hairline rims. Colour dodge in place
of screen brightened nothing over this map.

**Transparency belongs to the stack and never to the paint.** The slices are filled
boxes that overlap, so an alpha in the colour composites once per slice,
`1 - (1 - a)^n`, and steps from solid at the face to nearly gone at the outline.
Put it on a group's `opacity`.

- **`--eater-map-card-edge` must be opaque.** The Check reads the alpha of every
  slice's colour.
- **`--eater-map-card-edge-alpha` is 1 for a reason.** A see-through side shows the
  pane's copy of the map and the real map under it, and the two drift apart as the
  Card climbs.
- **Write `opacity: calc(…)`.** `resolved` puts parentheses round what it
  substitutes, `opacity: (0.5)` is invalid, and CSS drops it without a word.
- Grouping here does not soften text, since the stack holds none. Measured on the
  search Card, 5,043 of 84,896 pixels differed by at most 12/255, and all of that
  came from an alpha in the old colour.

**The Check reads a glass surface's direction off its roll and not its wall**,
because the wall is unlit by design. A highlight is sharper than a shade, so a
body's slices take 18 points a corner (`GLINT_ARC`); at 6 it stepped by 68% of its
spread, at 18 by 22%.

No frame-time measurement was taken for the body. Per surface it adds one blurred
image, one clipped box and one blended group.

## The redraw: generated geometry follows a Token that moves

A stylesheet follows a dragged Token by itself. Three things here do not: the
shading and the substituted lengths, which are arithmetic done at mount, and the
leader lines, which are positions read off the layout. `redraw.ts` redraws the
stage, the glass and the leader lines, in the order they were mounted, on two
triggers:

- **The Editor's preview sheet changing.** A `MutationObserver` on
  `style[data-editor]`, installed only if `[data-editor]` is on the page. It needs
  nothing from the Editor and opens no way to write.
- **`--eater-map-solid` changing on a resize**, for every reader. The 57ms rebuild
  is paid once, on crossing the breakpoint.

Rules, with what each prevents:

- **The signature is every previewed `--eater-map-*` declaration**, not a list of
  the ones the drawing reads. A stale list is a Token that drags and moves nothing.
  The cost is a wasted rebuild.
- **At most one rebuild a frame**, and none if nothing moved.
- **Observe only the Editor's sheets**, so the rebuild's own mutations cannot loop.
- **`clearEdge` is per host and never per box.** The search Card has several stacks
  under one host. Cleared per box, the second surface's build deletes the first
  one's slices, and the survivor looks perfect.

**Two Checks, because either alone passes for a mechanism that never runs.** The
`eater-map` Check makes the Editor's gesture on a page with no Editor and requires
that nothing moves. The `editor` Check drags the real control and requires that
every surface follows it, out and back, with the same number of elements. An
inline Token on the root is not what is observed, so testing with one asserts
nothing.

Slices are compared per surface, because the Cards are not a stage's and a redraw
wired to one side leaves the other in the old light. Every generated element is
counted, glass copies included, because the two are cleared on separate lines.

The `eater-map` Check also carries a page across the breakpoint and compares it
with one mounted there. That is what fails if the edge gains a second
window-driven input.

## The Cards are the app's own markup, and their controls are neutered

`assets/cards/` is taken off the running Eater app by
`design/eater-cards/vendor.mjs`. **Do not edit it**; `design/eater-cards/README.md`
is the authority. It lives here because `check-source.mjs` lets a Section import
only from its own folder and the Kernel.

| file | what it is |
| --- | --- |
| `cards.json` | the Eater commit, the restaurant, the phone, each surface's file, size and place on it, the row cap |
| `cards.css` | every rule the four surfaces use, under one host |
| `search.html`, `lines.html`, `details.html` | one Card each |
| `results.html` | the dropdown |

- **The host `.eater-cards` is the containment.** Every selector begins with it,
  including what was `:root`, `html`, `body` and `*` in the app. The stylesheet is
  not scoped by Astro, so the host is all that stops it reaching the page.
- **Media queries, viewport units and safe areas were resolved at export**, against
  the window in `design/eater-cards/config.json`. Otherwise the details panel
  would turn into a desktop sidebar on a wide window.
- Each Card's size is on the host as `--eater-card-<name>-width` and `-height`.

**`cards.ts` takes the controls out.** Untouched, the Cards add thirteen tab stops
and an `h1` to the Portfolio. It writes `tabindex="-1"` and
`pointer-events: none` on the controls and `role="presentation"` on headings,
which keeps the text and drops the outline entry.

- **Do not use `inert`.** It removes the Cards from the accessibility tree and
  makes their text unselectable.
- The refusals are inline because no scoped selector reaches this markup. They go
  first in the tag, because the parser keeps the first of two attributes with one
  name.

**The Cards' words are the app's and are not Content.** The Editor must not offer
to rewrite another repository's interface. To take them again, or show another
restaurant: [`docs/agents/recapture.md`](../../../docs/agents/recapture.md).

The `unpublishable` Check scans these words too. If a term in the author's local
denylist collides with one, choose another restaurant; never add an exception.

## The Slab's own file

`/portfolio/img/eater/slab.webp`, about 240 KB, written by
`design/eater-slab/capture-slab.mjs` and named in `slab.ts`: Eater's own dark theme over
the West End, at a pinned weekday lunchtime. `docs/agents/recapture.md` is how it is
taken again. `/portfolio/img/` is cached for a day, so the `?v=` stamp in `slab.ts` has
to move with the file; `recapture-eater.mjs` does that.

- `loading="lazy"` still fetches before `load` in the band. Chromium's distance
  threshold is about 1250px and the Section is 900px below the fold at 1440x900,
  700px at 1100x700.
- **Never set the `src` from script.** There is no poster behind the Slab, so a
  chunk that failed would leave the Showcase without its map.

## The masthead is PROJECTS, in the Gallery's own box

The same word, size, weight, leading and tracking, at the same place on the screen
as the Projects Panel's, so turning the page does not move it. The size is
`--landing-mast-size`, the top padding `--landing-top - --landing-mast-top`, the
side `--landing-side`. The type values agree with the Panel's by value, and the
Check compares the two boxes and their ink.

**It is a second drawing and not a second Cut Title.** A second Cut Title would
cost about 9% of the Panel's composition and the marble's corner at every window
in the band (`src/kernel/NOTES.md`).

**It hides while the page's own word is held over it**
(`:root[data-landing-held]`), with `visibility` and not `display`, because the
Section is `aria-labelledby` it. The rule is not gated on the band. The Section
marks itself `data-landing-word` and is the last that does.

**The hold costs this column six pixels of alignment.** The held word is drawn
without the masthead's bearing, so at 1536x760 its ink starts at 49px and the
serif title's at 55px. Three ways out, and the choice is the author's: leave it;
align the title and copy to the held drawing, which puts the copy's ink 0.9px off
its own rule again; or give the held drawing the masthead's bearing, which changes
the Front Screen.

## The serif title, and why two ratios need a script

Source Serif 4 (`--face-year`). Its cap height is 0.566 of PROJECTS' cap
(`--eater-map-title-cap`), and its first cap top is 1.245 of PROJECTS' cap-heights
below the masthead's baseline (`--eater-map-title-drop`).

- **A font-size ratio is not a cap ratio.** The masthead's face draws 0.7006 of its
  em as cap and this one 0.6702, so the stylesheet version lands 4.3% low. That
  version is the fallback.
- **A baseline is no box's edge**, so it is read off a zero-sized `inline-block`.
- **The ink is read at 1000px and scaled**, because `actualBoundingBoxAscent` is
  quantised and is 1.4% out at the drawn size.

Below the band `title.ts` writes nothing and removes all four of its properties.
It writes only on a change, or its `ResizeObserver` loops and fails the `console`
Check.

### The column's three words stand on one line

A glyph is drawn its own left side bearing inside its box, and that scales with
the size. At 1600x900:

| block | size | bearing |
| --- | --- | --- |
| PROJECTS | 127.0px | 0.060em, 7.62px |
| the title | 75.2px | 0.040em, 3.01px |
| the copy | 15.1px | 0.060em, 0.91px |

So the title and the copy are inset by the masthead's bearing less their own,
floored at 0. The inset goes on the words and not on their boxes, so the copy's
rule keeps its width. The bearing is scanned from pixels, because
`actualBoundingBoxLeft` is quantised to 1/64 em, about two pixels at the
masthead's size.

## Which of the Kernel's lengths this Section reads

**It has joined the landing measure, as a decision**, because it shows the
Gallery's word in the Gallery's box. The measure is the width, cap and masthead
place that Sections must share for a word to stand in one slot. A further Section
joining is a decision too.

**Reading `--landing-side` and `--landing-inset` outside the band is not joining
it.** Those are only the page's margins. Everywhere else it has its own two,
`--eater-map-side` and `--eater-map-inset`.

**The ladder is in rem**, so `--type-zoom` scales it, and it takes no one-screen
remainder. The seams are `--eater-map-step` and powers of φ of it.

**The Section paints no ground.** `--ground` already crosses on `--turn`, and a
second crossing on top makes a visible step at the Section's top edge. For the
same reason soften ink towards `transparent` and never towards a colour.

**The Turn's span in the band is the second resting place**, not the document's
whole scroll. The Section is a port because `landing.css` declares every Section
after the first as one; neither file names it.

## The grid, and why not one of its lines is a number

Faint hairlines behind everything (`--eater-map-grid-veil`, `z-index: -1`, no hit
testing). Every line is an edge of the composition, so there are no positions and
no position Tokens:

- **Four horizontals are the Points' own rules**, continued across the frame by
  `li::before`. Its `top` is `-(accent weight + rule weight) / 2`, so the
  centrelines agree. A fifth Point brings a fifth line.
- **Three verticals are the blocks' left edges**, at columns 1, 5 and 11, placed
  through `subgrid`. A restated twelve-column grid would drift.

It is this Section's and not the Kernel's, because the Points are.

**The words stand off the third vertical, and the line does not move.**
`--eater-map-point-inset`, half the gutter, is padding on the row. On the `<ol>` it
would take the accent rule and the hook with it. Do not add it to the hook's
`right: 100%`: that is measured from the row's padding box, which padding does not
move.

Below the band the verticals go, since all three would be one line down the side,
and so does the inset.

For the author to look at: Point 04's horizontal and the copy's rule are 16px apart
at 1600x900.

## The Variants

Eight, in three groups. `variants.css` argues each. Nothing imports it, because an
unselected Variant has to cost the page nothing. A group holds the losers, kept as
the record of what was compared.

- **Projection.** `projection-isometric` is the canonical angles, 54.736deg and
  -45deg, still parallel. `projection-perspective` is those angles with a
  converging camera. `projection-collage` turns each Card.
- **The title's face.** `title-host-grotesk`, `title-vollkorn`, `title-spectral`.
  The size follows the face, because `title.ts` solves for a cap height, so the
  comparison is fair.
- **The text.** `points-left` and `quiet`.

**A parallel projection is the absence of `perspective()`**, not a camera a long
way off. No Variant may multiply its angles by the playhead, or it also argues
about whether the Slab moves.

**Shoot this Section at `--progress 1`.** The sheet's default is 0, and at 0 the
assembly has not brought on the title, the copy, the Points or the grid, so the
face and text groups show nothing:

```bash
pnpm build
pnpm variants -- --sections eater-map --progress 1
```

## The words

All of them are Content except the Cards' (above) and the Rail's, which are the
Kernel's.

**The copy is written for a visitor who has never heard of the project.** The
Career Record's `projects/eater-map-site.md` is where the facts start and not where
the wording comes from. Check a claim against the app's own repository, because
the profile's restaurant counts were out of date within weeks. That is why no
count is printed here.

**Offline is something the reader waits for, and the words have to say so.** The
map saves itself on the first visit, but only once about 90 MB has arrived.

**A Point describes the surface its line ends on.** `lines` ends on the strip of
nearby stations, so its words are about reaching the restaurant and not about how
the rail lines are drawn.

**Each Point's `part` is Content that the Editor never offers.** The Editor matches
an element against the text it draws, and a part is drawn nowhere.

**The Points' order is Content too.** `02.` is the one about the Tube because that
claim follows searching, and because the Offline button it names is the pill beside
the search bar. Reordering the array reorders the numbers.

**A Point's number and icon are not Content.** The number is its place in the
`<ol>`; the icon follows from the `part`, in `icons.ts`. Both are `aria-hidden`,
because the list is already ordered and the title says what the icon says.

**The project title is four authored lines**, because at 0.566 of PROJECTS' cap two
do not fit the column. The breaks are part of the composition.

## What the Lift costs a frame

**The Lift writes the Cards and nothing else.** Do not tween `--eater-map-lift` on
the Section's root. A custom property there is inherited by about a thousand
elements, and writing it cost ~9ms of style recalc a frame to move nothing
(`src/kernel/NOTES.md` has the table). It is the stylesheet's: 1 in the band, 0
collapsed. The Check and the stage sheet read the playhead off the Cards'
`--eater-map-card-lift`.

**What is left is the Cards, ~7ms a frame.** Each Card's lift is inherited by the
vendored app inside it, a hundred to four hundred elements. It has to be, because
every backdrop is offset by the Card's drift, which is a term of that lift.

**The leader lines read every rect before writing any.** Interleaved, each write
dirties the layout and the next read forces it again: four layouts a tick.

## What the Check has been shown to catch

Each of these was made on purpose and failed the `eater-map` Check, or the build
or the `editor` Check where it says so. Failures are at both 1440x900 and 1100x700
unless it says otherwise. Use it to tell a guarded property from an unguarded one,
and re-make the mutation when you change its assertion.

**Scale, projection and Lift**

- The derived scale replaced by the constant (at 1100x700 only).
- The plane's attitude at 0: every Card rises 0px.
- The rise and all slides at 0; the three depths equal; the depths spread to
  1 / 0.62 / 0.26 (74% apart against the 20% allowed).
- `perspective()` on the plane: two 40px probes drawn 73.8% apart.
- The attitude multiplied by the playhead: the Slab 287.85px different between ends.
- `opacity: 0` on the map.
- `arrived()`'s first comparison as `>=`.

**The Cards**

- `tabindex` or `role="presentation"` dropped.
- One backdrop round the search pair; an opaque Card; a corner radius typed here.
- The boost division dropped (seen at 1.1, invisible at 1).
- A variable overridden that the export does not publish.
- The details foot left square, or "fixed" through `--r-sheet`; `cards-shape.css`
  anchored on `.eater-map__card`; the edge drawn square under a round backdrop.
- The row cap dropped (4 rows shown for 2); `--eater-map-card-lines-y` at 0.306, where
  the strip and the dropdown overlap; a Card moved off the place the app gives it.

**The edge**

- The lateral normal dropped: every side one luminance. The light's azimuth turned
  180deg. The plane's rotation left out of `edgeShade`.
- The corner sweeps removed; a slice's radius multiplied by 4.
- The colour resolved in JavaScript.
- The outline measured and rounded. Only a second mount at another window catches
  this; resizing one page does not, because nothing recomputes.
- `wrapped` drawn as `thick`, and the reverse under `--edge thick`.
- A stage reporting a name neither stage answers to.
- `clearEdge` called per box.

**The leader lines**

- Drawn once and not on every tick; drawn to the Card's rect; an anchor outside the
  plane.
- Two Points naming one part (the build).
- The lit dot at the shoulder; its radius at 0; the glow's Token renamed; the rule
  coloured from the ink; the hook at `top: 0; height: 0` (0.50px off).

**The Drop**

- The stylesheet wired to a name nothing reads; a Point's part resolved to its Card
  or as a Card's name; the Points not naming their part.
- The leader lines not redrawn as a piece moves; the whole stack lowered; the
  footprint test inverted.

**The masthead and the text**

- The Section off the landing measure (190.92px out at 1440x900, 139.50px at
  1100x700); another word in the masthead.
- The title's size write deleted (the cap 4.4% low, the drop 2.0% out).
- The copy or the Points in another column.

**The collapse**

- `transform: none`, `--eater-map-lift: 0`, or the overlay's `display: none`
  dropped; the bleed written as `100vw`.
- `collapsed()` dropped from `arrived()` or from `choose()`.
- The Points before the stage in the markup.

**The redraw**

- The Editor gate lifted.
- In the `editor` Check: `redraw.ts` never mounting; the Slab's `clearEdge` removed
  (24 slices become 48); the DOM stage returning no `redraw`; the glass clear
  disabled; the leader lines left out.

Three ways a mutation has passed when it should not have:

- **Place it where it wins.** Jumping the scroll back never crosses the trigger's
  start. Walk the reader out a pixel a frame.
- **A parked pointer sends no `pointermove`.** Jog it, or a flickering piece looks
  at rest.
- **Below the band, scroll the Card into the window first.** A pointer moved past
  the bottom of the screen hovers nothing, and "nothing moved" is then true.
