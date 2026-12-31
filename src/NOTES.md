# How the page is built

One document. `src/pages/portfolio.astro` lists the Sections, `src/shell/Shell.astro`
is the head, and everything a reader sees is in `src/sections/<name>/`: one component,
its words in `content.ts` and its named numbers in `tokens.css`. `src/kernel/` is what
more than one of them uses: the faces, the colours, the type and the photograph dialog.

## Motion

It is all CSS, driven by the scroll position. A tall box holds a `position: sticky`
stage and names a `view-timeline`; what is inside animates over `animation-range:
contain`. No script runs while the page scrolls, which is why it holds the display's
own frame rate.

- **Longhands only.** The minifier folds `animation-*` into a shorthand that Chromium
  drops along with the timeline.
- **Every pinned effect sits inside `@supports (animation-timeline: view())` and
  `prefers-reduced-motion: no-preference`.** Outside them the same markup has to read as
  an ordinary page. The first screen is the exception: with reduced motion it keeps its
  crossfades and drops the movement.
- **Animate `transform` and `opacity` and nothing else.**
- **A percentage in `scroll-padding` is of the scroller, and in `padding` it is of the
  parent.** The strip uses one length, `--bleed`, for both.
- **`--x` set inline beats a media query.** Where a small window needs another value,
  the markup sets one name and the stylesheet picks between two.

## Front Screen

The résumé, then the scene behind it going from day to night, then the word.
`#projects` is the end of that.

**The profile README's picture is cropped off this Section**
(`docs/agents/external-capture.md`), and the `readme` Check holds it: the class names
`__col`, `__photos`, `__slide`, `__listing`, `__heading` and `__entry`, a 27rem column,
18rem photographs, an 0.5rem gap, and `--paper`, `--paper-ink` and `--paper-ink-soft` as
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
- **There are seventy photographs because fourteen by five fills the app's window, and
  seven by ten fills a phone's.** `VIEWS` in the component holds both walls.
- Pulling back is one easing on every photograph and on the app behind them. Two easings
  and the wall slides against the window.
- `tan(atan2(a, b))` divides one length by another, which `scale()` needs. A browser
  without it gets the still page, like one without scroll-driven animations.

## Eater Map

Five captures of the real map share a centre, each one and a half zoom levels in from
the last, and scale together. `FACTOR` in the component and `LEVELS` in
`design/captures/shoot.mjs` have to agree.

## Catalogue and Contact

The Catalogue is two projects with a picture and the rest as a list. Contact is the
address over the last picture.
