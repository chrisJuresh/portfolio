# CLAUDE.md

Agent-facing notes for this repo. [README.md](README.md) tells a visitor what the site is, and
[`docs/editing.md`](docs/editing.md) is for running and editing it.

## How work happens here

The author asks for something and it gets done: change it, look at it, land it.
There are no tickets, specs, pull requests or planning rounds. Do what was asked,
and mention anything else you notice in the reply instead of fixing it.

[`CONTEXT.md`](CONTEXT.md) is the vocabulary (**Shell**, **Kernel**, **Section**,
**Turn**, **Timeline**, **Token**, **Content**, **Variant**, **Bake**, **Check**)
and is binding on identifiers and prose. [`docs/adr/`](docs/adr/) holds the eight
decisions that are binding on the build.

## Worktrees, and landing

**Every change is made in its own git worktree, on its own branch. Nothing is
written in the main checkout**, not even a one-line fix. A hook denies it. The
main checkout is for reading and `git pull --ff-only origin development`.

```bash
pnpm feature start <name>
```

```bash
pnpm feature land
```

`start` cuts a worktree from the fetched `origin/development`, installs it, and
serves it on a free port. `land` runs the Checks, puts the work on `development`,
and takes the worktree and its branches down. **The Checks failing is the only
gate**, and `.githooks/pre-commit` runs them on every commit too. If something
holds the directory, `land` says so and `pnpm feature clean <name>`, run from the
main checkout, finishes it. `pnpm feature list` says what is in flight.

A session that already started inside a worktree under `.claude/worktrees/` works
and lands from that one; it does not need `start`.

- **`cd` into the worktree once, in a call of its own, with the path written out
  in full.** The guard reads git commands as text, so `cd $W && git add` and
  `git -C "$W"` are denied as though they ran in the main checkout.
- **Never call `EnterWorktree`.** It adds a second gate that refuses ordinary
  compound commands and protects nothing the guard does not.
- **Stage paths by name, never `git add -A`. Never `git stash`**: the stash is one
  stack shared by every worktree.
- One worktree, one branch, one change.
- If a denial is wrong, say so in the reply, add it to `docs/friction-log.md` and
  stop. Do not work around it.
- `.claude/hooks/worktree-guard.py` is vendored. Do not edit it here
  ([`docs/agents/worktree-guard.md`](docs/agents/worktree-guard.md)).

[`scripts/feature/NOTES.md`](scripts/feature/NOTES.md) is the authority on the
commands.

## The build

`/portfolio` is an Astro and TypeScript tree under `src/`, prerendered to static
files. Four paths are served verbatim: the portal at `/` (`index.html`), the
pictures and recordings under `/portfolio/`, `/projects/`, and `/fonts/`.
`scripts/static-tree.mjs` names them once.

```bash
pnpm build
```

- `pnpm dev` works on the site; `pnpm preview` serves the built `dist/` of the
  tree it is run from.
- `/portfolio/<section>` is the same document opened at that Section (ADR 0001).
  The rewrites are declared in `vercel.json` and nowhere else. A new Section needs
  one, or the `deep-links` Check fails.
- Dependency versions are pinned exactly (ADR 0002). pnpm's settings live in
  `pnpm-workspace.yaml`.
- A Section imports its own folder and `src/kernel/`, and nothing else.
  `scripts/check-source.mjs` enforces that and the folder shape.

## Verifying a change

```bash
pnpm check
```

Builds this tree, serves it, drives headless Chromium and runs every Check. While
iterating: `pnpm check -- --no-build --only ground,moments`. Once per machine:
`pnpm exec playwright install chromium`.

**Never verify through the in-app preview.** It serves the main checkout, and its
pane does not run animations or `IntersectionObserver`.
[`docs/agents/contract.md`](docs/agents/contract.md) has what a Check may assert
and the other traps.

## Read before you touch it

| touching | read first |
| --- | --- |
| anything in `src/kernel/`, scrolling, the wheel, the Turn, the Rail, the corner pictures, the Moonlight | [`src/kernel/NOTES.md`](src/kernel/NOTES.md) |
| a Section, or adding one | [`src/sections/NOTES.md`](src/sections/NOTES.md), then that Section's own `NOTES.md` |
| `scripts/editor/`, or a pasted Annotation or Recording | [`scripts/editor/NOTES.md`](scripts/editor/NOTES.md) |
| a Check | [`scripts/checks/NOTES.md`](scripts/checks/NOTES.md) |
| a Variant (`pnpm variants`) | [`docs/agents/variants.md`](docs/agents/variants.md) |
| the plinth's marble | [`docs/agents/plinth-marble.md`](docs/agents/plinth-marble.md) |
| a photograph, `api/` or `src/kernel/photos.ts` | [`docs/agents/photographs.md`](docs/agents/photographs.md): none of them is a file |
| taking the project pictures again | [`docs/agents/recapture.md`](docs/agents/recapture.md) |
| a generator under `design/` | [`design/README.md`](design/README.md) |
| the profile README's picture of `/portfolio` | [`docs/agents/external-capture.md`](docs/agents/external-capture.md) |

These fail silently, so they are here as well:

- **Above 1100x700 the page turns and does not scroll**: one wheel push is one
  resting place. Below that it is a scroll over the same crossing. A script that
  places the page between two resting places calls
  `window.portfolio.snapping(false)` first.
- **PROJECTS is one word on the page.** The Panel's own masthead is hidden at every
  window, and the Cut Title is what the reader sees there.
- **`hold()` a Timeline before seeking it**, and keep one mount point per Section.
- **Do not write a custom property on the root per scroll.** Every element inherits
  it, so each write restyles the whole document.
- **Write scroll-driven animations in longhands.** The minifier folds them into a
  shorthand Chromium drops.

## Words, numbers and assets

A Section's words are its **Content** (`content.ts`), its named numbers are its
**Tokens** (`tokens.css`), and generated assets come from **Bakes**
(`design/bake/`). The author changes them in `pnpm editor`, which works on the
real page. Change them yourself only when asked to.

The Editor's **Recording** is a document the author may paste. A value under
ALREADY WRITTEN is already in the file; applying it again moves it twice.

`design/bake/effects/params.json` may sit untracked in the main checkout. It is
the author's tuning. Leave it alone.
