# The Opening Book

The Showcase for the CS2 project: a roofless **Model** of Mirage, real grenade **Throws** drawn in
the air over it, and the **Tablet** in front of it, showing whichever Throw belongs to the spot the
reader picks. Read this before changing anything behavioural. A word, a size or a colour is a
Content or a Token edit and needs none of it.

## Three layers and one box

The Model is an `img`, the Throws are an SVG in that picture's own pixels (2400 by 1400), and the
spots are buttons placed by percentages of the same box. They agree at every window because all
three are the stage's box. Anything that gives one of them its own size or offset takes the lines off
the map by an amount nobody will see is wrong. The `opening-book` Check measures it.

`design/opening-book/bake.mjs` makes all of it: it takes the picture with the cs2 project's own
scene and puts each flight through that same camera. **The camera, the map and the choice of Throws
are in `choices.mjs`.** Change one there and bake again; never edit `assets/throws.json`.

- A white arc is lost on pale stone, so each flight is drawn twice, a dark line under a bright one.
- A flight starts at the hand and a spot is on the floor, so a dotted line joins the two.
- The faint lines are the T side's forty most used other throws that have a clip.

## What the Tablet says

It is drawn for this page in HTML, because a capture of a whole tablet is unreadable at this size and
would answer one spot and not six. The pictures and clips on it are the project's own recordings.
**Nothing from the real tablet's files belongs in this repository**, not its markup, styles, icons,
words or data, copied or adapted. Only a finished picture or recording of it may come in.

What the Tablet says is data and not Content, so the Editor does not offer it:

- `throws.ts` splits the project's own name for a lineup ("Window smoke from T spawn 2") into what and
  where from, and drops the "(1)" that only its list needs.
- The clock is the usual moment in the round the throw is made, counted down from 1:55 as the game
  counts it. A throw from a spawn says "Buy time".
- What you would say for it is "Book, smoke for window": the type, then the place. Each of the
  six was tried with the tablet's own code and brought up its own Throw first. Try a new one before it
  goes on the page.
- Where there is no Stand or Aim sentence, the project has not written one. The row is left out.

Every spot carries its answer in `data-*`, and `tablet.ts` only moves it across. **The clip has no
`src` in the markup**: it is fetched when the reader arrives, and never for somebody who asked for
less motion or runs no script. Their Tablet keeps the aim picture. The other spots' pictures are
fetched on arrival, because the words change at a press and a late picture would be the last spot's.

## The Arrival

The Timeline. Progress 1 is the markup as it rests. It is driven like the Eater Map's Lift, for the
reasons in that Section's `timeline.ts`. Below the band it starts as the Model comes up the window,
and does not run again when somebody scrolls back up past it.

`pathLength="1"` is on every flight so a dash of 1 is the whole of it. Do not add
`vector-effect: non-scaling-stroke`: Chromium then measures dashes in screen pixels.

## The two compositions

In the band the writing is on the left, the Model runs to the right edge, and the steps run along the
foot into the Tablet, because the Tablet is the fourth of them. The Tablet's width is the lesser of a
share of the column and a share of the window's **height**. With the column alone it covered the
A ramp spot at 1536x760.

PROJECTS is the landing's word in the landing's slot (`data-landing-word`, `src/kernel/NOTES.md`).
The title is sized from the masthead's cap by two ratios, as the Eater Map's is, but in CSS: 0.7 and
0.67 are the two faces' cap heights. Change either face and change those.

Below the band it is one column. The tag beside a spot would cover a phone's whole map there, so the
line above the Model says it. Neither the Model nor the Tablet is taller than the window.

## Where the claims come from

Counted from the project's own `data.js` on 1 January 2027, and they move when it publishes again.

| on the page | the field |
| --- | --- |
| 1,877 games | the sum of `games` over the ten maps. Single maps, so never "matches" |
| 2,452 throws | the sum of `lineups` |
| Thrown in N rounds | that lineup's `uses` |

Do not say on this page:

- that the tablet is allowed, safe or undetectable. It may count as outside help on FACEIT;
- a match result, or how often it has been used;
- how the tablet knows anything, or how it is set up. Say what the player gets and stop there. This
  repository is public, so that holds for notes, comments and commits too;
- any address but the site's and its public repository's;
- a player's name. The match data is for non-commercial research and teaching.

How many throws have a clip is left off on purpose: it was still going up when this was written. The
six here are the latest recordings. Bake again from the project's media folder when there are newer.
