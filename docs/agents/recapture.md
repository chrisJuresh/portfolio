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
