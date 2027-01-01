# Taking the pictures again

Work in a worktree, as always. Photographs are sealed and are never files
([`photographs.md`](photographs.md)): after any row with `photos/bake.py` in it, run
`python design/photos/seal.py --publish`. Everything else writes to `portfolio/img/`. Both go
through `design/work/`, which is ignored.

| when | run |
| --- | --- |
| an app looks different | `node design/captures/shoot.mjs`, then `python design/captures/bake.py`, and for the vault `python design/photos/bake.py apps` |
| other photographs | edit `design/photos/picks.json`, then `python design/photos/bake.py`. For the gallery's stacks, take the vault again as well: [`src/NOTES.md`](../../src/NOTES.md) |
| the grenades, or their numbers | `node design/captures/shoot.mjs throws`, then `python design/captures/bake.py throws`: [`src/NOTES.md`](../../src/NOTES.md) |
| the grenade tablet | put a picture of it, 1770 by 1230, at `design/work/tablet.png`, then `python design/captures/bake.py tablet` |
| the skyline | `python design/scene/dome.py`, `eye.py`, then `grade.py` and `python design/photos/bake.py scene`; `sky.py` for the moon, stars and grain |
| the social card | `pnpm build`, `pnpm preview`, then `node design/og/shoot.mjs <its address>` and `python design/photos/seal.py --mark portfolio/img/og.jpg` |

`shoot.mjs` takes `vault`, `films`, `tf2`, `map` or `throws` to do one. Each step takes under a
minute. Then look at the pictures, and at the page.

- **The vault has to be running** on `127.0.0.1:8770` for the photographs and its own
  capture. `vault-page.mjs` refuses any picture with somebody the author knows in it, and
  only ever reads.
- **The map's five levels share a centre**, one and a half zoom levels apart, and
  `EaterMap.astro` depends on both.
- **`MEDIA` points `shoot.mjs throws` at a copy of the grenade app's pictures and films**, for
  ones that are not published yet. Without it they come from the public site.
- **Only finished pictures of the tablet go in this repository**, and nothing about how it
  works or is set up.
- **If a selector is not found**, the app's markup moved. They are all in `shoot.mjs` and
  `vault-page.mjs`.
- **Read the words against the app** afterwards: the counts and claims in that Section's
  `content.ts` are the app's.
- **A new filename for a new picture** if it must show at once. Images are cached for a
  day.
