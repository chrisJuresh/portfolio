# Portfolio

`chrisj.uk` is a personal site, and `/portfolio` is all of it: one document, read by
scrolling, made of Sections. These are the names used in the code and the docs.
The Editor reads them from here: a term is a bold line of its own ending in a colon.

**Portfolio**:
The document at `/portfolio` and everything in it.

**Section**:
One part of the page, in a folder of its own under `src/sections/` with its
markup, styles, Content and Tokens. It may read the Kernel and nothing else.

**Shell**:
The head and the script that opens a deep link. It holds no composition.

**Kernel**:
What more than one Section uses: faces, colours, type, theme, Rests, the
photographs and their dialog.

## The Sections

**Front Screen**:
The résumé, the London scene behind it, and the word "Projects" the
scene ends on.

**Photo Gallery**:
The photo app, shown by a wall of photographs that turns out to be the
app and stacks itself there.

**Eater Map**:
The restaurant map, shown as one fall from the whole of London to one
table.

**Opening Book**:
The Counter-Strike grenades professionals repeat, shown as every one on a
map, then five of them, then the one the tablet picks.

**Catalogue**:
The other projects, two with a picture and the rest as a list.

**Contact**:
The address, and the last picture.

## What a composition is made of

**Scene**:
St Paul's, the London Eye and the sky, by day and by night.

**Rest**:
A place the page is meant to be looked at. One tick of the wheel goes from one
to the next.

**Pile**:
Photographs of one thing, stacked with the best on top.

**Strip**:
The row of photographs in the résumé.

**Sealed**:
A photograph as it is kept: marked and encrypted, and never a file on the site.

**Capture**:
A picture of one of the author's apps as it runs, taken by
`design/captures/`.

## What is edited, and how

**Content**:
A Section's words and its list of pictures, as data in `content.ts`.

**Token**:
One of a Section's named numbers, a custom property in `tokens.css`.

**Editor**:
The local tool that opens the real page and changes its Content and Tokens
in place.

**Bake**:
A generator the Editor can run, declared by a folder under `design/bake/`.
There are none at the moment.

**Annotation**:
The Editor's measured description of a change it cannot write itself,
for an agent to apply.

**Recording**:
Every Annotation from one sitting, as one document.

**Override**:
A value the Editor wrote to `src/overrides.css` so the page looks right
until an agent folds it in.

**Check**:
A headless, blocking assertion about the built page. Never about whether it
looks good.

## Elsewhere

**Career Record**:
The private repository that is the source for every fact about the
author's work and study.

**Vault**:
The author's photo app, running on their own machine. The photographs come
out of it.
