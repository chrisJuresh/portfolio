# Running and editing the site

What the site is and how its harder parts work is in the [README](../README.md). This page
is for working on it.

## Running it

```sh
pnpm install --frozen-lockfile
pnpm dev         # work on it, reloading as you edit
pnpm build       # check the source and the types, build, assemble dist/
pnpm preview     # serve that dist/
pnpm check       # build, then run every Check against it in headless Chromium
pnpm editor      # open the page with its words and numbers editable
pnpm watch       # preview, rebuilt whenever a commit lands on the branch
```

`site.bat`, `editor.bat` and `watch.bat` are `preview`, `editor` and `watch` by
double-click.

## Where things are

```
src/pages/portfolio.astro   the document
src/shell/                  the head
src/kernel/                 faces, colours, type, theme, the photograph dialog
src/sections/               one folder per Section: component, words, numbers
portfolio/img/              the pictures, served as they are
design/                     what makes the pictures; never deployed
scripts/                    the build's own steps, the Checks, the Editor, `pnpm feature`
```

[`src/NOTES.md`](../src/NOTES.md) is how the page works, [`CONTEXT.md`](../CONTEXT.md) is what
things are called and [`docs/adr/`](adr/) is why.

## Editing it

`pnpm editor` opens the real page. Click any text to change it, drag a number under
Tokens, or measure something and copy the instruction for an agent. It writes only
`content.ts`, `tokens.css` and `src/overrides.css`.

## Links

`/portfolio/<section>` opens the page at that Section. The rewrites are in `vercel.json`,
which the local servers read too. `/` goes to `/portfolio`, and the old `/projects` goes
to the projects.

## Deployment

Vercel builds `main` and serves `dist/`. Work lands on `development` first.

## The README's pictures

`docs/images/` is pictures of the live site at 1440x900, in both themes for the first
screen, with the pointer over the photographs so that their faded ends are lifted. They are
not deployed. Take them again after a release that changes that screen.
