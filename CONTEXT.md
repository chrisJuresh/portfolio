# Portfolio

`chrisj.uk` — a personal site. This context is `/portfolio`: one document,
navigated by scrolling, made of Sections. Nothing else on the site shares its
composition or its vocabulary.

## The page

**Portfolio**:
The single document at `/portfolio`, and everything in it. Its Sections are
reached by scrolling, never by clicking.
_Avoid_: the portfolio page, the CV page, the site

**Section**:
One self-contained part of the Portfolio's scroll, owning its own markup,
styles, Tokens, Content, Timeline and assets. A Section may read the Kernel and
nothing else.
_Avoid_: page, slice, module, component

**Shell**:
The thin document carrying the head, the Kernel, and the Sections' mount points.
It holds no composition of its own.
_Avoid_: layout, template, index

**Kernel**:
The small set of things every Section may rely on — faces, theme, the Turn, the
Effect Stack, the loader. The only thing permitted to cross a Section boundary.
_Avoid_: globals, shared, common, base

**Showcase**:
A Section presenting one project in depth, with a composition built for that
project alone.
_Avoid_: case study, project page, feature

## The Sections that exist

**Front Screen**:
The Section at the top of the Portfolio — masthead, bio, photo carousel, work,
education, contact, theme toggle — fitted to exactly one screen.
_Avoid_: front page, home, hero, above the fold

**Projects Panel**:
The dark Section presenting one project at a time: a masthead, copy, and the
Frame on its Plinth. The Rail stands beside it and is the Kernel's.
_Avoid_: projects page, photo gallery page, gallery

**Eater Map**:
The Showcase for the Eater restaurant map: PROJECTS at the head of the left
column with the project's title under it, the Exploded View down the middle, and
four numbered points down the right edge.
_Avoid_: the map section, the third Section

**Opening Book**:
The Showcase for the Counter-Strike 2 grenade site: PROJECTS at the head of the
left column with the project's title and words under it, the Model beside them
with the Sun on its path over it, and one throw at the foot, in the game and on
the tablet.
_Avoid_: the CS2 section, the lineups page

**Catalogue**:
The last Section, presenting the Portfolio's other projects briefly — one Entry
each, with one composition for all of them: a Still beside a few words,
alternating sides down a centred column with a spine between them. Where a
Showcase is built for one project alone, the Catalogue is where a project without
a Showcase goes.
_Avoid_: archive, list, grid, cards, other projects section, the rest

## What the composition is made of

**Turn**:
The Portfolio crossing from paper into dark as the reader scrolls. A property of
the page's ground, belonging to the Kernel, not to any Section.
_Avoid_: dark mode, the transition, scroll effect

**Cut Title**:
A word drawn as a picture rather than set as type, standing at a Section's foot.
_Avoid_: heading, wordmark, the big word

**Frame**:
The browser window a Showcase's recording is shown inside — chrome, titlebar,
controls — drawn by the page rather than captured.
_Avoid_: window, mockup, browser chrome

**Lens**:
The material a Frame's titlebar is made of: refraction, dispersion, Fresnel,
glare and tint, with a named fallback for an engine that cannot refract. It is a
lens rather than a pane because it is in front of something and bends it — a
Frame whose recording stops at the titlebar has nothing for its Lens to do.
_Avoid_: glass, blur, frosted, the shader, liquid glass

**Plinth**:
The rendered marble slab a Frame stands on, with the Frame's live reflection
lying in it.
_Avoid_: pedestal, base, stand

**Exploded View**:
A Showcase's device: one captured Slab with the Cards belonging to it raised off
its surface, every part under one camera, so an interface is shown taken apart
rather than photographed whole.
_Avoid_: the 3D bit, the scene, isometric, the diagram

**Slab**:
The captured plane an Exploded View is built on — one still of a project's own
screen, carrying none of the interface that is raised off it.
_Avoid_: screenshot, screen, phone, device, plate

**Card**:
One interface surface raised off a Slab, drawn by the page rather than captured,
and named by exactly one of the Section's numbered points.
_Avoid_: panel, frame, tile, layer, popup

**Lift**:
The Exploded View's motion, from flat to raised. Raised is the state it rests in
and flat is where the motion begins, so a reader who is shown neither still gets
the Exploded View.
_Avoid_: reveal, raise, rise, explode, the animation

**Model**:
The map in Opening Book: the app's own 3D map of Mirage, photographed from one
angle under every light of the Day, with the throws drawn over it by the page.
_Avoid_: scene, render, minimap, the 3D

**Sun**:
The light over the Model. It stands in the east for CT and in the west for T, and
a reader can move it by either button or by hand.
_Avoid_: toggle, slider, switch

**Day**:
Opening Book's motion, from the CT sunrise to the T sunset. Sunset is the state it
rests in, and everything the Sun lights changes along it.
_Avoid_: crossing (that is the page's), theme change, side switch

**Entry**:
One project's record in the Catalogue — its number, its Still, its title, the
year and the stack, one paragraph, and where it lives.
_Avoid_: item, row, card, tile, project block

**Still**:
One still of a project's own screen, shown small in a Catalogue Entry; a
placeholder stands in for one not yet taken.
_Avoid_: screenshot, thumbnail, image, picture, plate

**Rail**:
The list down the page's own left edge naming each Showcase the Portfolio has and
the Catalogue that holds the rest, marking which is on screen — and, for a
Showcase promised but not yet built, that it is not. One piece of furniture
belonging to the Kernel, not a thing a Section draws: turning from one Section to
the next moves the highlight and nothing else.
_Avoid_: nav, sidebar, menu, tabs

**Effect Stack**:
The Kernel's layers over the finished page — paper tooth, halftone, film, grain,
grille, scan, roll, tube, vignette — each inert until named.
_Avoid_: filters, overlays, post-processing

**Moonlight**:
The Kernel's one light over the dark theme's first screen: cool, cast from just
inside the top right across the ground the Front Screen is printed on, breathing
slowly, falling on the plate and the eye as a relit ladder of each, and what the
car stands against as a silhouette. The light theme has none.
_Avoid_: glow, spotlight, gradient, haze, the blue light

**Timeline**:
A Section's motion as one named, seekable object. Asking a Timeline for a given
moment is how both the Editor and a Check see motion.
_Avoid_: animation, transition, sequence

## What is edited, and how

**Token**:
One of a Section's named numbers or colours, held as a plain CSS custom
property. Tokens are the only values the Editor may change directly.
_Avoid_: variable, setting, config, knob

**Content**:
A Section's words and its list of assets, held as data, apart from the markup
that presents them.
_Avoid_: copy, strings, CMS

**Editor**:
The local surface that opens the real Portfolio and changes its Content and
Tokens in place, and re-bakes generated assets. It writes a Section's Content, a
Section's Tokens, and an Override outside every Section — and nothing else.
_Avoid_: dashboard, CMS, tuner, admin, studio

**Bake**:
A generator and the numbers it is run with, declared in one folder the Editor
reads and the generator reads too. A Token moves the page in the frame it is
dragged in; a baked parameter moves nothing until the generator has run, which is
what makes it a second kind of thing rather than another Token.
_Avoid_: preset, pipeline, job, recipe on its own, build

**Annotation**:
The Editor's output when a wanted change is not expressible as a Token: a
measured instruction, in words and numbers, for an agent to apply.
_Avoid_: comment, note, feedback, request

**Recording**:
Every measurement a session of the Editor made, as one document: one block per
element, holding the latest state of each and naming separately whatever the
Editor has already written. An Annotation is one element's instruction and is
written to be read on its own; a Recording is a screenful of rearranging, handed
over once. It reaches no file — the two lists it keeps apart are what stop an
agent applying a change that has already landed.
_Avoid_: log, history, changelog, transcript, session

**Override**:
A value the Editor wrote outside a Section's composition so the page looks right
now, pending an agent folding it in properly.
_Avoid_: patch, hack, hotfix

**Variant**:
One of several complete alternative directions for a Section, all present in the
source at once, selected by attribute so they can be rendered side by side and
chosen by eye. The losers stay as the record of what was judged.
_Avoid_: version, option, theme, experiment

**Check**:
A headless, blocking assertion about the served Portfolio, or about a tool that
writes it. Most guard something a person would not notice failing — a face
falling back, a 404 on a rung nothing draws, dark theme drifting light — and that
is what keeps the suite small. Checks never assert whether something looks good.
_Avoid_: test, spec, lint, validation

**Agent Contract**:
The document telling an agent what can be verified in this repository and how,
read before adding a Check or trusting a measurement.
_Avoid_: guidelines, conventions, readme

## Beyond this repository

**Career Record**:
The private, authoritative source for every word about the author's work and
study. Only its rendered, publishable fields ever reach the Portfolio.
_Avoid_: the CV repo, the source of truth

**Record Engine**:
The author's separate tool that drives a page through a timeline — plain data:
framerate, a starting state, and segments — and encodes the result as a clip.
_Avoid_: the recorder, the video tool

**Roll**:
Every photograph a recording's camera passes over. The vault's own filters choose
it, and leave out anybody the author knows.
_Avoid_: the photo list, the manifest
