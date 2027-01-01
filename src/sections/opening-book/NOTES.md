# Opening Book

One CS2 map with the sun going over it, and one throw shown in three places: on
the map, in the game and on the tablet.

Opening Book lights a side rather than colouring it. CT is a sunrise in the east
of the map and T a sunset in its west, and changing side moves the sun. So that
is the whole idea of this Section: one thing moves, and what it lights follows.

## The parts

- **The Model** is the app's own 3D map of Mirage with its roofs off, photographed.
- **The Sun** stands on a half ellipse over it, from "CT side" in the east to
  "T side" in the west.
- **The Day** is the Timeline: progress 0 is sunrise, 1 is sunset.

The markup rests at sunset. The CT half of every pair is `hidden` in the markup,
and `timeline.ts` takes the attribute off when it is there to show it. So a page
without script gets one whole side: the map, its throws, the clip's first frame
and the tablet.

Three things ask for a progress: the two buttons, a hand on the Sun, and the
arrival, which crosses once from sunrise to sunset when the reader first comes to
rest here. After that the side is the reader's. `wanted` in `timeline.ts` is where
the playhead should be; the transport lets go of it if something else has seeked.

## The Model is pictures

`design/opening-book/model.mjs <folder>` opens a copy of the app, holds its camera
at one angle and moves the app's own light in 28 equal steps. Two ends are kept
sharp and stand as `<img>`s. The steps are smaller and are drawn on a canvas that
is only up while the Sun is moving. Drawing step n+1 over step n at a part opacity
is exact at the edges, because the camera never moves.

Why not the 3D itself: it is nearly 3 MB of model and a WebGL context for a picture whose
camera does not move, and the app is one click away.

A phone takes every other step. A reader who asked for reduced motion takes none
of them: the two ends swap at once. If the steps have not arrived 1.5 seconds
after the reader has, the two ends dissolve instead.

`model.json` is where each throw and each place falls on that picture, projected
through the same camera, as shares of it. `drawing.ts` is the only reader. The
eight throws a side and the order of the places are what the app itself shows at
rest. **Run the script again and everything drawn on the Model moves with it.**

## One throw, three times

The first throw of each side in `model.json` is the one the clip and the tablet
show. `film.ts` draws its path from the thrower's hand as the grenade leaves the
hand in the clip, and finishes it as the clip shows the landing. `FLIGHT` holds
those two times and was read off the clips by eye, so a new clip needs new times.

No clip is named in the markup. Under reduced motion the poster and a play button
are there, and nothing is fetched until it is pressed.

## The wash

`.opening-book__air` is the app's own page colour standing behind the Model. It is
masked to nothing at the Section's top and foot, because a Section paints no
ground here (the Projects Panel's NOTES.md has the banding that causes). It uses
the app's two dark looks in both of the page's themes, because the page is black
by the time the reader is here in either.

## PROJECTS

The Section carries `data-landing-word`, so the page's own word stands still
across this turn as it does across the one before. Its own masthead is drawn only
inside the band and only while the Kernel is not holding the word, which is a page
without script. Below the band there is none: the Section starts with its title.

This is the third Showcase, and the first that made a resting place in the MIDDLE
of the hold. `src/kernel/NOTES.md` has what that changed.

Inside the band the Section is exactly one screen. A middle Section that is taller
has a foot no reader can turn to.

## Where the words come from

| claim | source |
| --- | --- |
| 1,877 games, 2,452 throws, ten maps | `totals` and `maps` in the app's `data.js` |
| a throw is kept when several players repeat it | the app's "Where the numbers come from": at least five, three on the older maps |
| 147 pros and 1,571 rounds; 68 pros and 2,421 rounds | `players` and `uses` of `mirage-t-s191` and `mirage-ct-m000` |
| how each is thrown and where to aim | the same two entries, shortened |
| a script throws and films them | the app's `pipeline/README.md`. Not "each one": some have no clip |
| the credit | the app's own About |
| what the tablet shows, and what it can be asked | the author's own description of it |

These move only if Opening Book's data is rebuilt.

**About the tablet, say what the player gets and stop.** Not how it works, not how
it is made, in the words, a picture, a comment or a commit message, and no claim
about what a game or a league allows. Its pictures are of a made-up round, in the
colours of the side being played. Only finished pictures of it belong here.

**The credit line stays on the screen at every size and on both sides.** It names
the match data and Valve, whose maps and game these are. The Check looks for it.

The words do not call the project open source, and the one link is to the site.
Match data and Valve's map art are both on non-commercial terms, and this page is
too.
