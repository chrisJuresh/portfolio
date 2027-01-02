# The photographs

No photograph on this page is a file. Each is kept encrypted in a store, and a copy is made
for one page load: sized to the screen, marked, cut up, shuffled and encrypted again. The page
puts it together on a canvas that the browser will not let any script read. The methods are
`chrisJuresh/landing`'s; what differs here is that one answer carries many photographs.

None of it stops somebody photographing their screen. The marks are for that.

| part | does |
| --- | --- |
| `design/photos/seal.py` | marks a photograph with Pixel Seal, encodes and encrypts it, and writes its name, size and version in `api/_photos/list.json` |
| the store | a Vercel project, `portfolio-photo-store`, holding the sealed files under names that are an HMAC. The local copy is `design/work/photo-store/` in the main checkout, and both branches' photographs are in it |
| `api/photos.js` | the function. `_photos/mark.mjs` writes the two secret patterns, one of them the second the page loaded; `_photos/deliver.mjs` shuffles every photograph asked for into one JPEG |
| `src/kernel/photos.ts` | asks for what is near, undoes the shuffle and draws. `Photo.astro` is the markup |
| `scripts/photos-local.mjs` | the function and the store for the local servers. In the Checks and in a fresh clone a made-up picture stands in for each |
| `design/photos/check.py` | says whether a picture found somewhere is one of these, and which second its page loaded |

## Adding or changing one

1. Seal it, with `~/Desktop/landing/private/venv/Scripts/python.exe`, which has the models:
   `design/photos/strip.py` for the strip, whose originals are in the main checkout's ignored
   `portfolio/photos/`, and `design/plate/build-plate.py` for the three corner pictures.
2. `python design/photos/seal.py --publish` puts the store up. **Before the page that names it
   lands**, because the page would have nothing to show.
3. Use it: `<Photo name="strip/1100328" />`.

The store keeps what both branches name, so nothing is ever removed from it by a script.

**The store's Vercel project must not be connected to this repository.** `vercel link` connects
it by itself, and then a push to `main` deploys the page over the store and every photograph is
gone. `vercel git disconnect`, run in the store's folder, undoes it and asks a person first.

## What fails silently

- **`PHOTO_KEY` is the one secret**, set on the `portfolio` project in Vercel. It is made from
  landing's `private/key`; without it the function answers 500 and the page has no photographs.
  If landing's key is lost, every photograph has to be sealed again and no old copy can be traced.
- **`mark.mjs` and landing's `pipeline/trace.py` have to agree** bit for bit, or the marks are
  written and cannot be read. `check.py` on a screenshot of the page is the test.
- **A photograph that is not displayed is not asked for**, so `display: none` is how a theme or
  a width leaves one out.
- **The Stars are masked by the corner pictures' outlines**, `portfolio/img/corner/*-shape.webp`,
  which are files because a mask has to have an address. They show a shape and no photograph.
- **The canvas is drawn on by a pixel from another origin first.** That is what makes it
  unreadable, so the store must not send CORS headers. The `sealed` Check tries.
- **A picture is a file only if the `sealed` Check says so**: the projects as they run, the
  textures, the outlines, CS2 Guide's renders and frames of a game, `icon.png`, which is the letters cj, and `1100328.jpg`, which a link to the page unfurls to. That one
  carries the public mark.
- **The photo wall's clips and stills are files too**, made by GitHub from `design/censor/wall.sealed`.
  Every photograph in that carries all three marks, and `check.py` reads them in a picture cut out of a
  still. Its key is `WALL_KEY`, a secret of this repository on GitHub, made from landing's and good for
  nothing else. An unmarked or unencrypted copy never goes in git.
