# The Agent Contract

What can be verified here and how, what a Check may assert, where refusals are
recorded, and the traps that are expensive to rediscover. Read it before adding a
test or a Check, and before trusting a measurement.

`CONTEXT.md` is the vocabulary and `docs/adr/` is the decisions. Where a name in
the code disagrees with the glossary, the glossary wins.

## Where a change can be verified

**1. The served Portfolio.** `pnpm check` builds this tree, serves that `dist/`,
drives headless Chromium and asserts what a reader would experience: the Shell,
the Kernel, every Section, the Turn, lazy mounting, the deep links, the Effect
Stack. Motion is observed by asking a Section's **Timeline** for a moment and
asserting geometry there (ADR 0003).

**2. The Editor's write boundaries.** Given a file, a key and a value, what bytes
come out: `scripts/editor/lib/`, tested at the bytes. The Editor is the only
component whose bugs corrupt source files instead of showing on screen. Its
browser half has one smoke Check, `scripts/checks/checks/editor.mjs`.

**3. A pure function with a test beside it.** `scripts/` and `design/` put the
decision in a pure function and the syscall in a thin layer over it. `pnpm test`
runs these alone and `pnpm check` runs them first. The ones under `design/`
(`eater-cards/`, `eater-slab/`) exist because their failures are silent: a stale
copy or a map in the wrong theme still writes a file that opens.

A composition has no test. Its deliverable is a look, and the author judges it by
looking at the running site.

## What a Check may assert

A Check guards something a person would not notice failing: a face falling back, a
404 on a rung nothing draws yet, a console error, dark theme drifting light, a
Timeline that stopped moving anything.

- **Checks block, they do not warn** (ADR 0006).
- **The suite stays small.** A false failure costs the author a prompt.
- **No Check asserts that anything looks good.** Assert that the ground is light
  in light theme and not that it is a particular hex; that a Timeline moves its
  element and not that it moves it eight pixels.

`scripts/checks/NOTES.md` is the authority. Read it before adding or changing a
Check: three of the traps in it make a Check assert nothing while reading as
though it does.

A green `pnpm check` means nothing invisible broke. It does not mean a Section is
right. `astro check` types `src/`, and `tsc -p tsconfig.scripts.json` types the
files that project names and nothing else under `scripts/`.

## The friction log

`docs/friction-log.md`. When a permission rule, a hook or the auto-mode classifier
refuses something, append four things: what was attempted, which gate refused, the
exact refusal, and the change that would prevent it. `pnpm feature start` and
`pnpm feature land` append to it themselves.

The gate is the part that gets written wrong, and each has a different fix. The
log's header has the table. Grep the refusal against
`.claude/hooks/worktree-guard.py` before blaming the guard: if the words are not
in that file, the guard did not say them.

## Traps

| trap | where the detail is |
| --- | --- |
| The in-app browser pane does not composite. `requestAnimationFrame`, CSS animations and transitions never advance there and `IntersectionObserver` never delivers, so a value read off a moving element is stale and lazy mounting cannot be seen. Use headless Chromium. | `scripts/checks/NOTES.md` |
| The in-app preview serves the main checkout. From a worktree it shows `development` while looking like your branch. Never verify through it, and never open the Editor through it. | `scripts/checks/NOTES.md` |
| The `eater-map` Check has a five-second wait on an animation. Other browsers running beside it can starve that and fail it falsely; run it again alone before believing it. | `scripts/checks/checks/eater-map.mjs` |
| `hold()` a Timeline before seeking it, and release it after. | `src/kernel/NOTES.md` |
| One mount point per Section. | `src/kernel/NOTES.md` |
| Placing the page between two resting places needs `window.portfolio.snapping(false)` first, or `scrollTo` is pulled back silently. | `src/kernel/NOTES.md` |
| A Variant's selector needs `:root` to outrank the composition, and nothing imports `variants.css`. Both are silent when wrong. | `docs/agents/variants.md` |
| `pnpm install` does not download a browser. Run `pnpm exec playwright install chromium` once per machine. | `scripts/checks/NOTES.md` |
| pnpm's settings live in `pnpm-workspace.yaml`. pnpm 11 ignores `.npmrc` for `saveExact`, and the failure is a caret reappearing in `package.json`. | ADR 0002 |
| An image pasted into a chat cannot be written to disk. Adding a photograph needs a path. | |

## Why `.claude/settings.json` says what it says

`CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH: 1` and
`CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS: 4` stop subagents starting their own and
keep the number running to what one person can read. The `deny` rules on `.env`
are a guard rail for Claude's own file tools and not a guarantee: a script that
opens the file itself is not stopped. `.gitignore` un-ignores the directories
project skills, agents, commands and scripts live in, because a worktree holds
only what git puts there.
