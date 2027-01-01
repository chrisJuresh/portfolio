# How the page is built

One document. `src/pages/portfolio.astro` lists the Sections, `src/shell/Shell.astro`
is the head, and everything a reader sees is in `src/sections/<name>/`: one component,
its words in `content.ts` and its named numbers in `tokens.css`. `src/kernel/` is what
more than one of them uses: the faces, the colours, the type, the Rests and the
photograph dialog.

## Motion

It is all CSS, driven by the scroll position. A tall box holds a `position: sticky`
stage and names a `view-timeline`; what is inside animates over `animation-range:
contain`. Script moves the scroll position from one Rest to the next (below) and
touches nothing else.

- **Longhands only.** The minifier folds `animation-*` into a shorthand that Chromium
  drops along with the timeline.
- **Every pinned effect sits inside `@supports (animation-timeline: view())` and
  `prefers-reduced-motion: no-preference`.** Outside them the same markup has to read as
  an ordinary page. The first screen is the exception: with reduced motion it keeps its
  crossfades and drops the movement.
- **Animate `transform` and `opacity` and nothing else.**
- **No `var()` in the keyframes of anything there are many of.** It is resolved again for
  each of them in every frame. The Photo Gallery writes its numbers out at build time.
- **A percentage in `scroll-padding` is of the scroller, and in `padding` it is of the
  parent.** The strip uses one length, `--bleed`, for both.
- **`--x` set inline beats a media query.** Where a small window needs another value,
  the markup sets one name and the stylesheet picks between two.

## Rests

**One tick of the wheel is one state of the page**, and so is one trackpad flick or one
press of a key. `src/kernel/rests.ts` does it, and the `ticks` Check holds it
([ADR 0010](../docs/adr/0010-one-tick-is-one-rest.md)).

- A Section names its Rests in its markup: `data-rests="0 0.4 1"` is how far through a
  pinned box each one is, and `data-rest` brings an element into the window, a windowful at
  a time if it is taller. **Change an `animation-range` and look at its Rests again**: a
  state has to be finished where the page stops.
- **A Rest is at exactly 0% or 100%, where a missing keyframe shows.** What a keyframe
  leaves out there falls back to the still page's own style.
- Touch, the scrollbar, reduced motion and a browser without scroll-driven animations
  scroll as they do anywhere.

## Front Screen

The résumé, then the scene behind it going from day to night, then the word.
`#projects` is the end of that.

**The profile README's picture is cropped off this Section**
(`docs/agents/external-capture.md`), and the `readme` Check holds it: the class names
`__col`, `__photos`, `__slide`, `__listing`, `__heading` and `__entry`, a 27rem column,
18rem photographs (smaller in a wide window too short for the résumé, which the capture is
not), an 0.5rem gap, and `--paper`, `--paper-ink` and `--paper-ink-soft` as
the colours.

The night pictures fade in over the day's before the day fades out. The other way round
the sky shows through the stone.

`--front-screen-*` is the scene in a narrow window and `--front-screen-wide-*` in a wide
one. The component picks between them, because a Token file may not hold a breakpoint.

## Photo Gallery

One set of photographs from beginning to end. They fill the window as a wall, the view
pulls back to show that the wall is the photo app, and the repeats stack where the app
draws its stacks. Then a capture of the app itself fades in over them.

- `design/photos/picks.json` names the photographs, and `design/captures/shoot.mjs vault`
  opens the real app with those stacks first. The same run writes `places.json`, which is
  where the app drew them. Do not edit it by hand: after changing the picks, run both
  bakes and `shoot.mjs`, and match the counts in `content.ts`.
- **The counts in `picks.json` have to fill both walls exactly**: sixteen by seven for all
  thirty-six stacks, and seven by eleven for the first twenty-four, which is as many as the
  phone's window shows. The build stops if they do not.
- **Every stack the app's window shows is one of ours.** With fewer, the capture has
  photographs in it that never moved.
- The stacks are uneven on purpose, from one photograph to eight, and `hang` keeps two of one
  thing `APART`. The author found even stacks and near repeats dull.
- The wall is inside the app from the start, and pulling back is one `transform` on both.
- `tan(atan2(a, b))` divides one length by another, which `scale()` needs. A browser
  without it gets the still page, like one without scroll-driven animations.

## Eater Map

Five captures of the real map share a centre, each one and a half zoom levels in from
the last, and scale together. `FACTOR` in the component and `LEVELS` in
`design/captures/shoot.mjs` have to agree.

## Opening Book

The app lights its model of a map by the side you pick, so the Section is a day on one map.
Nine pictures from one camera, `sun-0` to `sun-8`, give way to each other as the sun crosses.

- `SUN` in the component and in `design/captures/book-page.mjs` have to agree: it is how far
  the sun has come in each picture.
- **The nine are added together (`plus-lighter`) and not laid over each other**, or the soft
  shadows round the model go dark twice on the way.
- **They are kept drawn, and decoded at once.** Each has a tenth of a second, and a picture
  that starts decoding when it is wanted leaves a gap where the model was. A screenshot of a
  Rest does not show it: film a tick.
- `throws` and `smoke` are only what the throws add, to lie on top of `sun-8`.
- `places.json` is where the app puts its five best places to defend. The capture writes it.
- It is dark on both themes, like everything under the first screen, so it uses the app's two
  dark looks and not its light ones.
- **The tablet's page is private.** The picture and the words show what the player gets, a
  lineup for the moment, and nothing about how. Keep both that way, and this file too.

## Catalogue and Contact

The Catalogue is two projects with a picture and the rest as a list. Contact is the
address over the last picture.
