# What can be verified, and how

## Three places

1. **The built page.** `pnpm check` builds this tree, serves its `dist/` and drives
   headless Chromium. [`scripts/checks/NOTES.md`](../../scripts/checks/NOTES.md) says what
   belongs in a Check.
2. **The Editor's writes.** Given a file, a key and a value, which bytes come out:
   `scripts/editor/lib/`, tested at the bytes, because a bug there corrupts source.
3. **A pure function with a test beside it** under `scripts/`. `pnpm test` runs these
   alone and `pnpm check` runs them first.

A composition has no test. Look at it: screenshot the built page at several windows, in
both themes, at several scroll positions.

## The friction log

`docs/friction-log.md`. When a permission rule, a hook or the classifier refuses
something, append what was attempted, which gate refused, the exact refusal, and what
would prevent it. `pnpm feature` appends to it itself. Grep the refusal against
`.claude/hooks/worktree-guard.py` before blaming the guard.

## Traps

- **The in-app browser pane does not composite and serves the main checkout.** Motion
  never advances there, and from a worktree it shows the wrong code. Use headless
  Chromium against your own `dist/`.
- **`pnpm dev` and the build can disagree about the cascade.** Judge the build.
- **`pnpm install` does not download a browser.** Run `pnpm exec playwright install
  chromium` once per machine.
- **pnpm's settings live in `pnpm-workspace.yaml`.** pnpm 11 ignores `.npmrc` for
  `saveExact`, and the failure is a caret reappearing in `package.json`.
- **An image pasted into a chat cannot be written to disk.** Adding one needs a path.

## Why `.claude/settings.json` says what it says

`CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH: 1` and `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS: 4`
stop subagents starting their own and keep the number running to what one person can
read. The `deny` rules on `.env` are a guard rail for Claude's own file tools and not a
guarantee: a script that opens the file itself is not stopped. `.gitignore` un-ignores
the directories project skills, agents, commands and scripts live in, because a worktree
holds only what git puts there.
