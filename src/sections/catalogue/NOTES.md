# The Catalogue

The Portfolio's fourth Section and its last: the other projects, one **Entry**
each, down one centred column. An Entry is a **Still** beside a few words — a
serif title, a small tracked line for the year and the stack, one paragraph, and
where the project lives — and the two alternate sides from one Entry to the next,
with a hairline **spine** down the middle of the column and each Entry's number
standing on that spine above its row. Where a Showcase presents one project in
depth with a composition built for it alone, the Catalogue presents many briefly
with one composition for all of them (`CONTEXT.md`, ADR 0008).

**The Entries are real now, and their source is `chrisJuresh/career-record`.**
Each one is written from that repository's `projects/<name>.md` or
`university/<name>.md` profile for the facts and the do-not-say rules each
profile carries, which is why the NHS recruitment Entry calls itself a prototype
and says nothing about adoption, and the CNN one never claims the design. The
wording is the page's own, for somebody who has not heard of the project, and a
claim is checked against the project's repository because the profiles go stale. Photo Vault and
the Eater Map are not here because they are the two Showcases; `which` is not here because its
profile gates public use on the author's decision. An Entry whose project has no
public screen to capture — a3watch sits behind Cloudflare Access, paperWiz is a
desktop app, the worktree guard is a hook — keeps the placeholder until the
author supplies a picture. The Record Engine's Still is its own interface
previewing a made-up example page, because its one configured Project is the
photo vault and that Project's clips are of real photographs; the recruitment Still is
cropped to the review form because every other screen of the demo names a seed
reviewer who could be a real person. Every word is Content, changed in the Editor rather
than here, and a figure changed in the profile is a figure to change here too.

Read this before changing anything behavioural. A word, a size, a gap or a colour
is a Content or a Token edit and needs none of it.

## The folder

The Section convention is `src/sections/NOTES.md`, and this folder keeps to it
with one thing beyond it: `assets/stills/`, where the Stills go. `Catalogue.astro`
resolves an Entry's `still.file` against that folder at **build** through
`import.meta.glob`, so a name that matches nothing fails `pnpm build` rather than
shipping a 404, and an Entry naming no file is drawn as the placeholder. Nothing
else in the repository knows the folder exists.

## What it is called, and why

**Catalogue** — as in an exhibition's: the printed list of the works, each with a
plate and a caption, numbered. The page's two Showcases are the exhibition — a
Frame on a Plinth, an Exploded View — and this is the book at the back of it. The
metaphor is the page's own and the word is in `CONTEXT.md`.

**Entry**, **Still** — an Entry is one work's record; a Still is one still of a
project's own screen, which is the word the glossary already uses for the picture
a Slab is built on. Not *plate*, which the glossary's Slab entry refuses and which
`src/kernel/corners.css` already spends on a corner picture; not *screenshot*,
*thumbnail* or *card*, each of which the glossary avoids somewhere.

## The composition

**One column, centred on the page.** `--catalogue-measure` caps it and
`margin-inline: auto` centres it. Inside the landing band the Section's padding
is `--landing-side` on both sides — the Rail's column on the left and the same
length again on the right — so the column is centred on the *page* and clears
the Rail without being pushed off centre by it. Outside the band it is the Eater
Map's own two clamps, `--catalogue-side` and `--catalogue-inset`, restated.

**Twelve columns per Entry, and a strict mirror.** The Still takes five columns
and the words the other five, with two columns of air either side of the spine
between them; the next Entry swaps them. Equal widths are what make the
alternation read as a mirror rather than as a picture and its caption changing
places, and the words are capped at `--catalogue-note-measure` inside their five
so a long note stays a paragraph. Which side is which is the row's own
`data-catalogue-side`, written by the component from the list's order, so the
stylesheet, the Timeline and a Variant read one fact instead of each counting.

**The spine is the list's `::before`**, one hairline the height of the list on
its centre line — which is the middle of the twelve columns' sixth gutter, so a
five-column Still on either side stops two columns short of it. It ends in a lit
dot, the `::after`, which is the Eater Map's leaders' full stop borrowed once.
`spineless` in `variants.css` is the composition without it.

**The number stands ON the spine, ABOVE the row, and that is the one piece of
arithmetic here worth keeping.** The obvious place for an Entry's number is beside
its words at the row's top, on the spine — and a station of two figures at
`--catalogue-number-size` is about 1.3rem wide, so its half-width is roughly the
half-gutter a six-column Still would stop short of the spine by. With the Still
on six columns the number's box touched the Still's frame at every window;
insetting the Still by a gutter on its spine side, or shrinking it to five
columns while leaving the words on five, both moved the picture to make room for
a figure. So the row is two grid rows: the station centred across all twelve on
the first, the Still and the words on the second, `--catalogue-close` apart. The
number labels the row from above, the way a numbered plate is labelled, and
nothing in the row has to make room for it. The station paints `var(--ground)`
behind itself with `--catalogue-station-pad` either side, which is what opens the
gap in the spine; it is `position: relative` so it paints in the positioned layer
above the spine's pseudo-element, which precedes it in the tree, and the list
itself is `relative` with no `z-index` so it is not a stacking context and that
order holds.

**The faces are the page's, crossed over.** The head and the titles are set in
`--face-body` — Vollkorn, the paper half's face — on the dark half of the page,
which is what makes the Catalogue read as printed matter rather than as a third
Showcase; the notes and every small tracked line are in `--face-panel`, the dark
half's sans, and the numbers, on the spine and drawn large across a placeholder,
are in `--face-year`, the face the page sets figures in. `--catalogue-accent` is
the Eater Map's warm accent restated by value: the Kernel publishes no accent, and
a second one on the dark half of the page would be a second page. A drift between
the two is something a person would see, so no Check holds it.

**The head is centred, and nothing else on the page is.** The two Showcases stand
PROJECTS at the top left; this is a spine composition, and its opener stands over
the spine. `head-left` in `variants.css` is the other answer, kept for the reason
every loser is.

**Every grey is `--ink` veiled.** `--catalogue-muted-veil`, `-quiet-veil`,
`-rule-veil`, `-frame-veil`, `-fill-veil` and `-ghost-veil` are transparencies on
the page's own ink, so each crosses with the page for nothing — the Eater Map's
idiom, and the rule the Projects Panel's fourteen grounds keep. The Section paints
no ground of its own, for the reason the Eater Map gives: the Turn finished two
Sections above this one and the page's ground is the Kernel's.

## The placeholder, and how a real Still arrives

A placeholder is the Still's box — `aspect-ratio: var(--catalogue-still-ratio)`,
a hairline frame, a fill a few per cent lighter than the ground — with the
Entry's number drawn large and faint across it in `--face-year` and the words
`content.placeholder` says in its corner. It carries `role="img"` and the Entry's
`alt` as its name, so a reader who cannot see it is told the same thing the
picture will say. A real Still is an `<img>` in the same box, `object-fit: cover`,
cropped to the same ratio so every Entry stands the same height beside its words,
and the box's `overflow: clip` — not `hidden`, which is a scroll container — is
what does the cropping.

To add one: cut the picture to `--catalogue-still-ratio` (1.6, or whatever the
Token holds), put it under `assets/stills/`, and name it in the Entry's
`still.file`. The build resolves it and hashes it into `/_astro/`; the placeholder
goes away for that Entry and nothing else changes.

## The two regimes

**At and above 1100px wide, the alternation and the spine.** Gated on the width
alone, as the other Sections' compositions are, so a wide short window — a
maximised browser on a laptop, outside the band — gets the same drawing with the
Section's own margins.

**Below it, one column.** No spine and no alternation: the number left-aligned,
then the Still the width of the column, then the words, in the order the document
already reads — `grid-row: auto` on all three, which is what lets source order
place them. The head and the foot go left too, which is where every other
Section's collapse stands. The Timeline still runs down here; a Still the width
of the column sliding six per cent of itself is a small movement and the Section
clips it.

**Inside the band the Section is the page turn's last resting place, and it is
taller than a screen on purpose.** `src/kernel/landing.css` makes every Section
after the first a port, so the Catalogue's top edge is where the last notch lands;
past it, `src/kernel/page-turn.ts` hands the wheel back to the browser — "there is
a composition to read down there and the turn has already done its job" — and a
mandatory snap relaxes inside a snap area taller than the snapport rather than
pulling the reader back up. The Kernel wrote all of that before this Section
existed, for exactly this shape, and nothing here had to be added to it. What the
Section owes the regime is `min-height: var(--fold)`, so a deep link can bring its
top to the top of the window even on a page with one Entry, and no
`scroll-margin-top`, because there is no masthead here to land on the word's line:
the port is the top edge and the padding above the head is `--landing-inset`, the
page's own top margin in the band.

**A Section added after this one takes that role over.** Its top becomes the last
port, the Catalogue's foot gets a resting place to turn to from inside it, and
nothing here changes — `src/pages/portfolio.astro` says so beside the order.

## PROJECTS does not stand here, and that is a decision

The two Showcases print the Gallery's own masthead in the Gallery's own box so the
word stands still across the turn between them (#191), and #193 is the ticket that
makes it one persistent thing. The Catalogue does not carry it. It is not a
Showcase, its head is centred over a spine rather than standing at the top left,
and a PROJECTS over a Section that is not a project would be a label on the wrong
box. The word therefore goes off the screen on the turn from the Eater Map onto
this Section, and the Rail's highlight moving to the third entry is what says
where the reader is. If #193 pins a persistent PROJECTS to the window as a Kernel
element the way the Rail is pinned, this Section's top-left is empty and the head
is centred, so the two would not collide; whether the word should be *hidden* over
the Catalogue is that ticket's call, and this file is where it will find that the
Section did not want it.

**#193 read that and took the answer.** This Section does not mark itself
`data-landing-word`, which is how the Kernel is told where the hold ends: the
word is held from the Gallery's resting place to the Eater Map's, and past that it
travels up at the document's own rate, so it leaves with the Section it is the
head of and is off the screen before this one comes to rest. Nothing hides it and
nothing has to — it is simply gone, and the Rail's highlight moving to the third
entry is what says where the reader is, exactly as this file asked. A Section that
DID want the word would say so with that attribute and nothing in the Kernel
would learn its name; `src/kernel/hold.ts` is the authority.

## The Timeline

`timeline.ts` is the arrival, scrubbed by the scroll. As the Section comes up the
window the masthead closes up out of `--catalogue-arrive-track` of extra tracking
and the standfirst rises in behind it; and as each Entry comes up, its Still slides
in from its own side by `--catalogue-arrive` of its width while it is **uncovered
from the spine outward** — a left Still from its right edge — and its picture
settles out of `--catalogue-arrive-zoom`; its words come up **a line at a time**,
each from `--catalogue-arrive-dim` of its ink and `--catalogue-arrive-rise` below
its place; and its **number lights** on the spine, overshooting and spending the
overshoot as a glow in the accent. One paused Timeline, scrubbed by one
ScrollTrigger spanning the Section from its top meeting the window's foot to its
foot meeting the same edge, so `hold()` freezes it and a moment can be asked for
(ADR 0003). Under `prefers-reduced-motion` nothing is mounted and no Timeline is
registered, because one that scrubbed nothing is the failure the `moments` Check
exists to catch.

**Where each part arrives along the playhead is laid out, not chosen.** Progress
is the share of the Section's height that has come up past the foot of the window,
so a part whose top stands `t` into a Section `h` tall begins arriving at `t / h`
and has arrived at `(t + reach × screen) / h`, where the reach is
`--catalogue-reach` — a quarter of a screen. That constant is what puts every Entry
standing above the bottom quarter of the window at rest by the time the page turn
lands on this Section's port. Inside an Entry the Still takes the whole rise, the
lines share it with a tenth's lead, and the number lights across its last quarter
and a quarter beyond. A ruler tween the whole length of the Timeline keeps its
duration at exactly 1, and every tween is clamped inside it.

**The spine draws itself, and it is the stylesheet's rather than the Timeline's.**
Its tip stands at the same line the Entries finish arriving at — `--catalogue-reach`
of the window up from its foot — which is a view timeline on the list with its
bottom edge inset by that much, run over `entry-crossing`: from the list's top
meeting the line to the list's foot meeting it. So the line reaches each number
exactly as that Entry settles and the number lights, from two mechanisms that
agree because they are the same arithmetic. `entry` is the obvious range and the
wrong one: for a subject taller than the view it ends when the subject's top
reaches the view's top, and the spine was drawn to its foot a screen into the
Section. It is off the Timeline because it is ambient and nothing needs to seek it
— ADR 0003 allows exactly that — and because a scale on a pseudo-element off a
view timeline is the compositor's, where a custom property the Timeline wrote on
the list would restyle every Entry under it on every frame of the scroll. The dot
at its foot comes on over the last three per cent. Reduced motion and an engine
without view timelines both get the spine whole.

**Every rule the arrival spends is gated.** The head and each Entry carry
`data-catalogue-arriving` until their last tween has finished, and the stylesheet's
arrival rules are all descendants of it — so at rest there is no `inset(0)` clip
keeping a Still on a layer, and no settled `translate` making every line of text a
stacking context. The custom properties fall back to their resting values too, so
a reader with no script gets the finished Catalogue either way.

**Read once at mount, and that is the trade.** The Entries' positions and the two
Tokens the Timeline spends (`--catalogue-arrive`, `--catalogue-reach`) are read
when the Section mounts, so a resize that moves an Entry, or a drag of either, shows
on the next reload. The zoom, the rise, the dim and the tracking are spent by the
stylesheet and move under a drag. The Stills are boxes of a stated shape rather
than pictures that arrive late, so the layout does not move after mount and the
positions stay right; re-laying them out on `refresh` is a small ticket if a
window that resizes across the band ever matters.

## What the Checks hold, and what is deliberately not asserted

Nothing here has a Check of its own, and the Contract says why: a composition's
deliverable is a look, and every failure this Section can have that a person would
not notice is already somebody else's Check. `deep-links` requires
`/portfolio/catalogue` to open the document at this Section's top; `rail` requires
the Rail's third entry to name it and follow the turn onto it; `moments` requires
the Timeline to seek, to hold through a scroll and to move something; `assets`,
`console`, `across`, `unpublishable` and `effect-stack` read this Section along
with the rest of the page. What a Check does not assert — that the Stills
alternate, that the numbers stand on the spine, that the head is centred — is
what the author sees at a glance, and a Check on any of it would fail the next
time it was chosen differently.

**Two Checks changed to let this Section exist, and each is the same shape.**
`eater-map` stood the page on "the last port" in three places, which was the
Eater Map's port for exactly as long as it was the last Section; it finds the
Eater Map's own port now, by that Section's snap position. And `rail` failed a
Rail whose every entry was a link — a guard against its unbuilt-entry assertion
going vacuous — which is exactly the legitimate state this Section puts the page
in; the vacuous case is a note now, and the assertion stands whenever an unbuilt
entry is back. `scripts/checks/NOTES.md` records both.

## Restatements, so they are not mistaken for choices

| here | restates | held by |
| --- | --- | --- |
| `--catalogue-side`, `--catalogue-inset` | the Eater Map's out-of-band margins | nothing — a drift shows as two Sections with different margins, which a person sees |
| `--catalogue-step` and its φ ladder | the two Showcases' spacing ladder | nothing, for the same reason |
| `--catalogue-accent` | `--eater-map-accent` | nothing, for the same reason |
| `--catalogue-label-tracking` | `--rail-tracking`, `--eater-map-point-tracking` | nothing |

The landing's own terms — `--landing-side`, `--landing-inset` — are **read**, not
restated, which is what the Kernel is for; reading two of them is not joining the
landing measure, for the reason the Eater Map's NOTES.md gives.
