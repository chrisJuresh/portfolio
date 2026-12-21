# design/

Generators, instruments and records. Dev-only: `.vercelignore` keeps the whole
folder out of deployments, and nothing here is served by the site.

What a generator writes is committed where the site reads it (`portfolio/img/`,
`portfolio/video/`, a Section's `assets/`). What it reads is mostly not: source
photographs, plates and font files live in ignored `sources/` directories.

```
design/
  bake/              the numbers each generator is run with. One folder per Bake:
                     recipe.json declares the command and every parameter,
                     params.json holds what has moved off the defaults. The
                     Editor's Bakes surface writes it and the generators read it,
                     through tuning.py
  plate/             build-plate.py develops the three corner photographs
  effects/           build-textures.py bakes the film and paper textures
  plinth/            build-slab.py renders the marble plinth in Blender;
                     add-stone.py puts a new photograph on it. The authority is
                     docs/agents/plinth-marble.md
  cut-title/         build-cut-title.py draws PROJECTS; morph/ works out the
                     outlines it turns into. morph/README.md
  eater-slab/        captures the Eater Map's Slab from a sibling Eater checkout
  eater-cards/       vendors the Eater Map's Cards from the Eater app
  censor/            obscures the photographs in the Projects Panel's recording
  record/            the Record Engine Project that recording is made with
  og/                builds projects/og.jpg
  frame-glass/       the studio the Frame's Lens was chosen in
  legacy/            three of the tuners the Editor replaced. legacy/README.md
  glass-tuner.html   the Frame's retired WebGL titlebar material, on sliders
  variants.css       the typographic comparison: eight variants of one type stack
  shots/             that comparison's committed renders
  reference/         pictures compositions were measured off. Ignored: they show
                     real people
  tools/             render-variants.mjs (`pnpm variants`), render-stages.mjs
                     (`pnpm stages`), the recording's roll and origin checks, and
                     render.mjs, which made shots/
```

`pnpm variants` writes `sheets/` and `pnpm stages` writes `stages/`. Both are
ignored and wiped on every run.

## What still opens, and how

`run.bat` in the repository root serves these pages. `pnpm dev` and `pnpm preview`
do not serve `design/`.

`/portfolio` is an Astro build, so a page served from the repository root that
frames `/portfolio` gets an empty frame:

- `glass-tuner.html` draws its material on its own backdrops. Its photograph and
  recording backdrops, which came from the hand-written page, are gone.
- `legacy/plinth-tuner.html` and `legacy/plinth-studio.html` work apart from their
  framed preview.
- `tools/render.mjs` cannot re-render `shots/`.

To see an asset on the real page, run its Bake from `pnpm editor`, which rebuilds
the page around it.

## The sky in the corner photographs is a matte and not a crop

The page's own paper is the sky. Cropping cannot do it: the dome is the tallest
thing in its frame, so the tallest rectangle without sky starts below the
balustrade and loses the lantern, the cross and the curve of the dome.

`build-plate.py` takes an RW2 and cuts a matte, or an RGBA PNG and uses its alpha
as given. What ships is the second, and `plate-source.json` records
`"matte": null` to say so. For the first:

- The test is brightness and connectivity to the top edge, never blueness. The sky
  is a hazy backlit white and the dome's stone is the bluer of the two, so asking
  for blue knocks out the building.
- The brightness test has two thresholds. `SKY_LUMA_MIN` starts a patch and
  `SKY_LUMA_LOW` lets it spread, which carries the matte into the dim corner of the
  frame. Connectivity to the top stops the lower one punching through the tower's
  sunlit lead roof.

Either way the sky is bled over before the frame is downsampled: every pixel short
of fully opaque is painted with the nearest kept one, so the roofline mixes the
subject with the page and not with the sky.

Each picture has its own grade per theme. The pipeline is shared, and only where a
frame's black and white are pinned differs, because one pair of endpoints cannot be
right for a dome that fills its frame and a steel lattice with sky through it.

## The levels stage, and the relation its numbers keep

Both textures are baked centred on mid-grey, and `overlay` and `soft-light` are
exact no-ops at `#fff` and `#000`, which are this page's two papers. So
`filter: brightness(B) contrast(C)` moves the flat field onto the endpoint, and the
blend clips the half that cannot show: `multiply` on white, `screen` on black.

`C × (B − 1) = ±1` lands the field exactly on the endpoint. Move the lift and
contrast Tokens together along it. Off it, the field tints the page.

`python design/effects/build-textures.py all` re-bakes the textures. It needs the
two XL JPEGs in `effects/sources/`; `portfolio/img/tex/README.md` says where they
come from and how they are attributed.

## The typographic comparison

`variants.css` and `shots/` are how the site's typeface was first chosen: eight
variants of one type stack over the hand-written page. This is not the same thing
as a Section's **Variants**, which are the general mechanism it became
([`../docs/agents/variants.md`](../docs/agents/variants.md)).

| name | what it does |
| --- | --- |
| `asis` | the Computer Modern stack falling through to generic serif, which is what visitors saw. The baseline |
| `cm` | real Computer Modern, no other change |
| `cm-swap` | every slot in real Computer Modern, no size altered |
| `cmfix` | real Computer Modern at +11.6%, with the 8pt and 9pt cuts for small text |
| `cm-all` | real Computer Modern everywhere, including the slots that name Georgia |
| `hybrid` | Computer Modern for titles and labels, Georgia for prose |
| `georgia-all` | Georgia everywhere |
| `sitka` | Sitka Text and Charter, with the years and the lead in Georgia. **Won** |

Computer Modern lost on ink density, measured in
[`../fonts/README.md`](../fonts/README.md). `/portfolio` has since moved to
Vollkorn, Spectral and Source Serif 4 at Sitka's sizes, and Sitka is the fallback
tail. Do not re-render the shots: they are the comparison as it was judged, and the
`projects__*` ones are the only surviving pictures of the retired `/projects` page.

**If you adopt a new face, host it first.** A webfont borrowed for a preview sets
the whole live page in the fallback. Subset it into `/fonts` with the recipe in
[`../fonts/README.md`](../fonts/README.md) and declare only the cuts the page asks
for.
