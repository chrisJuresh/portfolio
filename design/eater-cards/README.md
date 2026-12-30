# The Eater Cards

The **Cards** of the Eater Map Showcase: the app's own search bar, the dropdown under it,
its stations strip and its restaurant sheet, taken off the running Eater app and
committed here as markup and one stylesheet.

**To take them again, read [`docs/agents/recapture.md`](../../docs/agents/recapture.md).**
This file is why the script does what it does.

```bash
node design/eater-cards/vendor.mjs            # regenerate, and report what moved
node design/eater-cards/vendor.mjs --write    # …and take it
node design/eater-cards/vendor.mjs --check    # is the copy stale? (no browser)
```

`--shot app.png` also photographs the app at that moment. `--restaurant` and `--query`
override for one run. Everything else that can be chosen is in `config.json`. The output
is `src/sections/eater-map/assets/cards/`; that Section's `NOTES.md` says how it is read.

## One moment of one phone

The script opens the app as a dark phone the size of the Slab, types the search, picks
the restaurant, and hands all four surfaces to the app's own collector
(`src/routes/export/collect.js` over there) in one call. So sizes, colours and places
are all true of one screen, and `cards.json` records them.

The app's `/export` route is not used. It draws the stations as the desktop's pop-up and
never as the phone's strip, and always in the light theme.

- **The clock is pinned** to the Slab's `clock.at`. The sheet says whether the place is
  open and the dropdown puts closed places last. Change both.
- **It starts offline**, on the bundled basemap, and is told it is online with its
  download finished only after the photograph. That is what makes the pill say "Saved".
  Requests to anywhere but this machine are refused.
- **Two results rows, not the app's four**, or the drawing has no room for the map.

## The row cap

The dropdown is `visible rows x 56px`, off `MOBILE_SEARCH_VISIBLE_RESULTS` in the app's
`src/lib/constants.js`. The script rewrites that constant **in the module the dev server
sends**, never in the checkout, and refuses to go on unless it matched exactly once: a
four-row card on disk looks just like a two-row one. `rows.mjs` is that, as pure
functions, with a test.

The app sets the number inline on the dropdown's root, and the collector strips a root's
inline style. So it is recorded in `cards.json` as `rows`, and the Section restates the
app's variable from there.

## What the collector does not carry

A variable that only the **markup** spends. The search bar's clear button strokes its
cross with `var(--on-disc)`, and the collector looks in the stylesheet alone, so the
script adds any such variable itself.

## Choosing another restaurant

- It is on the Slab (`design/eater-slab/slab.json`).
- Its sheet is about 390px tall. It stands on the foot of the screen, and a taller one
  leaves too little map.
- Its search finds more than two places, and the first two read well.
- It has a station with several lines, which is what the strip is there to show.

## Stale, and what that means

`cards.json` carries the Eater commit. `--check` asks git what has changed since under
`src` and `static`, so a change to that repository's README does not count. A plain run
compares the bytes and writes nothing without `--write`. `compare.mjs` is that
comparison, with a test, because a wrong "unchanged" is silent.

It is not one of the Checks: those may only assert things about the served Portfolio.

## Traps

- The dev server is started as `node …/vite.js`. A spawned `pnpm` on Windows is a wrapper,
  and killing it leaves the server on the port.
- Use the dev server and never a build. A build registers a service worker, which can
  answer from an old cache, and has no `collect.js` to import.
- `Element.matches('.a::before')` throws, and the collector is built on `matches()`. A
  rule it refuses goes missing without a word.
