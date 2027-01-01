# Taking the project pictures again

One section per project. Work in a worktree, as always.

## Eater Map

```bash
node design/tools/recapture-eater.mjs
```

About two minutes. It keeps an Eater checkout in this machine's temp folder, brings it up
to `origin/main`, fetches its data with `gh`, takes the Slab and the Cards into this tree,
stamps `slab.ts`, builds, and prints three pictures to look at. `--look` does only the
last two. `EATER_CHECKOUT` uses a checkout as it stands.

**Look at**

1. `phone.png`: the app on the left, this page on the right. Everything but the map behind
   and the Offline / Saved pill should be the same.
2. `desk.png` and `short.png`: no piece on top of another, and each gold line ends on the
   piece its Point describes.
3. `git diff --stat`, then `pnpm check -- --no-build --only eater-map`.

**When something moved**

| what you see | where it is fixed |
| --- | --- |
| the Check says a Card is not where the app puts it | `--eater-map-card-…-x` and `-y` in `tokens.css`: `x` and `y` from `cards.json` over 393, and the slide by as much the other way |
| a surface or the search field was not found | the selectors in `design/eater-cards/config.json`. If a surface was renamed, `ANCHORED_AT` in `leaders.ts` too |
| square corners on a raised piece | `ANCHORED_AT` names a box with no `border-radius`; name the one that has it |
| the row cap did not take | `results.cap` in `config.json` |
| something in a Card scrolls under a finger | `cards-shape.css` |

**Then the words.** Read `src/sections/eater-map/content.ts` against the app: what search
looks through, the size of the first download, the rule for which stations are listed
(`stationsWithin`), and Quality Chop House's guides.

**Decided already**

- Noble Rot Soho, searched as "Noble Rot", on a Thursday at 13:00. The Slab is centred on
  the West End and not on the restaurant.
- Below 1100px the drawing is the app's own screen, colours and places included. Above it
  only the glass is changed, so the map shows through.
- The pill says "Saved". Two results rows, not four.

**Traps**

- The restaurant data is from a private repository. It stays in the Eater checkout.
- Never edit `assets/cards/`, and never the Eater checkout.
- One browser at a time: the capture, then the Cards, then the pictures.

Why each script works as it does: `design/eater-slab/README.md` and
`design/eater-cards/README.md`.

## Photos app

```bash
node design/censor/recapture.mjs <a scratch folder outside the repo>
```

GitHub does this by itself when a push to the photos app's `main` has changed how it looks
(`.github/workflows/wall.yml`), so by hand is for when it is the filming that changes.

A few minutes. It needs `ffmpeg`, and a checkout of the photos repository in `Documents/photos`
or at `PHOTOS_REPO`, but not the vault. It films the
photographs in `design/censor/wall.sealed`, in the interface that is on that app's `main`, once in a desktop window and once in the phone layout that
readers on a phone get, puts the clips and posters in `portfolio/video/`, and changes `VERSION`
in `clip.ts`. `-2x` is the clip for a screen with the pixels for it, and `-4k` its still.
`photos-3x2` and `photos-4x3` are stills for the landing page, which shows the phone's too. With `--if-new` it stops if
the stills look as they did.

**Look at** `desktop-clip.png` and `phone-clip.png` in that folder, then run
`pnpm check -- --only projects-panel`.

**When it refuses**, the message or the selector it waited for names what moved:

| what moved | where it is fixed |
| --- | --- |
| the vault's sort button or menu | `openVault` in `vault-page.mjs` |
| its toolbar or title | `film` in `recapture.mjs`, and `top` in `capture-frame.mjs` |
| pictures served from a new address, so tiles stay empty | `RENDITION` in `vault-page.mjs` |
| it asks for what there is no answer to | `openVault` in `vault-page.mjs`, and `pack.mjs` brings the answer out of the vault |

**Then the words.** Read `src/sections/projects-panel/content.ts` against the app.

**Decided already**

- Nobody the author knows is in it, by the vault's own filters. Do not review the photographs
  for people.
- Only the photographs in `wall.sealed` are ever in it, because nobody looks before it is
  published. Which they are is the author's to say: with the vault
  running, `node design/censor/pack.mjs --list <a file outside the repository>`, change that, then
  `--from` the same file, which marks and seals them again (`docs/agents/photographs.md`).
- The Record Engine is not used. The script takes its own frames.
