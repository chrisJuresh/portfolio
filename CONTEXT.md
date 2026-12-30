# Portfolio

`chrisj.uk` is a personal site, and `/portfolio` is all of it: one document, read by
scrolling, made of Sections. These are the names used in the code and the docs.

**Portfolio**: the document at `/portfolio` and everything in it.

**Section**: one part of the page, in a folder of its own under `src/sections/` with its
markup, styles, Content and Tokens. It may read the Kernel and nothing else.

**Shell**: the head and the script that opens a deep link. It holds no composition.

**Kernel**: what more than one Section uses: faces, colours, type, theme, the
photograph dialog.

## The Sections

**Front Screen**: the résumé, the London scene behind it, and the word "Projects" the
scene ends on.

**Photo Gallery**: the photo app, shown by a wall of photographs sorting itself into
piles, and then by the app's own screens.

**Eater Map**: the restaurant map, shown as one fall from the whole of London to one
table.

**Catalogue**: the other projects, two with a picture and the rest as a list.

**Contact**: the address, and the last picture.

## What a composition is made of

**Scene**: St Paul's, the London Eye and the sky, by day and by night.

**Pile**: photographs of one thing, stacked with the best on top.

**Strip**: the row of photographs in the résumé.

**Capture**: a picture of one of the author's apps as it runs, taken by
`design/captures/`.

## What is edited, and how

**Content**: a Section's words and its list of pictures, as data in `content.ts`.

**Token**: one of a Section's named numbers, a custom property in `tokens.css`.

**Editor**: the local tool that opens the real page and changes its Content and Tokens
in place.

**Bake**: a generator the Editor can run, declared by a folder under `design/bake/`.
There are none at the moment.

**Annotation**: the Editor's measured description of a change it cannot write itself,
for an agent to apply.

**Recording**: every Annotation from one sitting, as one document.

**Override**: a value the Editor wrote to `src/overrides.css` so the page looks right
until an agent folds it in.

**Check**: a headless, blocking assertion about the built page. Never about whether it
looks good.

## Elsewhere

**Career Record**: the private repository that is the source for every fact about the
author's work and study.

**Vault**: the author's photo app, running on their own machine. The photographs come
out of it.
