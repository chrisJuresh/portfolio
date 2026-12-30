# design/censor: filming the photo vault

Dev-only: `.vercelignore` excludes `design/`. How to film it again is
[`docs/agents/recapture.md`](../../docs/agents/recapture.md).

| file | what it is |
| --- | --- |
| `recapture.mjs` | the command: films both clips and puts them in the Panel |
| `vault-page.mjs` | opens the vault as the clips show it, and decides which photographs are in it |
| `capture-frame.mjs` | the size, the travel and the top margin of each clip |

**The author's rule: nobody they know is in the clips.** The vault's own filters decide, and
nobody has to look through the photographs. A stranger in the background is fine. If the author
points at a photograph, its hash goes in `LEFT_OUT` in `vault-page.mjs`.

The Record Engine used to film this. It is not needed: a clip is one page put at 56 places.
