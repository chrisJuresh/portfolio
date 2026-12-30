# The Editor

The local tool the author changes the Portfolio with. It serves the real page with
a panel over it: click text to change it, drag a control to change a number,
measure anything, and Publish commits and pushes. Changing Content, Tokens or a
Bake's parameters is the author's job, done here. An agent does it when asked to.

```bash
pnpm editor
```

```bash
pnpm editor -- --no-build --port 8790
```

It builds this tree, serves that `dist/`, and prints a URL. It builds first because
a stale `dist/` is loud about Content (the field is reported as not found) and
silent about Tokens (the control is right and the page under it is a build old).

Click any text, type, Enter; clicking away commits too, and Escape puts it back.
The panel has six surfaces:

- **Content**: every Content field of every Section, including the ones the page
  speaks without drawing.
- **Tokens**: a control per Token, for every Section and every part of the Kernel
  with a Tokens file.
- **Motion**: a scrub per Timeline.
- **Bakes**: the Python generators and every number each is run with.
- **Measure**: pick anything, move it, resize it, change its text size. It hands
  back an **Annotation** and, if asked, writes an **Override**.
- **Recording**: every measurement of the session as one document to paste to an
  agent. It writes nothing.

**Never open the Editor through the in-app preview or `preview_start`.** Those
serve the main checkout, so in a worktree the author would edit one tree's Content
while looking at another's. The Editor serves the tree it is run from.

**Do not start it to try something out.** It writes real source files. Drive it
from a script only against temporary copies, the way the Check does.

## The shape, and why it is this shape

There are four write boundaries (ADR 0004), and everything else is a way of calling
one of them:

| boundary | file it writes | how |
| -------- | -------------- | --- |
| `lib/content.mjs` | a Section's `content.ts` | replaces one string literal's bytes |
| `lib/tokens.mjs` | a `tokens.css`, or a file in `src/kernel/tokens/` | replaces one value's bytes |
| `lib/bakes.mjs` | a Bake's `params.json` | re-serialises the file |
| `lib/overrides.mjs` | `src/overrides.css` | re-serialises, guarded by a round trip |

They are four parsers rather than one general one, because each has to understand
its format exactly. What they share is `lib/sections.mjs`, which resolves the path,
reads, calls the boundary and writes. The tests are on the boundary functions, at
the bytes, because a bug here corrupts a source file instead of showing on screen.

**Content and Tokens files are never parsed into an object and written back.** They
hold comments, a schema, authored line breaks and the paragraphs that say what each
number does, and re-serialising would lose all of it. Each `write` re-reads its own
output and requires the same fields or declarations in the same order with one
value changed, so a parser bug is a refusal rather than a damaged file.

**A Bake's parameters re-serialise because there is nothing in that file to keep.**
Everything authored about a parameter is in `recipe.json`, which nothing here
writes.

**The Overrides re-serialise because the Editor wrote every byte of the file.**
`parse` accepts only the bytes `render` would have produced, header included, so a
hand edit stops the tool instead of being overwritten by it.
`scripts/check-source.mjs` runs the same `parse` at build time, so the refusal
usually arrives at a build rather than at the next drag.

## What it will and will not write

It writes Content, Tokens, a Bake's parameters and Overrides. It never writes
markup, a component, a Variant sheet, a script or a `recipe.json`.

**A request carries a name and never a path.** The route decides which kind of file
is written, every file name is a constant of `lib/sections.mjs`, and that module is
the only thing that turns a name off the wire into a path. A name has to match
`NAME` and be on disk before any path handling runs. `sections.test.mjs` asserts
this against every resolver. The names:

- A **Section** is its folder under `src/sections/`.
- A **part of the Kernel** is `kernel-<stem>`, for `src/kernel/tokens/<stem>.css`.
  A Section folder beginning `kernel-` is not discovered, so the two cannot collide.
- A **Bake** is its folder under `design/bake/`.
- The **Overrides** file has no name. There is one, and a request carries a
  selector and declarations instead.

`NAME` is exported, and Publish builds the paths it recognises in `git status` out
of it. Do not write a second, looser copy: it decides what gets committed.

**The Rail's words are out of reach.** Content is discovered under `src/sections/`
and nowhere else, so `src/kernel/rail/content.ts` is changed by hand.

What each boundary accepts:

- **Content is only strings.** An array or an object is a Section's structure, and
  is refused by name. So are an empty value, control characters and anything over
  4,000 characters. A string authored as a sum of literals comes back as one
  literal on one line; that is the only formatting change made, and writing an
  unchanged value returns the source untouched.
- **A Token is only a value.** Refused: `;`, `{`, `}`, comment markers, `!`,
  unbalanced brackets, control characters and anything over 300 characters.
  Nothing is escaped, because escaping would mean guessing what the author meant.
  No property name, selector or rule is ever written, so the grammar
  `check-source.mjs` holds these files to cannot be broken from here. That script
  runs this parser over the Kernel's Tokens files too, because one declaration it
  cannot read takes every control in the file down.
- **A Bake's `params.json`** is a flat object of strings, sorted, two-space, one
  trailing newline, holding only the values moved off the recipe's defaults. A
  value put back to its default loses its line. A number has to be a number and an
  option has to be one the recipe lists.
- **An Override** may set `display` (to `inline-block` only), `font-size`,
  `translate`, `width` and `height`, each `!important`, on a selector that starts
  at `:root`. The file holds at most 64 records.

**Every changing route requires an `x-editor: 1` header.** The server answers on
localhost and writes source files, so any page in any browser tab can reach it. A
custom header forces a cross-origin request into a preflight, and nothing here
answers one.

**Nothing about the Editor ships.** Its stylesheet and script are injected into the
Editor's own HTML responses, and `scripts/` is not among the trees
`assemble-dist.mjs` copies. The Check asserts that the built page carries no trace
of it.

## How a click finds a Content key

Nothing in the markup says which field it draws, and nothing should: that would be
an attribute per string, shipped to every reader for a tool's sake. The binding is
made by matching. An element whose own text is exactly one Content value of its
Section is that field.

**The value matched against is the one the served build was made from.** The server
captures every Content value at startup as `built` and reads `value` off disk per
request; the surface finds an element by `built` and shows `value`. That is what
makes an edit survive a reload, because the served page still says what the build
put there. Matching on the current value would lose every field already edited.

- **Two fields holding the same string are left unbound.** Picking one would edit a
  field the author was not looking at. Both are in the field list.
- **Only an element that wholly owns its text is clickable.** Where a `<span>`
  inside holds a second field, one edit would rewrite both, and a `contenteditable`
  parent cannot stop the author deleting the child. Those go through the field list.
- **Matching is done trimmed**, because markup adds whitespace. The click path puts
  the original leading and trailing space back; the panel's input is the raw value.

A bound element carries `data-editor-key` for reading in devtools, and
`data-editor-section` and `data-editor-field` for anything that consumes it. Do not
split the composite: a field key has dots of its own (`work.entries.0.org`).

## How a Token finds its control

**Nothing lists them.** Controls come from parsing the Tokens files, so a newly
promoted number gets one for free. The Kernel's Tokens files are `@import`ed first
by the stylesheet that draws from them, so that stylesheet's own corrections (the
Effect Stack's narrow-window `@media`, for one) stand after the values they correct.

**A key is `<rule index>:<property>`**, because one property can be declared twice:
`--front-screen-thumb-at` is on the Section's root and again under
`:root[data-theme='dark']`, and those are two Tokens with two controls. `write`
requires the property at that index to match, so a key made against an older file
is refused.

**The control is read off the value.** A number is a slider and a box; a hex or an
`rgb()` is a colour and an alpha; everything else is a text box. A `clamp()`,
`calc()`, `color-mix()` or `var()` is a relationship, and dragging one end of it
would destroy it (ADR 0004).

**A slider's range is four times the value the session started with**, on the side
of zero that value is on. It is taken from the starting value and not the current
one, or it would move under the finger dragging it. The number box beside it is not
limited to that range.

**Groups and labels are the file's own comments.** A comment heads the declarations
under it until the next comment or the next rule. A Token added without a comment
lands in the group above it.

### A drag previews; a release writes

A Token's page and its file are two different things. The value is baked into the
built stylesheet, so writing the file does not move the page. The surface keeps a
`<style data-editor data-editor-preview>` of its own in the document and previews
through that; only letting go writes the file. The Check asserts the two halves
separately.

- Each previewed declaration uses the selector it was declared under, so it has the
  same specificity and wins only the tie. Dragging the light theme's value must not
  move the dark theme's.
- The sheet stays after the write, because the build still holds the old value. A
  Token back at its starting value loses its declaration.

**A Token read by script moves live only if the Section reads it late.**
`front-screen/timeline.ts` reads its feel Tokens once per gesture, so a drag moves
the next flick; a value read once at mount takes a reload. That is the Section's
decision and nothing here can tell the two apart.

**Keep previewing through a stylesheet that carries `data-editor`.**
`src/sections/eater-map/redraw.ts` observes `style[data-editor]` and rebuilds its
generated geometry when an `--eater-map-` declaration in it changes. Preview any
other way and those Tokens drag and move nothing, with no error. The Check drags
one on a real page to hold this.

## Scrubbing a Timeline

The Motion surface is in `client/tokens.js` with the Tokens, because a duration and
an easing are Tokens: change one, then scrub to the moment it shows.

**Hold a Timeline before seeking it, always.** A scrubbed Timeline is recomputed
from the scroll position on the next tick, so a bare seek lasts about one frame.
Moving a scrub holds automatically, and the playhead stays until the author
releases it back to the scroll. While nothing is held, each readout follows the
scroll.

**The list is not complete at load.** A Section registers its Timeline when it
mounts, as the reader approaches, so the list is rebuilt from
`window.portfolio.timelines` on every `section:mounted` event.

## The Bakes, which are the second speed

A Token moves the page in the frame it is dragged in. A baked parameter moves
nothing until its generator has run, so this surface writes on release and then
does nothing until Re-bake is pressed.

**A Bake is a folder under `design/bake/`.** `recipe.json` is authored and
committed: what the Bake is, what it needs, the command, and each parameter's
default, label, range and note. `params.json` holds what has moved off those
defaults, and is absent until something has.

**The generator reads the same two files**, through `design/bake/tuning.py`, so a
run from a shell and a Re-bake use the same numbers and there is nothing to paste
back. `python design/bake/tuning.py [name]` prints the effective values. An absent
`params.json` is normal, a tuned key the recipe no longer declares is ignored, and
a generator asking for an undeclared key fails.

**A parameter reaches its generator one of three ways, and the recipe says which:**
a `{key}` in the command is substituted, a parameter declaring `arg` becomes that
flag, and everything else is read out of the files. Give a parameter one route
only. `add-stone.py` takes flags for everything, and putting those in a file as
well would be a second way to say the same thing that a shell run would not see.

**Nothing is previewed, on purpose.** A canvas or shader approximation of a
generator is a second pipeline to keep in step with the first, and it drifts. The
surface shows the exact argument list Re-bake will run instead.

**A failed run is the ordinary answer on a fresh checkout.** Every generator needs
something this repository does not carry: a raw frame, two large textures, Blender,
fonts. So `needs` is shown above the button. A failure keeps the tail of the output,
because that is where the reason is, and a program missing from PATH is reported as
that rather than as an exit code.

**A run is polled every 1.2 seconds**, because a request held open for minutes times
out. The poll goes to `/bakes` and not `/state`, which re-reads every Content and
Tokens file. One run at a time per Bake, since two runs of one generator race for
the same output; different Bakes may overlap.

**The whole surface is redrawn on every write and every poll**, so anything the
author was doing has to be restored by hand: which groups are open (keyed per Bake,
because two recipes may share a heading), and which control has the keyboard (found
again by its `data-editor-…` attribute, focused with `preventScroll`). A new control
needs such an attribute, or it loses focus after every nudge.

### A success rebuilds, and the recapture is the part that is not optional

After a successful bake the server runs `pnpm build`, recaptures its baselines, and
the page reloads.

- **The whole build and not only the assembly.** The corner pictures are fetched at
  run time, but the two Texturelabs plates are named in a `url()` and fingerprinted
  into the bundle. Assembling alone would show the new asset for one and the old for
  the other.
- **Both baselines, Content's and Tokens', are recaptured.** Elements are matched
  against what the served build says, so an old baseline would report every field
  edited this session as not found.
- **The build is `spawn`ed and never `spawnSync`.** A synchronous build blocks the
  server's event loop, and the page's poll fails with `ECONNRESET`. No unit test
  shows this.
- **The reload takes the session with it.** The Recording, kept changes and the undo
  stack live in the page. Copy the Recording before re-baking.

A re-bake therefore costs a build even when the generator takes seconds, and the
report says separately whether the generator finished and whether the build did.

### The recorded marble comparison is not re-run

**The plinth Bake renders one stone and never a built-in, and never `all`.**
`blender -b -P design/plinth/build-slab.py -- all` overwrites the plates the marble
comparison was judged from. The Bake's parameters are one stone, which
`tuned_stone()` in `build-slab.py` adds to `CANDIDATES`; a name the file already
defines is refused. `BUILT_IN_PROC` is snapshotted before that, so the `proc` group
still means the four built-ins.

### Where the five went

The HTML tuners the Bakes surface replaced are described in
[`design/legacy/README.md`](../../design/legacy/README.md), including which are
still there to open.

## Measuring: an Annotation, and optionally an Override

For every change that is neither a word nor a Token. Click anything, then drag it,
drag a corner, scrub a row by its label, or type a number.

**Being on this surface is what arms it.** While it is in front a click picks an
element instead of editing text; leaving it disarms. An arm that was never undone
would leave the whole Editor unable to change text.

**Picking.** A click picks the deepest element under the pointer, which is rarely
the box the author means, so the breadcrumb lists its ancestors. `↑` climbs to the
parent; `↓` goes back to where `↑` came from, or to the first child if there is
nowhere to go back to. `Escape` drops the selection. The keys stand down while the
focus is in the panel.

**A press inside what is already picked does nothing until it resolves.** Past three
pixels it drags the selection; released sooner it is a click, and picks the deepest
element. Both halves matter. Re-picking on press would make a box chosen from the
breadcrumb impossible to drag by its children, and never re-picking would seal every
parent shut. "Inside" means a descendant in the DOM and not a point within the box,
because elements overlap: the Projects Panel's Frame is drawn over the subheading at
some widths.

### A drag reaches no file

Moving and resizing writes inline styles: `translate`, `width`, `height`,
`font-size`, and a few more described below. *put back* restores the inline values
the element had.

- **They are `!important`**, or an element with a standing Override could not be
  measured: the Override would win and the drag would do nothing.
- **`translate` is written as base plus delta.** The element may already have one,
  from its composition or an Override. An Override replaces it, so the Annotation
  and the Override carry the absolute value and never the delta.
- **An inline box is promoted to `display: inline-block`**, because `width`,
  `height` and `translate` do not apply to a `<span>` or an `<a>`. The report line,
  the Annotation and the Override all say so. A promotion with nothing dragged is
  not enough to write an Override.
- **A measured size is a border box and a written one is usually a content box.**
  `lib/boxes.mjs` subtracts padding and border on the way out. Do not write
  `box-sizing: border-box` instead: that is a second change to the box model, which
  the measurement would then have to declare.
- **Every number is read back off the page** after each change, so a box the layout
  caps reports where it landed and not where it was dragged.
- **Every box property a preview may write has to be in `WRITES`** in
  `client/measure.js`. That list is what *put back* restores. The text size is
  restored separately, on the elements that hold it.

**A corner resizes from the corner opposite it.** `lib/corners.mjs` is the
arithmetic. Three of the four corners move the box as well, by `translate` and never
`left`, which keeps a resize inside what an Override may write. The size is clamped
at zero first and the move derived from it, so a box dragged through itself does not
wander. Sizes are resolved once, at pointerdown, because reading them per frame
compounds and outruns the pointer.

**An anchor the layout will not hold is reported and not fought.** A box placed by
auto margins or `flex-end` moves its other edge as it narrows. `drift()` says so
when the anchor moved more than a pixel. It is measured from where the resize
started and not from the pick, or it would fire on every "move it, then size it".
Correcting for it would be computing a position, which ADR 0004 rules out.

### A row backed by a Token writes; a row backed by nothing does not

A Token is a named number the author may move. A coordinate in a composition is not.
So releasing a row whose length is declared as exactly `var(--a-token)` writes that
Token, and releasing any other row stays a measurement and leaves as an Annotation
or an Override. This is ADR 0004 and not an unfinished half. Nearly every text size
in the Sections is a Token, so scrubbing one usually writes.

The write goes through the Tokens surface's own `writeKey`, so the page, the control
and the file move together. Then `repick()` drops the inline styles and measures
again, because the page has already moved and keeping them would show the change
twice.

**How the Token is found.** `governing()` walks the page's stylesheets for the
properties that could govern the axis, in the order of `GOVERNED`.

- **The first candidate that is exactly one Token wins**, even over an earlier
  property. A box written `width: 100%` inside `max-width: var(--a-token)` is
  governed by the Token: `100%` only says the box fills.
- **A bound counts only while the box is standing on it.** `max-width`, `min-width`,
  `max-height`, `min-height` and `flex-basis` limit a size without being it. Off the
  bound, both numbers are reported and nothing is offered.
- **The preview lifts the bound it is going to write.** `max-width` clamps a `width`
  however `!important` the `width` is, so without lifting it the drag moves nothing
  and nothing says why. `LIFTS` is the min and max properties only. `flex-basis` and
  `aspect-ratio` are left out because writing them changes what the layout solves.
- **The sign matters.** Dragging right increases `left` and decreases `right`.

**What is not offered, and is said instead:** a relationship (`calc()`, `clamp()`),
naming the Tokens inside it; a literal, which should be promoted to a Token; a
property no Tokens file declares, such as `--front-screen-cut-gap`, which is
declared in a component; and a Token declared on more than one rule, where choosing
one is a judgement.

### A box with no size of its own drags the padding around it

Some boxes are their parent's remainder. `.front-screen__col` is `flex: 1 1 auto`
inside a Section pinned to the fold, so a height written on it is discarded by the
layout and nothing moves. The number that moves that edge is the parent's padding,
so a corner drags that and writes its Token on release. `lib/fills.mjs` is the
arithmetic.

- **Whether a box is a fill is asked of the page.** `swallowed()` writes a size and
  looks at whether the box moved. Reading `flex-grow` instead would be wrong about
  `align-self: stretch`, grid items and boxes stretched by `top` and `bottom`.
- **Only where `governing()` found nothing on that axis.** The Front Screen's column
  has a width governed by `--front-screen-measure` and a height that is a fill, so
  one corner drags a size one way and a padding the other. The size half stays a
  measurement, and `landFills()` puts it back after the write repicks, or the width
  would snap back on release.
- **A `clamp()` is scaled, and that is allowed here.** Multiplying every term by one
  ratio keeps the relationship and leaves its breakpoints at the same windows.
  Moving one end, which is what a slider would do, does not. `scale()` refuses a
  `calc()` or a `var()`.
- **One Token is often both of a parent's paddings.** `--front-screen-rhyme` is the
  Front Screen's top padding and, through `--front-screen-cut-gap`, part of its
  bottom one. Closing one closes the other and the box grows at both ends. The
  report says so, and does not call the moved anchor a fault.
- **It refuses** a padding that is not exactly one Token, a Token not declared
  exactly once in the Tokens files, and a padding already at zero, which no ratio
  can reopen. The Front Screen's bottom padding inside the band is a `calc()` of two
  Tokens, so its lower corners refuse.
- **A refusal is said at the release and not at the grab.** There is one report line
  and the drag overwrites it on the next frame.

### The text size belongs to the text and not the box

Every box has an inherited `font-size`, so on a box that draws no words of its own
that number is not what the words inside are drawn at, and writing it changes
nothing. `typeHolders()` finds the elements that declare it:

- The element itself, where it draws its own words.
- Otherwise the nearest ancestor of each piece of text inside that declares a
  `font-size`, inline ones included, because a kept change is an inline style.
- Where those are set at several sizes, or there are more than `TEXT_OWNERS` (32),
  the row falls back to the box's inherited size and its tooltip says why.

The Annotation and the Recording name the rule the size belongs to. An Override for
it is one separate record on the composition's own selector, written only if that
selector reaches nothing outside the picked box.

`TEXT` is kept out of `AXES` in `lib/annotations.mjs` because a text size has no
share of a parent, no opposite corner and no sign.

### A selection, and what one gesture does to it

Shift-click adds an element, or takes it out again. The rows show the primary, which
is the first picked, and every change goes to all of them.

- A width, height or text size is given to each as the same number. A left or top is
  given as the same distance, or the series would stack on one point.
- Only the primary has corner handles, because each element has its own opposite
  corner. The others get a dashed marquee.
- Members governed by one Token are one write. Members governed by different Tokens
  write nothing and the report says so. The question is asked per axis.
- An Override is one record per element.

### The Annotation

The measured instruction for an agent, in words and numbers. Its `before` box is
relative to the parent, because compositions are written in shares of a parent; it
carries the share and the pixels both.

Elements are named from `CONTEXT.md`: the server reads the `**Term**:` lines at
startup and matches the tail of the `section__part` class. A part with no term is
named anyway, with a line saying the glossary has no word for it. There is no second
copy of the glossary here to update.

### The Override

A value in `src/overrides.css`, outside every Section, imported last by the Shell,
so the page looks right while the composition is corrected later. It is debt from
the moment it is written; once it has been folded in, *discard* it here.

- **Its page and its file are two things**, as a Token's are. The surface keeps a
  sheet of its own holding every Override, drops the drag's inline styles when one
  lands, and reads the box again. One that lost to the composition is reported.
- **Every declaration is `!important`**, because outranking the composition is its
  job. A Token's value may never be.
- **The selector is built from the page and checked against it**: the shortest chain
  from `:root` that matches this element and nothing else, out of tags, ids,
  authored classes and `:nth-of-type`. Where there is none, only an Annotation can
  be taken.
- **It must never carry Astro's `astro-…` scoping class.** That is a build's
  fingerprint, so after the next build the selector addresses something else.
- **A descendant chain is not always enough**, so a `>` chain is tried too. The
  Projects Panel's Plinth holds a live clone of the Frame, classes and all.
- **Do not add a property to `PROPERTIES` without asking what animates it.**
  `translate` composes with the `transform` GSAP writes. An `!important` `transform`
  would stop a Timeline with no error anywhere.

Overrides are listed on the Measure surface with a *discard* each, counted in the
panel's header on every surface, and counted by `pnpm check:sections`.

### Four toggles, and a Recording

All four are off by default.

#### `scale everything` — a corner drag scales the composition

A corner drag multiplies `--type-zoom` (`ZOOM` in `client/measure.js`, declared in
`src/kernel/tokens/faces.css`) and does not touch the box. No box could answer
"everything bigger by a percentage": an element's width is a width, and scaling it
leaves the photographs, gaps and type inside as they were. Every measure, gap and
glyph is in rem, so the root font-size is the one number that is all of them.

- It previews through the Tokens surface's sheet and writes on release, because a
  zoom is a Token and not a coordinate. Cancelling writes nothing.
- **Above 1100x700 it is a redistribution and not a magnification.** The Front
  Screen is composed to one screen and its photograph strip is the remainder, so
  every stated size grows and the photographs shrink to pay for it. The release line
  says so. It is not a bug.
- If no rule or more than one declares the Token, the toggle says so and does
  nothing. Naming one Token here is a decision; there is one zoom on the page.

#### `resize by one ratio` — a corner drag scales the box

Both axes take one ratio, so a drawing keeps its shape. The ratio is that of the
axis the pointer travelled further along, meaning the one furthest from 1. `Shift`
inverts the toggle for one drag.

This is deliberately not `scale text`'s rule, which takes the smaller ratio. That
one answers "how big may the type be and still fit"; here the smaller ratio would
make the corner lag the pointer.

The Recording states the ratio that was asked for, because the layout may refuse it
on one axis. It is measured from the pick and cleared by a row scrub or a move.

#### `scale text` — a resize carries the type with it

The text size follows a resize by the ratio the box changed by, and releasing a row
then writes both Tokens. Writing only the size would leave the file describing type
that did not move.

- It scales and does not fit. Fitting is a search on every frame, whose answer
  depends on where the words break.
- The smaller of the two ratios wins, so the words stay inside the box.
- The ratio is from the pick and never from the last frame, or a drag compounds.
- The size carried is the text's own, so resizing a list scales what its items
  declare.
- **Derive it only where a resize is expressed, never in `apply()`.** `apply()` also
  runs after the text size row is scrubbed and would overwrite what the author set.

#### `keep` — a change stays when the selection leaves it

Without it, picking something else puts the last element back. With it, changes
stand so several can be judged together.

- **`release()` is the only place that decides**, for a new pick, a shift-click out,
  `Escape` and leaving the surface. An element nothing was asked of is always put
  back, which also takes off its `inline-block` promotion.
- **Picking a kept element again resumes its record.** Measuring it afresh would
  report the last nudge and lose the move before it.
- **`repick()` always puts back, whatever the toggle says.** By then the change is in
  a Token and keeping the inline styles would show it twice.
- Turning the toggle off leaves the page alone. *put the page back* on the Recording
  is what clears kept changes.

#### The Recording — one document, not twenty Annotations

`client/changes.js` is the store and the surface; `lib/changes.mjs` is the format.
One block per element, holding its latest state and only the axes that moved, in the
order first measured. An element put back loses its block. Entries are keyed by the
element node, because an element may have no unique selector. *clear the Recording*
empties it without touching the page.

**How to read one, before acting on it:**

- **ALREADY WRITTEN** means the Token named already holds that value in the source.
  Do not apply it again: it is arithmetic on a number that has already moved, and
  the result is silently wrong. It is marked on the axis and listed again under its
  own heading at the foot.
- **"they COMPOSE"** means changes were kept on the page while others were measured.
  A block measured inside an earlier one was measured with that earlier change
  standing, so its numbers assume it.
- A sentence saying the box was scaled by one ratio is the instruction, where the
  rows above it show the layout refusing one axis.
- Overrides are listed as debt: the page already looks right because of them, and
  the composition still has to be corrected.

The already-written mark is derived when the document is printed, by asking whether
the Token holds the value now. Do not store it on the entry: re-recording the
element drops it from a line that was written.

It is its own surface, and not part of Measure, so that selecting its text happens
with the page disarmed.

### undo, redo, and Ctrl-Z

One gesture at a time, up to 50, where *put back* goes all the way home and is
itself a step. `Ctrl-Z`, and `Ctrl-Shift-Z` or `Ctrl-Y`, work while on Measure. A new
gesture clears the redos. `lib/history.mjs` is the stack; what a step means is in
`client/measure.js`.

- **An undo reverses the file as well as the page.** A gesture that wrote a Token
  writes the old value back, and one that wrote an Override discards or restores it.
  Undoing only the inline styles looks right on screen while the file keeps the
  change, so the Check asserts this at the bytes.
- **Both sides are recorded when the gesture ends.** Recording while undoing would
  measure the state being left. `from` is where the gesture found the element and
  not `before`, which is where the composition had it.
- **A step names the element and never the record**, because a write repicks and
  remakes every record.
- **Letting go of an element with `keep` off drops its steps**, except those that
  wrote a file.
- **A number box does not keep the browser's own `Ctrl-Z`; prose fields do.** The
  focus is back in the number box right after a commit, so standing down there would
  lose the press the author reaches for first.
- The Recording follows: an undone measurement is re-recorded, and a Token written
  back is taken off the written list.

## Publish

**The commit is limited to named paths**: a Section's `content.ts`, a Tokens file and
`src/overrides.css`, where `git status` reports them changed. `git commit -- <paths>`
leaves the rest of the index alone, so work staged in another window cannot ride
along. The browser cannot name a file.

**A Bake's `params.json` and the assets it produced are not published.** They are
reported among what was left alone, and are committed by hand.

**It never passes `--no-verify`.** The pre-commit hook runs the Checks (ADR 0006), so
a Publish takes about a minute and a broken tree refuses. The refusal quotes the
hook.

A push that fails is a report and not a refusal, because the commit has landed.

## Reading the page's stylesheets

`authored()` in `client/measure.js` walks the CSSOM. Four things there fail silently:

- **Every `CSSStyleRule` has a truthy `cssRules`**, because of CSS nesting. Treating
  a truthy `cssRules` as "this is a group" finds no declaration anywhere. Read the
  rule and also descend into it.
- **A shorthand carrying a `var()` has longhands CSSOM will not give you.** Asking a
  rule for the `padding-top` set by `padding: var(--a-token) …` answers the empty
  string. `authoredSide()` splits the shorthand instead, and `sides()` in
  `lib/fills.mjs` counts parenthesis depth, because a `calc()` holds spaces.
- **Rules inside a condition that does not hold have to be skipped**, or a narrow
  window's value is reported as governing a wide one. `inForce()` evaluates `@media`
  and `@supports`, and treats anything it cannot evaluate, such as `@container`, as
  not holding.
- **The Editor's own sheets have to be skipped**, or it reads its own previews back.

What governs a length is read once, at the pick. A script that changes the
stylesheet afterwards has to leave the surface and come back before measuring.

## The client files, and what they share

| file | what it is |
| ---- | ---------- |
| `client/editor.js` | Content, the panel, the report line and Publish |
| `client/tokens.js` | Tokens and Motion |
| `client/bakes.js` | the Bakes |
| `client/measure.js` | Measure: Annotations, Overrides, the toggles, undo |
| `client/changes.js` | the Recording |

- **A new client file, or a `lib/` module a client file imports, needs an entry in
  the server's `CLIENT` map**, because there is no bundler. Such a module may have
  no node imports.
- **The surfaces import the boundaries' own functions**, `control()` and `amount()`
  among them. Do not write a second copy in the browser; the two would disagree
  about how a number is written.
- **The Recording is constructed before Measure**, which is handed it. *put the page
  back* goes the other way, and is assigned once both exist and before the Recording
  is mounted.
- **`client/editor.css` states its lengths in px and not rem.** The root font-size is
  what `scale everything` changes, so a panel in rem would grow over the corner being
  dragged. On the page's own elements it sets only an outline and a background,
  because the Editor may not move what is being judged.

## The tests

`pnpm test` runs the unit tests. `pnpm check` runs them and then the `editor` Check.

| file | asserts |
| ---- | ------- |
| `lib/content.test.mjs` | the bytes of a Content file, and every refusal |
| `lib/tokens.test.mjs` | the bytes of a Tokens file, the control each value asks for, and every refusal |
| `lib/overrides.test.mjs` | the bytes of the Overrides file, the round trip, and every refusal |
| `lib/bakes.test.mjs` | the bytes of a Bake's parameters, the argv it is run with, and every refusal |
| `lib/sections.test.mjs` | that a request cannot name a file, against every resolver |
| `lib/publish.test.mjs` | the arguments git is handed, and which paths are the Editor's |
| `lib/runs.test.mjs` | whether a run is in flight, how it ended and what it says, with a fake child process |
| `lib/annotations.test.mjs` | the Annotation's text, the names out of the real `CONTEXT.md`, and restated numbers |
| `lib/changes.test.mjs` | the Recording's text, and which lines are marked already written |
| `lib/history.test.mjs` | the undo stack: the cap, redos, and steps whose element was let go of |
| `lib/corners.test.mjs` | that the opposite corner does not move, through the clamp and through a scale |
| `lib/boxes.test.mjs` | the border box measured against the content box written |
| `lib/typefit.test.mjs` | the `scale text` ratio, and when several sizes are no answer |
| `lib/fills.test.mjs` | reading a side out of a shorthand, and scaling a `clamp()` without moving its breakpoints |
| `scripts/checks/checks/editor.mjs` | one smoke run through every surface, on the page and in the files |

### The `editor` Check

**It writes to a temporary copy** and compares the real files before and after. It
runs from the pre-commit hook, so a Check that edited the tree would put its own
writes into the commit it was gating.

To change it without making it assert nothing:

- **Dispatch pointer events on an injected element or a Section's mount point.** A
  real click lands on whatever is deepest, so the Check would have to name part of a
  composition and would fail on a rename. `.front-screen__col` is the one exception,
  because the fill gesture needs a box with no size of its own.
- **A dispatched event reaches an element that is not drawn.** One unclosed rule in
  `client/editor.css` drops every rule after it and no gesture notices. So the
  computed `position` of the marquee and handles is read before any drag.
- **Inject the rule that makes a Token govern a length**, rather than looking for one
  in a composition. Beside it goes a decoy, later in the sheet and inside a `@media`
  that never holds.
- **Use a fresh element per shape.** A picked element is not measured again by a
  press inside it. Corners are dragged on a plain box and on a padded content box,
  because only the second catches a border box written as a content box.
- **Press select-all before typing into a text element.** Playwright's `type`
  appends otherwise, and the result looks like a boundary that concatenated.
- **Do not assert a clean console.** A refusal is a 400, and the browser logs it.

These mutations have each been shown to fail it, or the unit test named. Keep it
that way when changing it:

- Content: the boundary writes nothing; the handshake is not required; nothing is
  bound; empty values are allowed (`content.test.mjs`).
- Tokens and Timelines: no Tokens discovered; a drag does not move the page; a drag
  writes on every frame; a scrub does not hold; a scrub is wired to nothing.
- Measuring: a drag writes a source file; an Override loses its `!important`
  (`overrides.test.mjs`), does not reach the page, or leaves the inline styles
  standing; a discard does not write; the stylesheet walk reads a style rule as a
  group, or reads a `@media` that does not hold; a drag is not `!important`; an
  inline box is not promoted.
- Corners: a handle does not know its corner; every corner resizes as the bottom
  right; `editor.css` stops parsing before the measuring section; a border box is
  written as a content box; the lost-anchor line never fires, fires on a box that is
  held, or is measured from the pick.
- Undo: the Token is not written back; the redo key is wired to nothing; the key
  stands down inside a number box.
- A press inside the selection: it re-picks the child; a click picks nothing; the
  slop is zero.
- The Eater Map's redraw: it is not wired; the stage supplies nothing to it; it
  builds without clearing the last one.
