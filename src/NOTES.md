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

The photographs start as a wall and gather into piles, which is what the app does. The
two screenshots under it are the app itself. `design/photos/picks.json` says which
photograph is where.

## Eater Map

Five captures of the real map share a centre, each one and a half zoom levels in from
the last, and scale together. `FACTOR` in the component and `LEVELS` in
`design/captures/shoot.mjs` have to agree.

## Catalogue and Contact

The Catalogue is two projects with a picture and the rest as a list. Contact is the
address over the last picture.
