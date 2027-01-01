# design/censor: filming the photo vault

Dev-only: `.vercelignore` excludes `design/`. How to film it again is
[`docs/agents/recapture.md`](../../docs/agents/recapture.md).

| file | what it is |
| --- | --- |
| `recapture.mjs` | the command: films both clips and puts them in the Panel |
| `vault-page.mjs` | opens the app as the clips show it, with the interface on its `main` and no vault |
| `wall.sealed` | the photographs in them, encrypted: which they are, and each no larger than the clips draw it, with the three marks |
| `wall.mjs` | opens and writes it |
| `answers.json` | what the vault says besides |
| `pack.mjs`, `mark-wall.py` | bring all of that out of the vault again |
| `capture-frame.mjs` | the size, the travel and the top margin of each clip |

**The author's rule: nobody they know is in the clips.** The vault's own filters decide, and
nobody has to look through the photographs. A stranger in the background is fine. If the author
points at a photograph, its line is taken out of the list `pack.mjs --list` writes, which names every
photograph there may be in the clips, and `--from` takes it back. Only the author adds one.

The Record Engine used to film this. It is not needed: a clip is one page put at 56 places.
