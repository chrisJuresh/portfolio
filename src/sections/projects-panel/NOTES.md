# The Projects Panel

The dark Section presenting one project. It holds the masthead and the two
authored lines under it, the copy, the engineering points, the **Frame** (the
browser window the recording plays in) and the **Plinth** the Frame stands on,
with the Frame's live reflection lying in it.

The Rail beside it is the Kernel's: `src/kernel/rail/` and
`src/kernel/NOTES.md`. PROJECTS standing in this Section's masthead slot is the
landing's: `src/kernel/landing.css`.

The Section has three regimes, and most rules below belong to one of them:

| regime | window | what happens |
| --- | --- | --- |
| the landing band | 1100x700 and up | one screen, solved for the page turn; the Plinth stands in the page's bottom-right corner |
| wide and short | 1100 wide and up, under 700 tall | the same drawing, centred, with a margin on all four sides |
| the stack | under 1100 wide | one column, as tall as it needs to be |

The base rules in `ProjectsPanel.astro` are the wide-and-short regime. The other
two are media blocks at the foot of the sheet. They have to stay there: a media
query adds no specificity, so a block moved above the rules it overrides loses to
them silently.

`variants.css` holds fourteen grounds, which are background treatments for the
Section and nothing else. Look at them with:

```bash
pnpm build && pnpm variants -- --sections projects-panel --turn 1
```

`--turn 1` is needed here. The sheet renders at the start of the crossing by
default, which draws this Section on white paper as no reader sees it. Mix a
ground from `--projects-panel-ink` and never from `--ground`; the palette section
says why. Nothing imports `variants.css`, so an unselected Variant costs the page
nothing. Every selector in it is `:root[data-variant='<name>']`, then something
this Section owns, then any descendant, with no sibling combinator and no at-rule.
`check-source.mjs` enforces that and `docs/agents/variants.md` is the authority.

## What it is called

The folder is `projects-panel`, so the root class is `.projects-panel`, the
Tokens are `--projects-panel-…` and the loader's handle is
`data-section="projects-panel"`. `check-source.mjs` enforces all three. The
fragment is `#projects`, and it stays: it is a URL other people may already hold.

## One length, and everything is a share of it

`--projects-panel-w` is the composition's width, not the window's. Every length in
the drawing is a share of it, so the drawing has one height for its width and can
be solved to fit a screen exactly. Two things can bind it, and the smaller wins:

| branch | wide and short | landing band |
| --- | --- | --- |
| width | `--projects-panel-across` (0.9597) of the window less two margins | the page across less the side margin, over one plus the stone's overhang |
| height | the screen less two margins, over `--projects-panel-fit` | the screen less one margin and the name's half-leading, over `--landing-fit` |

In the band the answer is the Kernel's `--landing-w`, and the Section only reads
it. The 0.0403 that `-across` leaves is air beside the centred drawing. How wide
this regime should be is the author's to choose.

### Where 0.6042 comes from, and when to re-derive it

The composition's height is 0.6024 of its width:

```
  0.86  × 0.0885      the masthead's line, the top of row one
+ 1.66  × 0.0466      one subheading line (the rest of row one), plus the 0.66
                      of a line the Frame is dropped by
+ 0.746923 / 1.945    the Frame: nine columns and eight gutters, over its ratio
+ 0.0869 × 0.746923   the Plinth below the Frame's foot
```

`--projects-panel-fit` is 0.6042: that plus a third of a per cent of slack for
sub-pixel rounding.

`--landing-fit` is the same ratio solved for the landing. There the Section begins
above the fold by the masthead's own drop, so that drop comes off the left-hand
side: `0.6024 − 0.080 × 0.0885 = 0.595316`, which with the same slack is 0.5971.

Re-derive both together if you move the masthead's or subheading's share or
leading, the gutter's share, the Frame's drop, columns or ratio, or the Plinth's
`top` or `front`. `--landing-mast-share` and `--landing-plinth-share` restate this
Section's numbers and have to move with them.

Bigger type makes a smaller drawing. The masthead and the subheading are two of
the four terms, so what they gain comes out of the Frame and the stone.

### Two of the five sizes get a floor, and it is in px

The points' title and figure are floored at 14px and 11px, because they sit in
slack: their column is taller than they need. The other three cannot have one.

- The copy's height goes as the square of its type against its column. A floor
  makes the type bigger and the column no wider, so it outgrows its row.
- The masthead and the subheading are the composition's height. A floor on either
  breaks the fit.

The two floors are separate numbers because each states what is still readable, not
a ratio between them. They are in px and not rem because the root's font size is
solved from the window's height in the band: a rem is about 12px on a short laptop,
so a rem floor would shrink with the thing it holds up.

## Row one is a stated height, and the second line hangs out of it

Row one is `--projects-panel-mast-line` plus one subheading line. The head is
bottom-aligned in it with a negative bottom margin of exactly one subheading line,
so its box ends after the first line and the second hangs into row two. Row two's
top edge is therefore the second line's top edge at every window. The Frame takes
its drop from that edge, which is what makes the occlusion exact. Nothing in that
arithmetic reads the head's total height or the copy's.

- **Never let row one size to its content.** The copy is often the taller
  occupant, and a row it could set would push the bottom-aligned head down the
  screen. The height is also a term in the fit constant.
- **There is no row gap.** The seam between the rows is the second line's top
  edge, so a gap would open under the first line. Anything that wants air below
  the head asks for it by margin; `--projects-panel-points-air-share` does.
- **The copy has room for six lines.** Row one plus the drop is 0.1535 of the
  composition and a line of copy is 0.0245. A seventh reaches the Frame wherever
  the height branch binds. Today's paragraph is six lines at the most.

**The occlusion in ems.** The subheading has a line height of 1 and the face spans
1.330em, so its cap top sits 0.150em below the line's top and its baseline 0.850em
below. At a drop of 0.66 the Frame's edge falls 73% of the way down the capitals
and covers the last quarter of them.

In the band the second line also takes the fall as a top margin, and the negative
bottom margin grows by the same length. The head's margin box stays where it was,
so the masthead keeps the slot PROJECTS stands in. Nothing may move that.

## The points spread themselves down the column

The list is `align-self: stretch` in row two and `align-content: space-between`
inside, so it takes the whole column and shares the slack between the points.
`--projects-panel-points-gap` is the least air two points may have, not the gap.
`stretch` costs row two nothing, because an item contributes its content height
either way.

**The list can still size row two.** If its content outgrows the stage, row two
grows, and in the band the composition stops being one screen. Check this whenever
the words get longer. With today's words, swept at 120 windows in the band (twelve
widths from 1100 to 3440, ten heights from 700 to 1440), every title is one line,
every figure is one or two, and the composition is exactly one screen at all of
them. It does happen in very short windows, where each figure takes three lines at
its floor: the Section is 66px taller than the window at 1440x450 and 42px at
1440x500.

**A title is one line everywhere in the band if it sets in under about 12.9em.**
The list is three columns, 0.241 of the composition, and the title's share is
0.01863. Today's longest is about 11.5em. A longer one wraps wherever the reach is
0, and `text-wrap: balance` makes the two lines halves of a title. Do not shrink
the share to fit one title: that takes the size off every window.

**Its foot is the window's foot, not the page's.** Row two runs down to the
Plinth's foot, and the slab reaches 0.0584 of the composition under this column,
so a list spread down the whole row would end over the marble. The bottom margin
is one Plinth depth. Do not clear the slab's whole box, which begins
`--projects-panel-plinth-back` higher. That spends height the narrow end of the
band does not have, for nothing: the plate is drawn in perspective and its
top-left corner is empty.

## The masthead, the Cut Title, and why this is a relationship

PROJECTS is drawn twice and painted once. The Front Screen's Cut Title is this
Section's head at every window, and this masthead is `visibility: hidden` under it.
In the band the Cut Title stands in this masthead's slot and the document moves
past it. Below the band the reader scrolls past the cut word and arrives at the
index it is the title of.

- **The hiding is unconditional.** It is in the base block. Gate it on the band and
  the page prints PROJECTS twice in two faces everywhere else. The `turn` Check
  asserts it in the band and `crossing` outside it.
- **The box is per regime.** In the band it stays, because it is row one's stated
  height, the line the subheading hangs off and the slot the word occupies.
  Outside the band it is absolutely placed at 1px square. That moves something
  only in the stack; in the wide-and-short regime row one's height is stated.
- **Never `display: none`.** The Section's `aria-labelledby` names this element. A
  hidden element still supplies an accessible name and a `display: none` one does
  not.

Two face metrics carry the relationship. Neither is a Token, because neither is a
choice:

| property | what it is |
| --- | --- |
| `--projects-panel-masthead-cap` | the cap height, 0.700em of Host Grotesk. The Cut Title is cut to this. |
| `--projects-panel-mast-top` | where the cap top sits in its line box. The face spans 1.330em against a line height of 0.86, so the half-leading is (0.86 − 1.330) / 2 = −0.235, the baseline is at −0.235 + 1.015 = 0.780, and the cap top is 0.700 above that: 0.080em. |

`scroll-margin-top` is the top margin less the mast top, so a deep link rests with
the masthead's cap on the margin's line rather than with the Section's edge on it.

A Section may read only the Kernel, so `src/kernel/landing.css` solves the width
both Sections need and publishes `--landing-cap` and `--landing-mast-top`. This
Section takes `--landing-w` and reaches the same two lengths through its own
shares. The Kernel restates some of this Section's numbers to do that, and the
`turn` Check holds them equal: a drift draws the word at the wrong size, and nothing
on the page would show it because the masthead is invisible.

`data-landing-word` on the Section marks it as standing the landing's word in its
slot, which makes it the start of the hold. `src/kernel/hold.ts` is the authority.

## The copy arrives with the page turn

In the band this Section begins above the fold, 58px at 1440x900, because that
strip is where the word is cut. Anything drawn in row one is therefore drawn on the
Front Screen's page. The masthead is invisible and the subheading hangs below it,
so the paragraph is the one thing that has to arrive.

**Where it stands.** In the band the copy is columns six to twelve, because the
word ends before the sixth. Its rule stands one gutter into that column by
`margin-left`, because the head's box also covers column six and every pair of
neighbours in this grid gets a gutter. Keep it a margin, so the rule moves with it;
the padding is the white between the rule and the words. The base rule puts the
copy at the seventh column. Nothing would collide at the sixth there either, so
that is the author's choice to keep or spend.

**When.** `--projects-panel-copy-arrive-from` and `-to` are the two points of the
crossing it runs between, and `--projects-panel-copy-rule-lead` is the share of
that the hairline has to itself, so the page is ruled before it is written. They
are fractions of the crossing and not times. On the turn's ease the shipped 0.32
and 0.94 are 40% and 80% of its duration. The hairline is a sixth of an alpha, so
it is only legible from about 0.85 of the crossing, after it has finished arriving.
That is the palette's doing.

**It is a function of `--turn`, not an animation.** It takes the page turn's ease,
is exact at both resting places and at a deep link, reaches a reduced-motion reader
as a state, and seeks through `timelines.get('turn').seek(…)`. It is not part of
this Section's own Timeline, which starts where this ends.

**Fade the ink, never the box, and move nothing.** Both colours are mixed towards
`transparent`, so the arrived paragraph is byte-identical to one with no arrival
rule. The other ways to write it cost the resting page something:

| written as | what it leaves at the landing |
| --- | --- |
| `opacity` ending on exactly 1 | nothing, so the Check permits it |
| `mask-image` sweeping down the block | the paragraph on its own compositing layer for good, without subpixel antialiasing: up to 136 levels on a channel |
| a `transform` that settles | the same layer, and movement |

`blur(0px)` and `inset(0)` keep the layer too, so the Check compares against
`none`. Movement is ruled out because the page turn's claim is that the type stands
still while the document moves.

**With scripting off the paragraph is simply there.** Nothing would drive `--turn`
for that reader. It has to be `@media (scripting: none)` and not a flag a script
sets: a deferred module sets a flag after first paint, so every reader would see
the paragraph appear and then vanish.

The `turn` Check holds this. It asserts that nothing is painted at the top of the
document, that the ink and hairline reach the palette's own colours at the landing,
that the box is the same at every moment, and that no layer is left on the type.
The scripting-off half is in `projects-panel`. The three Tokens can move freely.

## The palette crosses; it does not switch

The `-far` Tokens are what the Section is once the page has turned, the same in
both themes. The theme only chooses what the Panel crosses from. Each colour is a
`color-mix` weighted by `--turn`. The two ends need two names, because a custom
property that reads itself is a cycle and drops to unset.

**The near end is the theme's paper and never `--ground`.** `--ground`, `--ink` and
`--ink-soft` are themselves crossings on `--turn`, so mixing into one composes two.
At `t` the document's ground is `paper·(1−t) + dark·t`, and a Panel mixed from
`--ground` would be `paper·(1−t)² + dark·(1−(1−t)²)`: a quarter of the way apart at
the middle. Both agree at 0 and 1, so stills of either resting place look right,
and the crossing shows a hard step at this Section's top edge that travels with the
scroll. This is what "banding" has meant when it was reported. Use `--paper`,
`--paper-ink` and `--paper-ink-soft`.

`--projects-panel-bg-far` equals the Kernel's `--dark`. Move one and move the
other, or the seam comes back outside the band.

`--projects-panel-rule-near` is a share of `--paper-ink-soft`, because the Kernel
publishes no hairline colour.

**In the band the Section paints no ground of its own.** Its box begins above the
fold, so an opaque ground would cover the foot of the corner pictures, and one
ground painted once cannot disagree with itself mid-crossing.

**The type is briefly unreadable mid-crossing, and that is not a bug.** Ground and
ink run opposite ways on one number, so they must meet at one luminance. In the
band that passes in a moment of an ease nobody can stop on. Below it,
`src/kernel/turn.ts` spans the crossing over the first Section's height rather than
the document's, to keep the grey stretch short.

**`data-turn` is not on this Section.** The crossing happens over the scroll of the
Section above. Marking this one would give the Turn no scroll to run in.

**The chrome's ink does not cross.** The glyphs' alphas and the lights are
constants, so before the crossing they stand on a pane of the page's own paper and
are nearly invisible. The reader is never there. Crossing them means choosing those
alphas again against a moving ground, which is the author's decision.

## The Rail is not this Section's

What this Section owes the Rail is its column. In the band `padding-left` is
`--landing-side`, which is also the Rail's width, so the composition starts on the
line the word starts on and the Rail stands in the white the page already leaves.

Outside the band the Rail is a row above this Section in the document, not inside
it. In the stack this Section's top padding is the seam under that row. Two Kernel
numbers restate this Section's and have to follow them: `--rail-stacked` (φ⁻¹ of
the stacked copy size) and `--rail-side` (`--projects-panel-stack-side`, which the
`rail` Check compares on the page).

## The words

All of them are Content. The Rail's are the Kernel's, in
`src/kernel/rail/content.ts`.

The copy is written for a visitor who has never heard of the project. The Career
Record's `projects/photos.md` is where the facts start and not where the wording
comes from: its figures (precision, recall, pairs screened) mean nothing without
the paragraph that explains them, and there is no room for that here. The
recording beside the words shows its own photo and stack counts, so a count in the
copy has to agree with the picture.

The points are read in order, which is why the markup is an `<ol>`: what was tried
first, what replaced it, how the grid is sorted, and how the deleting was kept safe. The
markers are off. In the band a title is one line and an explanation one or two.

The subheading is two authored lines, not one string left to wrap. The second is
the one the Frame passes in front of, so where it breaks is part of the
composition. The spans are `display: block` rather than split by a `<br>`, so the
break is not a character a screen reader has to read around.

The address in the Frame's field is Content and not a Token. It names the origin
the recording was served from, so if the recording is re-made against another
origin the field has to follow it.

`text-transform` and `font-feature-settings: 'case' 1` are listed against four
selectors rather than set on the Section. Both inherit, and `case` raises
punctuation to stand among capitals, such as the hyphen in SELF-STACKING. On the
lowercase copy it would lift every hyphen off its baseline.

## One column, outside the band

Below 1100px the composition is a single column: the head, the copy, the Frame on
its Plinth, then the points. The occlusion is dropped, because at this width the
Frame would cover the line rather than bite into it.

**The gate is a width and only a width.** A short window makes a small drawing that
still holds: 2560x650, 1920x650, 1600x620 and 1280x660 all keep the composition.
What fails is a narrow one. The copy has no floor and the points do, so below about
925px of window the copy shrinks past reading and the slab lands on the points. The
gate sits above that, where the paragraph is still worth reading. It is written
`not all and (min-width: 1100px)` so it is the other gate's exact complement at
fractional widths.

**The margins are the stack's own.** `--projects-panel-stack-side` at the sides,
because `--projects-panel-inset` is a vertical measure in vh.
`--projects-panel-stack-move` at the top, the seam under the Rail.
`--projects-panel-stack-foot` at the bottom, the same clamp as the Eater Map's and
the Catalogue's, so the seams between Sections match.

**The Plinth's depths are slightly over here.** They are shares of
`--projects-panel-frame-w`, which in the stack is built on `100vw` and so counts a
classic scrollbar the box does not get: about 15px in 1012 at the top of the range.
Nothing lays out from that length, so only the three depths drift. The stage cannot
become a size container to fix it, because containment makes it a stacking context.

### The ladder

There is one size, `--projects-panel-stack-size`, which is the copy. The others are
ratios of it at half-steps of the golden ratio: the Rail φ⁻¹, the figure √φ⁻¹, the
point's title √φ, the subheading φ². The ladder is therefore the same shape at
every width. Do not give each size its own `clamp()`: the ratios between them then
swing as the window moves.

The subheading takes the smaller of its ratio and
`--projects-panel-stack-display-fill` of the column. It is two authored lines, so a
size the column cannot take makes three lines out of two. The column binds below
about 395px of window. The 0.125 is a glyph measurement; re-measure it if the two
lines or the face change.

The title is a label at 1.272. A bigger one puts four uppercase heads in
competition with the project's name.

Space has one step and five roles: `tight`, `close`, `step`, `move` and `act`, at
φ⁻², φ⁻¹, 1, φ and φ². The two `act`s go either side of the Frame, where the reader
leaves the writing for the picture and the picture for the points. The grid's
`row-gap` is 0 and each block asks for its own seam by margin, because the seams
are different sizes.

The paragraph is capped at `--projects-panel-stack-measure` and its box is not. The
hairline is the box's top border, so capping the box stops the rule part-way across
the column.

### The points are a table where the row will carry one

Each `li` is a wrapping flex row, and both children carry a `flex-basis` in their
own em. The row asks whether the column has room for a title and a figure at the
ladder's sizes, so no breakpoint decides it and nothing goes stale when the words
or the ladder move. It changes over at about 1000px of window with a classic
scrollbar.

- **The title is `flex: 0 1` and the figure `flex: 1 1`.** A title that takes
  exactly its basis is the same width in every row, so the figures start on one
  line down the page. Letting both grow spends the slack on titles that already
  fit.
- **The figure's basis sets the changeover.** At 26em the row turns into a table
  only when a figure has a useful column. A smaller basis turns it over sooner,
  with more of each figure wrapped.
- **No basis makes every figure one line.** Today's set at 35 to 37em and the title
  beside them takes 18, which is more than the stack ever has. `text-wrap: balance`
  is what keeps the second line from being one orphaned word.

### The word hangs over the Rail out here

Outside the band the Cut Title keeps its whole cap slab and hands the difference
back as a negative bottom margin, so `1 − --front-screen-cut-show` of the letters
hang past the Front Screen's foot and over the Rail. Measured, that is 5.73% of the
word's width, or 29.5px once the word stops growing at about 600px of window.

`--rail-crown` in `src/kernel/tokens/rail.css` is the clearance for it. Neither the
Kernel nor this Section can read the Front Screen's Tokens, so the number is
restated. Re-derive it if `--front-screen-cut-show` moves or if the word's width
stops being capped where it is.

## The wake

The Section's Timeline: the Frame switches on as the page lands here and goes dark
when the reader turns away. `timeline.ts` is the choreography and the component's
wake block is the paint. As shares of one wake, `--projects-panel-wake-time` long:

| from | to | what |
| ---- | -- | ---- |
| 0.00 | 0.14 | the chrome's glyphs come up to their own ink |
| 0.02 | 0.36 | close, minimise and zoom come on one after another; each overshoots, and the overshoot is spent as a flare of up to `-wake-flare` brightness |
| 0.05 | 0.31 | the address types itself, one step per character |
| 0.10 | 0.56 | the load line runs along the field's foot and the reload glyph turns once |
| 0.30 | 0.80 | the veil is drawn down off the recording, which comes up from `-wake-dim` |
| 0.42 | 1.00 | the points ink in and rise `-wake-rise` into place, in order |
| 0.56 | 1.00 | one glint crosses the marble left to right |

**Nothing a Check measures may change its box.** The `projects-panel` Check reads
the chrome one frame after scrolling here, exactly where the wake starts. A light
scaled up from nothing or a zoomed recording would make a pass depend on how fast
the machine is. So the Frame is touched only in paint: opacity, a `clip-path`, a
`filter`, a rotation of the reload's `svg` inside its measured box, and
pseudo-elements. The veil and the glint carry `pointer-events: none`, which keeps
the Check's `elementFromPoint` probes answering the Frame.

**The points are the one thing that travels.** The Check reads their column as one
box, and `translate` moves no layout. The `moments` Check needs them to: it reads
this Timeline through `data-projects-panel-point`, and something has to move
between progress 0 and 1. The copy may not travel because it arrives during the
turn. The points arrive after it, on a page standing still.

**Every rule is gated on `data-projects-panel-waking`**, which is present only
short of progress 1. At rest there is no filter, layer or pseudo-element left. It
also means a reader with no script, or who asked for stillness, gets the window
lit: nothing is hidden in the stylesheet and uncovered later.

**The window's half of the Timeline writes its custom properties on the stage**,
and tweens the lights in pairs, so the reflection wakes with the window. Nothing is
written on the Section's root per frame; only the gate is, twice a wake.

**Where it fires.** In the band, within two pixels of this Section's resting place,
so a turn away starts the window going dark at once. The two pixels are needed
because ScrollTrigger's `isActive` is false exactly on its own start. Going dark
takes half the time. Outside the band it wakes when the stage's top is 70% of the
way down the window or higher, and goes dark when the Section has gone. A reader
already here when it mounts, as on a deep link, is given the resting composition.

**Keep the glint narrow.** Its hot core is about a twentieth of the slab across. A
band a third of the slab wide reads as haze over the stone;
`docs/agents/plinth-marble.md` has the angular rule.

## The Frame

A body, a glass titlebar with three lights, two chevrons, an address field holding
a reload glyph, a share glyph, and the recording.

### The render's table, and why it is centres and widths

The design render gives two numbers per control, both shares of the Frame's width:

| | centre | width |
| --- | --- | --- |
| titlebar | | 3.4583% tall |
| corner | | 1.6333% |
| lights | 2.04% (first), 1.52% pitch | 0.95% |
| back / forward | 10.66% / 12.95% | 0.54% |
| address field | 50.19% | 39.45% wide, 2.07% tall |
| reload | 0.8% inside the field's right edge | 0.87% |
| share | 92.22% | 1.20% |

Each is a Token, and **every gap in the stylesheet is computed from the pair either
side of it**: the distance between two centres less the two half-widths. Do not
write a gap as a length. A gap is two controls' business, so moving one glyph then
means re-deriving its neighbour's number, and a flattened gap can disagree with the
table without saying so.

Decisions that differ from the render:

- **Seven glyphs, not ten.** The sidebar toggle is out because the application in
  the recording has no sidebar. The new-tab plus and tab pile are out because a
  loopback page could do nothing with them. Share stays as the one with a future: a
  link to the repository.
- **The address field is drawn on the Frame's middle**, not at its measured 50.19%.
- **The reload's clearance is declared.** It belongs to the field and travels with
  it. Its measured centre left 3.4px at a 1033px Frame, which read as a glyph
  shoved against a wall.
- **The lights are coloured.** The render's grey discs are what macOS draws on an
  unfocused window.
- **The band round the content is 0.** The render has 0.816% down both sides and
  the foot, flush at the top. Drawn, it made two borders, because the clip carries
  about 10px of the grid's own white `--page-inset` inside the file.

### How the window is put together

- **The window's corner is a percentage of its own box**, given as two values, the
  second multiplied by the Frame's ratio. It cannot be `cqw`: an element is not its
  own container, so the unit resolves against the viewport. One value alone draws
  an ellipse on a box this shape. The titlebar's corner is the same share in `cqw`,
  which it can use, and the Check asserts the two are equal.
- **The rim is an element.** `.projects-panel__rim` is at z-index 2, above the
  recording and above the titlebar's 1. An inset `box-shadow` on the Frame paints
  under every child, so the recording covers it and the window has no edge. A
  `border` would put the edge inside the titlebar.
- **The titlebar draws no rim of its own.** The window's runs across it, in front.
  Behind, it would show through a 0.135 tint but not the shipped 0.75, and the
  window would be outlined on three sides.
- **The Frame is `container-type: inline-size`**, so every length in the chrome is
  a share of the window and the reflection's copy works itself out. Not `size`: the
  height comes from `aspect-ratio` and size containment would remove it.
- **The stage must not be a stacking context.** The Frame paints over the
  subheading and the Plinth paints under the Frame, and both fail if the stage
  traps the Frame's z-index. No z-index, opacity, filter, transform or isolation on
  it; the Check asserts all five. Move it with `left`, not `transform`.
- **The titlebar is over the recording** by z-index, because it is a lens and has
  to be in front of what it bends. The content box is flush on all four sides and
  runs under it. If the box started below the strip, the Lens would refract a flat
  fill and show nothing. The box takes `border-radius: inherit` and
  `corner-shape: inherit`.

The clip's white margin is recapture.mjs's to remove, by trimming the encoded frame.

**The chrome is inert, and it is said twice**: `pointer-events: none` on the row,
and no button, link or `tabindex` in it. The photos site binds to loopback, so
there is nowhere to send anyone. `aria-hidden` is on the stage rather than on each
half so that the reflection inherits it. Every length is measured from a glyph's
centre, so making one live later is only a change of element.

### The Lens, and its two rungs

`lens.ts` is the material and `CONTEXT.md` defines the word. Every
`--projects-panel-lens-…` number was chosen by looking, in `design/frame-glass/`,
which plays the real clip in a real Frame. The code is a port of
`chrisJuresh/photos` `ui/src/lib/glass.js`, itself a reduction of
iyinchao/liquid-glass-studio. It keeps upstream's names, because upstream's shader
is where each setting's meaning lives.

| part | mechanism |
| --- | --- |
| refraction | an SVG `feDisplacementMap` inside `backdrop-filter` |
| dispersion | that pass three times at three scales, screened together |
| Fresnel | `::before`, a flat wash on a masked ring |
| glare | `::after`, a conic gradient on a masked ring |
| blur, saturation, tint | ordinary CSS driven by custom properties |

The displacement map depends on the pane's size and the optical Tokens and on
nothing else. It is rebuilt on a resize, never on a scroll, the Turn or a theme.

**The two rungs are `refracting` and `frosted`.** The `.projects-panel__bar` rule is
the frosted rung: tint, blur, saturation and both rings. The refraction is spliced
into the same filter through `--lens-pre` or `--lens-post`, before or after the
blur. Exactly one is filled; there are two because CSS cannot reorder a list from a
variable.

**The fallback reads back what the engine kept.** Only Chromium runs `url()` in a
backdrop filter, and an engine that does not drops the whole declaration, blur
included. So `lens.ts` sets it, reads the computed value, and empties the slot if
the `url()` did not survive. `data-lens` is written from that readback.

Four things are easy to get wrong, and silent:

- **The glare follows the surface normal, not the direction from the centre.** They
  match only on a square. The strip is 36px tall in a window 1033 wide, so its top
  edge is 177° of the sweep round the centre and each end cap under 2°. Read off the
  position angle, the corners go unlit and the brightest part lands in three pixels
  of end cap. The stops are walked along the outline instead. The symptom of
  undoing it is a reflection that looks nearly right and a strip that looks wrong.
- **`corner-shape: superellipse()` takes the logarithm of the exponent.** The Token
  is the exponent (2 is `border-radius`'s arc, 4 a squircle) and `lens.ts` writes
  `log₂` of it. Passed raw, 4 paints an exponent of 16. The stylesheet's default is
  1, the circular corner, for a page whose script never ran.
- **The shape is written on the Frame, and every box cut to it says `inherit`.**
  Written on the strip alone it never reaches the rim or the content box, and two
  corners of one radius and two curves are drawn on the same pixels. No Check
  asserts this.
- **The map's radius is the painted radius, read off the pane.** A separate setting
  would refract an arc the paint never drew.

The reflection gets the frosted rung on purpose. Its titlebar is about 1.2px tall,
which leaves a displacement map no room.

### The small-Frame reduction, and why the gate is the Frame

Below 520px of Frame the chevrons, the reload, the address text and the share glyph
are dropped. On a 390px phone a chevron would be under 2px wide. The lights and the
field stay, and still read as a browser window.

It is a container query and not a media query, because a short wide window draws a
small Frame: at 1440x450 the Frame is 497px and the reduction fires. The Check
measures at that window for this reason.

### What the Check holds, and what it was shown to catch

`scripts/checks/checks/projects-panel.mjs`. Every assertion reads the Token it is
about off the page, so moving a measured share moves the glyph and the expectation
together. What fails is a broken relationship. Each of these was applied alone,
rebuilt, and seen to fail:

| broken | caught by |
| ------ | --------- |
| a gap written back as a coordinate | that glyph's centre, and every one chained off it |
| the window's corner in `cqw` | the window's and the titlebar's radii disagreeing |
| the content box off its band | its inset on that side |
| `@container` changed to `@media` | every glyph still drawn at 1440x450 |
| `z-index: 0` on the stage | the stage having become a stacking context |
| the head's negative bottom margin dropped | the drop into the second line |
| the fall added to the stage and not to the second line | the drop into the second line |
| the Kernel's restated stone drifting | `turn`, in px, and the slab's corner |
| a padding back on the Section's right or foot | the slab's corner, across and down |
| the reach dropped | the slab's corner at 1920x980, and nothing at 1440x900 |
| the width branch on `100vw`, so the reach goes negative | the gutter beside the points |
| `aria-hidden` off the stage | the chrome back in the accessibility tree |
| a button added to the chrome | a focusable thing in an `aria-hidden` subtree |
| the address field's height halved | its measured share |
| the reload placed at its own absolute centre | its clearance inside the field |
| the address field moved off the Frame's middle | its centre |
| the titlebar's share raised to 0.04 | the strip covering 57.60 of the clip's 50 clear rows |
| a poster from a clip cut without the clearance | its first 49 rows not lying flat |

Three Token moves must not fail, and do not: the drop to 0.4, the corner to 0.03,
and the titlebar's share down to 0.03.

**The centre tolerance is 0.0003 of the Frame's width, on purpose.** That is 0.29px
at 1440x900. A gap flattened into a coordinate can be out by as little as 0.0005,
so at three quarters of a pixel the first row of that table passes. 0.0003 is still
fifteen times the disagreement the chrome shows.

**The frosted rung is driven, not predicted.** The Check declares the strip's filter
without the two slots and resizes, so `lens.ts`'s own readback writes `frosted`. No
one looks at that rung otherwise.

**A Check may read a file on disk** when what can break is an agreement between two
artefacts, such as the titlebar's height and the rows the clip was cut with. Nothing
on screen looks wrong when it does.

**It asserts nothing about how the material looks**: which rung resolved, and that
the strip is made of something, but no colour and no glyph's drawing.
`scripts/checks/NOTES.md` has the rule.

## The Plinth

The marble slab the Frame stands on, the reflection lying in it, the contact shadow
where the two meet, and the recording.

### Every length is a share of the FRAME's width

The Plinth is something the Frame stands on, so its depths are distances from the
Frame's edges and shares of the Frame's width. The composition's would need
converting back in four places.

**Depths** are shares of `--projects-panel-frame-w`, which is derived: `9c + 8g` of
the composition's width.

**Horizontal lengths are percentages of the stage**, `something / (10c + 9g) ×
100%`, so they resolve against the box the grid laid out. The Frame's own
`margin-left` is one of them. Keep them all on that box. The reflection is placed
off the slab and the Frame off its margin, so if one reads a derived length the
reflection stops lying under the window it reflects. Above 1100px the derived width
and the laid-out one agree; in the stack they do not.

### The four numbers, and what each is

| | share | what it is |
| --- | --- | --- |
| behind | 0.019597 | the marble between the slab's back edge and the Frame's foot |
| top | 0.016876 | the visible marble in front of the Frame, and all the reflection lies in |
| front | 0.070024 | the front face, and the block turning under at its base |
| overhang | 0.094719 | how far the slab hangs off the Frame at each end |

`design/plinth/build-slab.py` states them again, as `BEHIND`, `TOP_FACE` (`behind`
plus `top`), `FRONT_FACE` and `NEAR_HALF` (half a Frame plus the overhang), because
the block is rendered at the shape it is drawn at. They also frame its camera, so a
change made in one place only does not stretch the picture: it moves the block.

- **`behind` is not zero.** The Frame stands on the top face, not at the back of it.
  The strip is hidden under the window in the middle and visible at both ends.
  Without it the block reads as a lit strip.
- **`front` is more than the render shows.** The render's face measures 4.52%, but
  its picture is cut off there with the stone still lit.
- **They are unitless** because `top` is both the depth of the face and the share of
  the window it is tall enough to show.

### In flow, and pulled back up

The slab is in flow under the Frame. Placed absolutely at `top: 100%` it draws the
same picture, but the stage is then only as tall as the Frame, while the fit
constant counts the Plinth's depth.

It starts `behind` above the Frame's foot and a negative top margin of the same
length pulls it back. The box is `depth + behind` tall and costs the flow only
`depth`, the 0.0869 the fit counts.

`background-size` is `100% 100%` and not `cover`. The plate is rendered at this
box's aspect ratio, so stretching it is an identity and `cover` would crop it.

### The slab ends on the page's right edge, and the Frame does not move

The Frame is flush with the composition's right edge and the slab overhangs it, so
the slab needs room the composition does not have. The Kernel's width branch finds
it by spending the page across on both:

```
  side + W + stone × W = page across   →   W = (page across − side) / (1 + stone)
```

`stone` is `--landing-plinth-share`, the overhang times the Frame's share of the
composition: 0.094719 × 0.746923 = 0.070748. The whole drawing narrows, gutters
included, so the points lose no clearance.

**Never move the Frame or the stage left to make that room.** It puts the window
over the points: 42px of live text at 1600x1000 when it was tried. The Frame may
occlude the subheading, which is set for it, and never the list.

**Use `--page-across` and not `100vw`.** `100vw` counts a classic scrollbar's gutter
and the boxes do not, so the slab's corner would land 15px past the edge.
`src/kernel/ground.css` owns that length.

`overflow-x: clip` on the Section still matters. Outside the band nothing solves for
the stone, so in the stack and at the narrow end of the wide-and-short regime the
slab runs off the edge. It is `clip` and not `hidden`, which would make the Section
a scroll container.

### And where the drawing cannot be wide enough: the reach

Where the height branch binds, the drawing is narrower than the page has room for
and the width solve cannot reach the edge. The stage then carries the Frame and the
slab out together:

```
  --projects-panel-reach = page across − side − (1 + stone) × W
```

That is the width branch rearranged, so it is exactly 0 where that branch binds, and
it cannot be negative because `W` is the smaller of the two. Right is the safe
direction, because it moves away from the points. The Check fails if the gutter
beside them is ever less than the composition's own.

The stage moves by the reach. The copy and the points grow by it, through a negative
right margin, so there is no second copy of the column arithmetic:

| block | its right edge | why |
| --- | --- | --- |
| the copy | the Frame's right edge | the paragraph and the window under it are one block |
| the points | one gutter short of the Frame's left edge | otherwise a widening gap opens beside the window |

**The height branch is an ordinary case.** A maximised browser gives up about 100px
of its screen to its own chrome, so 1920x980 is a common window, and there the reach
is 168px. At 1440x900 the width branch binds and the reach is 0. Measure the band at
heights a browser really has, with the scrollbar a reader really gets, and on both
branches: at 1440x900 alone, or with scrollbars hidden, a broken corner passes. The
Check measures at both windows and reports which branch each took.

### And its foot is on the page's bottom edge: the fall

Where the width branch binds, the drawing is shorter than the screen.
`--projects-panel-fall` spends the difference inside the composition, so that the
Plinth's foot is the page's foot. Three things in row two come down by it: the
stage, the subheading's second line (so the Frame still bites into it), and the
points (so that line does not land on them).

The fall is the Section's own box less the lengths its two rows are built from, all
of them variables the Section already has. Do not write it from the fit constant:
that carries slack, and the stone would miss the page's foot by it.

**In the band the page's margin is on the left and nowhere else.** The top's is
spent by the landing, and the foot's and the right's belong to the stone.

- A bottom padding adds to a box the fall has already filled, so the Section comes
  out taller than its resting place allows for.
- A right padding caps the grid track without saying so once the side margin is over
  about 6% of the page across, as on a tall narrow window. `--projects-panel-w` then
  over-states the box that was laid out and the marble stops short of both edges:
  41px across and 15px down at 1100x1440.
- The height branch subtracts one margin and not two, for the same reason.

The composition also stands at the Section's top edge rather than centred. The
landing measures the masthead's drop from that edge, so centring would put the
masthead's slot off the word.

Swept over the same 120 windows, the slab's corner is within 0.1px of the page's.
The Check allows half a pixel, on both axes.

### The reflection is a clone, and it is life-size

`reflection.ts` clones the Frame into the marble and the stylesheet does the rest. A
second copy in the markup would drift from the first and nobody would notice.

**The clone runs before the other two scripts.** `clip.ts` then hands sources to
every recording on the page and `lens.ts` gives every titlebar its material, and
neither has to go looking for the copy.

**Fold it; do not scale it.** A planar mirror's image is the same size as the
object. The strip is short because the slab is short: `top × ratio`, 3.28%, is the
share of the window the face is tall enough to show. Applied as a scale it squashes
the whole window into sixteen pixels and draws a grey band. The transform is
`scaleY(-1)` about the contact line, and the box's `overflow` does the cutting.

- **No `blur()`.** The stone's roughness would spread the image by about a pixel,
  which is not worth a filter over a moving picture every frame.
- **Plain alpha, not `screen`.** The plate already carries the room's light on its
  top face, so `screen` adds it twice. Alpha also lets a dark reflection darken the
  stone.
- **The strength barely falls with distance.** Fresnel at the material's IOR of 1.55
  gives 0.526 at the contact line and 0.507 at the front edge. Fading to nothing
  leaves a dead band at the front, so the mask ends at 0.62.

**With no script there is marble and no reflection**, which is deliberate. The
Check's scripting-off pass asserts it, and that is also how it knows the copy is a
clone and not markup.

### The contact shadow

The cue that the window touches the stone. It cannot be baked into the plate: the
Frame's foot lands somewhere different at every width.

- **It covers the top face and stops there.** The front face is lit from in front of
  the block, so the window occludes none of it.
- **The ends fade**, because a hard vertical edge at the Frame's corner reads as a
  drawn rectangle.
- **It is above the reflection.** Strictly an occlusion leaves the specular alone,
  but a reflection at full strength right up to the window's foot looks lit from
  underneath.

### The recording, and the two elements showing it

`docs/agents/recapture.md` is how the clips are made. There are two: `photos-grid` in a
browser window, and `photos-phone`, which is the vault's own phone layout.

**At 640px and below the Frame is a phone** and plays the phone's clip. The query is
written twice, in `clip.ts` (`NARROW`) and in the component's sheet, and has to stay
equal. Only the clip for the window is fetched, and turning a phone past 640 swaps it.
The wide poster is in the markup and is fetched on a phone too, because an element has
room for one. The phone's screen is the recording's exact shape, so nothing is cropped,
and the page is filmed with room above its title for the camera drawn there.

**The elements ship with a poster and no source.** `clip.ts` names the files, and
only if the reader has not asked for reduced motion, so that reader fetches nothing.
A CSS rule cannot decline a fetch, and `preload="none"` still fetches when it plays.
Each `<source>` carries the media query too, as a second refusal. `muted` is what
lets `autoplay` run.

**It is `cover` from the top edge.** The recording is 1440x900 and the content box
is not that shape, so something is cropped. All of the crop comes off the bottom, which
keeps the vault's toolbar where a window's content starts.

**The titlebar covers the clip's first 49.8 rows** at every window: 0.034583 × 1440,
because the clip is scaled to the Frame's width and the strip is a share of the same
width. The page is therefore filmed with 50 rows of its own white ground above the
vault's toolbar. `design/censor/capture-frame.mjs` holds the number.

**That clearance is a ceiling.** A shorter titlebar is free. A taller one puts the
vault's toolbar under the glass and means re-cutting the clip. The Check asserts
both halves: that the strip fits in the 50 rows, and that the poster really opens on
that many rows of flat light ground.

**The reflection's copy is served late**, after the lead's first frame. Two elements
asking for one URL at once are not reliably coalesced, and waiting makes the second
fetch a cache hit. The marble is a still until the clip starts. It is a second
element and not a canvas fed from the first, because a canvas needs a script running
every frame.

**The recordings' URLs carry a `?v=`.** They are assembled in script, where the build
cannot fingerprint them, and the deployment caches them as immutable.
`design/censor/recapture.mjs` changes it when it films.

### Which stone

`docs/agents/plinth-marble.md` is the authority on which plate is drawn and how it
is made; read it before touching `design/plinth/`. Whatever is named has to be lit
in the dark room.

`--projects-panel-plinth-src` in `tokens.css` is the only declaration of it.
`design/legacy/plinth-studio.py` rewrites that one line and expects to find exactly
one.

A plate is an asset, and assets are normally Content. It is a Token because the
build fingerprints any `url()` it can see in a stylesheet, so a re-rendered plate
gets a new filename by itself. In `content.ts` it would need a digest kept by hand.
The Kernel's Effect Stack makes the same choice for its textures, so change the two
together.

### What the Plinth's Check holds, and what it was shown to catch

The same file as the Frame's, and the same rule. It adds a pass with scripting off
and one with reduced motion, where not one byte of the recording may be requested.
Each of these was applied alone and seen to fail:

| broken | caught by |
| ------ | --------- |
| `reflection.ts`'s `appendChild` removed | no Frame in the marble |
| the fold written as `scaleY(top × ratio)` | the copy shorter than the window |
| the depths taken as shares of the composition | the depths, and the stage's foot |
| `top` and `behind` swapped | the depths, and the reflection's own |
| the plate at `background-size: cover` | the plate no longer stretched to its box |
| the slab at `position: absolute; top: 100%` | the stage ending at the Frame's foot |
| the contact shadow's `content` removed | the Plinth drawing no shadow |
| a `src` on the recording in the markup | the markup source, in both elements |
| the crop re-centred to `50% 50%` | the object-position, in both elements |
| the reduced-motion refusal disabled | sources served to a reader who asked for stillness |
| the reflection box at `overflow: visible` | the box no longer clipping |
| the slab given one overhang instead of two | the two ends disagreeing |
| a second Frame written into the marble in the markup | the copy's element count, and the no-script pass |
| the shared top face given the slab's ends | both edges of the reflection and the shadow |
| the shared top face made the whole slab deep | the contact line and the depth |
| the `poster` attribute deleted | `astro check`, because the import goes unused |

**The depth tolerance is 0.002 of the Frame and the horizontal one 0.1px.** Depths
are shares of a derived width, which can over-state the laid-out Frame, and
horizontal lengths are percentages of the box itself. 0.002 is still under the
0.0027 between `behind` and `top`, so swapping them fails.

**It asserts nothing about the marble**, the reflection's opacity or the shadow's
stops. Those are judged by eye and are the author's to set.
