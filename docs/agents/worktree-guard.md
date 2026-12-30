# The worktree guard

`.claude/hooks/worktree-guard.py` denies writes in the main checkout. It is a copy
taken from [chrisJuresh/skills](https://github.com/chrisJuresh/skills). **Do not
edit it here**: a fix made here is lost at the next resync and leaves the copy
undatable. Fix it upstream and resync.

`.claude/worktree-per-change.json` records which upstream commit the copy came
from and the sha256 of its LF-normalised bytes. It also carries this repository's
`delivery` block (`pnpm feature land`, `pnpm feature clean <name>`,
`enterWorktree: false`), which the guard prints in its messages. A message naming
a pull request or `ExitWorktree` comes from a guard older than `c8574fd`; resync.

## How it judges a command

- **Write and Edit** are judged on the path they target.
- **git** is judged on the directory it would run in, worked out by reading the
  command's tokens. A `cd` or `-C` whose argument is a shell variable cannot be
  read, so the guard falls back to the session's own directory and may deny a
  legitimate `git add`. Write the path out in full.
- **A subprocess is invisible to it.** A script that opens files itself can write
  in the main checkout unseen, so running one from the right directory is on you.
- `CLAUDE_WORKTREE_GATE` is read from the hook's own environment, so a session
  cannot turn the guard off with a per-command prefix.

The hook that runs is the main checkout's copy, so a resync takes effect only once
it has landed and the main checkout has been pulled.

If it calls a worktree finished when nothing was merged from it, `gh pr list
--head <branch> --state all` returning nothing settles it. Delete the marker the
denial names, log it, and report it upstream.

## Resyncing

From a worktree. `cd` into it in a call of its own with the path written out: a
compound `cd <path> && python …` does not persist the directory, and the installer
is a subprocess the guard will not stop from writing the whole install into the
main checkout. If that happens, restore each tracked file with
`git show HEAD:<path> > <path>`, since `git checkout` is denied there.

```bash
python ~/.claude/skills/worktree-per-change/scripts/install.py --repo . --branch development --dry-run
```

Then without `--dry-run`. `--status` reports what is installed, and reads the main
checkout.

The install leaves three things this repository does not take. Undo them every
time:

1. It rewrites `.claude/settings.json`. Revert that if only line endings changed,
   and delete the `settings.json.*.bak` it leaves.
2. It writes CRLF. Normalise the files it touched to LF.
3. It installs `.claude/scripts/land.py`, a `land` record beside the `guard` one,
   and a `Bash(python .claude/scripts/land.py:*)` grant. Delete all three. That
   script pushes, opens a pull request and merges it, which is a pre-approved way
   to land without the Checks (ADR 0005).
