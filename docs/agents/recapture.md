# Taking the pictures again

Work in a worktree, as always. Photographs are sealed and are never files
([`photographs.md`](photographs.md)): after any row with `photos/bake.py` in it, run
`python design/photos/seal.py --publish`. Everything else writes to `portfolio/img/`. Both go
through `design/work/`, which is ignored.

| when | run |
| --- | --- |
| an app looks different | `node design/captures/shoot.mjs`, then `python design/captures/bake.py`, and for the vault `python design/photos/bake.py apps` |
| Opening Book looks different | `node design/captures/shoot.mjs book`, then `python design/captures/bake.py book`. Its tablet: [below](#opening-book) |
| other photographs | edit `design/photos/picks.json`, then `python design/photos/bake.py`. For the gallery's stacks, take the vault again as well: [`src/NOTES.md`](../../src/NOTES.md) |
| the skyline | `python design/scene/dome.py`, `eye.py`, then `grade.py` and `python design/photos/bake.py scene`; `sky.py` for the moon, stars and grain |
| the social card | `pnpm build`, `pnpm preview`, then `node design/og/shoot.mjs <its address>` and `python design/photos/seal.py --mark portfolio/img/og.jpg` |

`shoot.mjs` takes `vault`, `films`, `tf2`, `map` or `book` to do one, and `bake.py` takes
`map`, `apps`, `book` or `tablet`. Each step takes under a
minute. Then look at the pictures, and at the page.

- **The vault has to be running** on `127.0.0.1:8770` for the photographs and its own
  capture. `vault-page.mjs` refuses any picture with somebody the author knows in it, and
  only ever reads.
- **The map's five levels share a centre**, one and a half zoom levels apart, and
  `EaterMap.astro` depends on both.
- **If a selector is not found**, the app's markup moved. They are all in `shoot.mjs` and
  `vault-page.mjs`.
- **Read the words against the app** afterwards: the counts and claims in that Section's
  `content.ts` are the app's.
- **A new filename for a new picture** if it must show at once. Images are cached for a
  day.

## Opening Book

- `book` needs a graphics card, and ffmpeg for the frame out of the film. It takes about a
  minute. `BOOK` is the address of a copy served on this machine, if it is not to be the
  public site.
- It reaches into the app's own script for the light and the camera, so a new version of the
  app can break it. `book-page.mjs` names what it uses.
- **The tablet's page is private**, so nothing here photographs it. The author has its two
  pictures; `bake.py tablet` takes them from `design/work/`. They show a lineup and nothing else.
