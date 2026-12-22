# design/eater-slab/ — the Eater Map Showcase's Slab

One still of the Eater map over the West End, **dark**, with the rail network drawn
on it in its own line colours, the restaurants as dots across it, and **none of the
app's interface on top**, at a phone viewport. That is a **Slab**: the captured plane
an Exploded View is built on (`CONTEXT.md`), and the Eater Map Section's three
**Cards** are raised off it.

It is Eater's own dark theme, at a weekday lunchtime. **Nothing in the Eater checkout
is edited**, and nothing it serves is rewritten.

```bash
node design/eater-slab/capture-slab.mjs
```

That writes `portfolio/img/eater/slab.webp` at the pinned centre. Everything
else is a flag:

```bash
node design/eater-slab/capture-slab.mjs --restaurant "St. John Marylebone"
```

```bash
node design/eater-slab/capture-slab.mjs --centre 51.51340,-0.13125 --zoom 16
```

`--out` writes somewhere else — it has to end `.webp`, see **The format** —
`--checkout` points at a different Eater tree, and `--help` prints the lot.

## The one file

**`slab.json` holds every parameter and every default; `capture-slab.mjs` holds
none.** That is the whole reason this is a script rather than a committed picture:
changing the project's example is changing one field there and running the command
again.

The centre is chosen for what the Cards leave uncovered, which is the right half of
the map and its foot. The Soho dots show between the Cards, and the river, its
bridges and the parks fill the foot. The Cards are for a restaurant inside that view
(`design/eater-cards/config.json`), so change the two together.

| field | what it is |
| --- | --- |
| `eater.checkout` | where the Eater tree is, when it is not the sibling of this repository. `$EATER_CHECKOUT` beats it and `--checkout` beats both |
| `eater.needs` | the paths that have to exist for this to be drivable, each with what it is and how to get it. The run stops on the first pass over this list and names every one that is missing |
| `eater.readyTimeoutMs` | how long its dev server gets to announce a URL. Generous, because vite re-optimises its dependencies on a cold checkout and that alone takes ~25s |
| `restaurant` | which restaurant the Slab is centred on, by name, when `centre` is `null` |
| `centre` | an explicit `{ lat, lon }`. `null` derives it from `restaurant`. `--restaurant` still beats it — see below |
| `zoom` | the camera's zoom. This is a default rather than something derived — coordinates cannot imply a scale |
| `zoomRange` | the range Eater will actually hold: its offline floor and its ceiling. Outside it the app clamps silently, so a zoom outside it is refused instead |
| `viewport` | the phone the app is driven at, and the pixel ratio the still is taken at. Anything under Eater's own 820px breakpoint gets its phone layout |
| `capture.container` | the element the still is cut from — Eater's map section |
| `capture.keep` | what is allowed to be visible inside it: the map. Each one has to be there |
| `capture.strip` | the CSS that hides everything else |
| `capture.settleMs`, `stableProbes`, `stableGapMs` | how long the map gets to arrive, and how the run decides it has stopped moving |
| `capture.cameraTolerance` | how far the camera Eater settled on may be from the one it was asked for. The precision the deep link is written at, and nothing finer |
| `theme` | which of Eater's themes to ask for, and the mean lightness that separates a dark picture from a light one. **The theme and the hour** below |
| `clock` | the moment the browser is told it is, its time zone, and the share of places that have to be open then. **The theme and the hour** below |
| `encode.quality` | the WebP quality the still is re-encoded at, 0..1. **The format** below |
| `output` | where the still is written, relative to the repository root |

## Where the centre came from

Three sources, ordinary precedence — flag over file over derivation — and **the
report names the one it used**, because a Slab of the wrong place looks exactly
like a Slab of the right one:

| what you pass | where it points | what it says |
| --- | --- | --- |
| `--centre 51.5,-0.13` | there | `a centre given on the command line` |
| `--restaurant Kiln` | Kiln's own coordinates, **whatever `centre` is pinned to in `slab.json`** | `Kiln — 58 Brewer St…` |
| neither, `centre` pinned | the pinned point | `a centre pinned in slab.json` |
| neither, `centre` null | the default restaurant's coordinates | `Noble Rot Soho — 2 Greek St…` |

`--centre` and `--restaurant` **together** is a refusal rather than a precedence:
both say where to point, so one of them would be ignored in silence. A pinned
`centre` and a `--restaurant` is not that case — the flag is the later word and
wins.

## Why the app is driven offline

Eater picks its basemap off `navigator.onLine`. Online it fetches vector tiles
from the Protomaps API with a key that is CORS-locked to `*.chrisj.uk`, which from
`127.0.0.1` fetches nothing at all. Its **bundled** basemap is already on disk in
the checkout and needs no token, and the app reaches for it the moment the browser
says it is offline — so the capture says so, in an init script.

That is also the honest Slab. The Section's fourth numbered point is that the app
works on the Tube, and this is the map it draws there.

The one thing being offline costs is Eater's `offline` watermark on the map
container, which shows through tiles the bundled basemap does not cover. It is the
app telling the reader about connectivity, so it is interface, and `capture.strip`
takes it off with the rest.

## The theme and the hour

**The theme is Eater's own.** The browser says it prefers dark, as a phone would, and
the app does the rest: land, water, parks, rail lines, station squares and dots. The
Slab has to be dark because the Cards are glass **computed off it**: over a light map
the details Card turns white and its words wash out.

**The clock is pinned** to `clock.at`. Eater draws each dot by whether you could eat
there now, so a capture at two in the morning is a map of a city that is shut, and no
two captures would agree. The moment is a Thursday lunchtime, when the most places are
open, on a date with no holiday hours. Write it with its offset, or it is this
machine's hour and not London's. Only what the page is told the time is moves; its
timers run as usual.

Not every dot is bright even then. A faded one is shut, a "?" is a place whose hours
Eater does not know, and a small cross is one that has closed for good. That is what
the app shows.

`design/eater-cards/config.json` pins the same moment, so the Cards and the map agree
about what is open. Change both.

## What is stripped, and what is not

`capture.strip` hides the search bar, the zoom and location controls, the price
filter, the roadmap menu, the lines popup, the detail panel, the attribution and
the install prompt. `capture.keep` names what is left: Eater's MapLibre map.

**The dots stay.** They are Eater's data drawn into the map rather than interface laid
over it, and a transit map with no restaurants on it is not the Eater map. They are a
layer of the map itself, on the same canvas. The Section's three Cards are the
interface, and they are drawn by the page rather than captured (#171).

## What it refuses on rather than getting wrong

A generator that quietly produces the wrong thing looks exactly like one that
succeeded, so every way this could do that is checked before a file is written,
and each has been made to fire on purpose.

**The map might not be dark.** It is asked twice, of the app and of the finished still,
because Eater could say it is dark over a map whose style was never rebuilt.

**It might be the wrong hour, or the data might have no hours.** Eater's own
`opening.js` is asked about every place in view, and at least `clock.openShare` of
those with known hours have to be open. A dataset from before opening hours is a
refusal too: every dot would be faded with a "?", and it is easy to have one, because
the data is untracked and a checkout keeps whatever it was last given. Regenerate it
there with `node scripts/dedupe.mjs --write`, with `data/place-status.json` in place.

**The interface might not actually be gone.** `strip` and `keep` have to agree,
and a selector that quietly stops matching — Eater renames a class, Svelte moves a
wrapper — would put a search bar back on the Slab with nothing failing. So the
page is *asked* what is still visible after the CSS is applied, and anything
outside `keep` stops the run. A `keep` that matches nothing is refused as well.

**The camera might not be where it was asked to be.** It is handed over as Eater's
own deep link, `#zoom/lat/lon`, which the app parses with a strict regex and drops
on the floor when it does not match — and what it falls back to is the whole of
London, which is a perfectly ordinary-looking picture of the wrong place. Eater
writes the camera it settled on back into the URL, so the hash afterwards is the
app's own account of where it is pointing, and it has to be the one that was
asked for. With the hash deliberately malformed it reports the zoom-8 fallback and
refuses.

Beside those: an unknown restaurant, an ambiguous one (`Brat` is three, and a
first-past-the-post would silently pick one), a missing or uninstalled checkout, a
zoom outside the range Eater would clamp to, and an unrecognised flag are all
refusals with a non-zero exit.

## One test, and why only one

`audit.mjs` decides whether the capture got the theme and the hour it asked for, as
pure functions, and `audit.test.mjs` is what `pnpm test` runs. It has a test because
its failures are silent and because they arrive when *another* repository changes: the
file opens, is the right size, is of the right place, and is the wrong picture. Every
other failure in here is immediate and loud.

**The capture around it still has no test**, and that is still deliberate: a
fixture for a headless browser driving another repository's dev server costs more
than the failures do (#171). The decisions in it are exported — `parseArgs`,
`findRestaurant`, `viewHash`, `parseViewHash`, `cameraMatches`, `resolveCheckout` —
so a session that wants them covered has somewhere to stand.

## Not a Bake, and what promoting it would cost

A Bake's cost over a script is the Editor plumbing, and the author has said they
do not need to re-capture without an agent (#171). Promoting it later is moving
this folder under `design/bake/` and adding a `recipe.json` — which is why the
parameters are already declared as data rather than written into the script.

## Two runs may not be the same bytes

The same command twice can write a file a few kilobytes different. MapLibre places
labels by collision, and which of two competing labels wins depends on the order
the tiles finished decoding — so the map is the same map and the file is not the
same file.

That matters only for git: re-running the capture to check it still works leaves
a megabyte of diff that says nothing. **Look at what changed before committing
it, and `git restore` it when the answer is "the labels moved".**

## The format

**WebP, re-encoded from the PNG the browser handed over.** A browser screenshot is
a PNG and a PNG of a labelled map is about a megabyte; the Slab is on the page now
(#176), so this is a file a reader is sent rather than one an agent opens. The
Slab's 1.1 MB becomes 216 KB at `encode.quality` 0.9, for a picture nobody can tell
apart at the size it is drawn.

**The encode is a canvas in the same Chromium that took the shot**, rather than
Pillow or sharp. Nothing new has to be installed for a script that already drives
a browser, and the file on disk came out of one encoder rather than two — a
re-capture on a machine with a different libwebp would otherwise be a diff that
says nothing. A browser that cannot encode WebP answers `convertToBlob` with a PNG
and no error, so the blob is asked what it actually is before anything is written.

The stability loop above it still compares **PNG** bytes. It is asking whether the
map has stopped moving, and two encodes of one frame have to be equal for that
question to mean anything.

**The last line of a run is a stamp, and it has to be acted on.**
`/portfolio/img/` is cached by the deployment, so a re-captured Slab that kept its
URL is a Slab nobody is served. Paste it into `VERSION` in
`src/sections/eater-map/slab.ts` — the same arrangement the Projects Panel's
recording has, and for the same reason.

A `<picture>` ladder like the corner pictures' is still not here, and is not
needed while the capture writes one size: the Slab is drawn between 220 and 478
CSS pixels wide across the band, and 786 covers that at two device pixels each.
