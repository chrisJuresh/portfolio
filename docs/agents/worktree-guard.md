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

Pull the skill's checkout first. Then, from the main checkout:

```bash
pnpm feature start guard-resync
```

```bash
python ~/.claude/skills/worktree-per-change/scripts/install.py --repo C:/full/path/to/.claude/worktrees/guard-resync --branch development --in-place
```

Write the worktree's path out in full. The installer is a subprocess the guard cannot
see, so `--repo .` from the wrong directory writes the install into the main checkout.
`--in-place` keeps it in the worktree `start` made, which has what the Checks need.
If it does land in the main checkout, restore each tracked file with
`git show HEAD:<path> > <path>`, since `git checkout` is denied there.

Then commit and `pnpm feature land`. Nothing has to be undone by hand any more: because
`delivery.command` is this repository's own, the installer leaves out `land.py` and the
permission to run it, which would be a pre-approved way to land without the Checks
(ADR 0005). It writes LF, and rewrites `settings.json` only when a setting changed.
`--status` reports what is installed, and reads the main checkout.
