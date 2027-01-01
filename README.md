# chrisj.uk

My personal site: a short CV, my photographs of London, and the things I have built.

**Live:** [chrisj.uk](https://chrisj.uk)

The page opens on the CV over St Paul's and the London Eye. Scroll and the day behind it
turns to night, a wall of photographs turns out to be an app and stacks itself, a map falls from the
whole of London to one restaurant, and two hundred grenades thin out to the one I need. One tick of the wheel moves it one state.

It is one static document. Astro writes the HTML at build time and there is no framework
in the page. All of the motion is CSS that follows the scroll position. The JavaScript
there is moves that position from one state to the next, and does the theme, the photo
strip and the enlarged photographs. A browser without scroll-driven animations, or a reader who asks for less
motion, gets the same page standing still.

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

[`src/NOTES.md`](src/NOTES.md) is how the page works, [`CONTEXT.md`](CONTEXT.md) is what
things are called and [`docs/adr/`](docs/adr/) is why.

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

## Type and pictures

Set in [Libre Caslon](https://github.com/thundernixon/Libre-Caslon), Condensed and Text,
subset and self-hosted under the SIL Open Font Licence. The photographs are mine. The map is
© OpenStreetMap contributors.
