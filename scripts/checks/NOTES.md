# The Checks

`pnpm check` runs the unit tests, builds this tree, serves its `dist/` and runs every file
in `checks/`. `pnpm check -- --no-build --only loads,words` while iterating.

| Check | fails when |
| --- | --- |
| `loads` | a picture or a face does not arrive, or something logs an error |
| `sealed` | a photograph is a file, one near the reader is not drawn, or a script can read one back |
| `across` | the page is wider than the window |
| `nightfall` | the scene does not open on the right sky or does not finish by `#projects` |
| `ticks` | a tick, a flick or a key does not move the page exactly one Rest, or not back again |
| `words` | a pinned screen comes to rest with its words cut off or covered, or without the picture they are about |
| `photographs` | the strip does not drag, or a photograph does not open and close |
| `deep-links` | a Section has no address, or its address opens somewhere else |
| `unpublishable` | the page says a name, a host or a ticket key it must not |
| `readme` | the profile README's capture would fail |
| `editor` | the Editor does not open, or cannot reach a Section |

## What belongs in one

Something a person would not notice failing. They block, so a false alarm costs the author
a prompt: keep the suite small, and never assert that anything looks good or that a number
is the number somebody chose.

**Break it on purpose before trusting it.** Serve a copy of `dist/` with the thing wrong
and see that it says so.

## Traps

- **Scrollbars are left on.** Playwright hides them, which makes `100vw` and the page's
  width agree when for most readers they do not.
- **`scrollTo` needs `behavior: 'instant'`**, and a scroll-driven value is only right two
  frames after it.
- **Chromium refuses some ports.** `lib/serve.mjs` asks for another.
- **The denylist holds shapes, not names.** The author's names are in
  `lib/denylist.local.txt`, which is ignored: a published list of them would be the leak.
