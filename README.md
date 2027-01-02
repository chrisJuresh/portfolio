# portfolio

My website: a short CV, my photographs, and the projects I most want to show, on one page that moves from one scene to the next.

**Live:** [chrisj.uk/portfolio](https://chrisj.uk/portfolio), published from `main`. Changes wait on `development` first, and each branch has the README for its own page.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/first-screen-dark.webp">
  <img src="docs/images/first-screen-light.webp" alt="The first screen. A narrow column holds a short CV, and a row of photographs runs through it past both edges of the window: an orange clivia, the Gherkin, the Palm House at Kew, red flowers and St Paul's. The word PROJECTS is cut in half by the bottom of the window.">
</picture>

I wanted it to feel like something printed, with the photographs and the work on the same page. The projects used to have a page of their own, a wall of eleven cards, and in a grid like that everything looks the same. Now two of them become part of the scroll, and the rest follow as a list.

## What to look for

- **Night falls over London.** The CV stands in front of St Paul's and the London Eye. Scroll and the same two buildings go from day to night, and the word Projects rises behind them.
- **A wall of photographs turns into an app.** The view pulls back until the wall is the inside of my photo vault, and the repeats gather into stacks where the app really draws them. Then the app itself fades in over the top. The picture and the positions come from the same run of the real app, so they line up.
- **One fall from the whole of London to one restaurant.** The Eater map is five pictures of the real app sharing a centre, each about 2.8 times closer than the last. A zoom is exponential and CSS moves in straight lines between keyframes, so each level is given enough of them that the steps don't show.
- **The photographs** in the CV open larger when you click them.

## How it works

### One push, one scene

One push of the wheel moves the page to its next resting place. With a mouse that is easy, because a push is a click of the wheel. A trackpad sends dozens of events for a single flick and carries on for about a second after your fingers have left, and the browser doesn't say which events are momentum.

Acting on every event runs through the whole page in one flick. Waiting for silence ignores a second flick made during the first one's tail. So the page reads the shape instead. A push is over when the wheel falls to half its peak, and a new one starts when it climbs to twice its lowest point since, which a fading tail never does. There is no timer to wait for.

You can also change your mind halfway. The glide starts from the speed the page already has, so scrolling back in mid-air slows, stops and returns instead of jumping. Touch and the scrollbar work as they do anywhere.

### Photographs with no address

The photographs in the strip aren't image files that somebody could save, hotlink or scrape. Each page load gets copies made for it. The one exception is the picture that appears when you share a link to the page.

```mermaid
sequenceDiagram
    participant B as Browser
    participant F as Function
    participant S as Encrypted store
    B->>F: Names, sizes needed and a random seed
    F->>S: Fetch the sealed originals
    S-->>F: Encrypted files
    Note over F: Decrypt, resize, mark,<br/>cut into 64-pixel tiles, shuffle
    F-->>B: One encrypted sheet of mixed tiles
    Note over B: Decrypt, put the tiles back,<br/>draw on a locked canvas
```

- **The sheet is scrambled.** Tiles from every photograph in the request are mixed into one JPEG, and each may be mirrored, turned upside down or made negative. The seed gives both sides the same shuffle and the key to the encryption.
- **The canvas is locked by the browser itself.** Before drawing, the page puts one pixel from another origin on it. Browsers refuse to let a script read a canvas that has been touched by another site, so their own security rule does the work.
- **Every copy is marked.** Nothing can stop a screenshot, so each copy carries three invisible marks: a public watermark that stands for my copyright line, a secret pattern, and a second pattern that records the moment the page was loaded. I can check a picture found elsewhere against them.

The method comes from [landing](https://github.com/chrisJuresh/landing), which does it for one photograph at a time and tests how much editing the marks survive. Here it had to be quick for a whole strip. Photographs you can see are asked for first, and the rest as you get near them. The originals are sealed as JPEG, because the function decodes one for every visit and AVIF took five times as long.

### Keeping the motion smooth

An earlier version drove everything from script, with about 700 KB of it, and changed the colour of the whole page through a CSS variable on the root element. Changing an inherited variable makes Chromium restyle everything below it, whether or not anything uses it, and that took nearly all the time a frame has.

Now the motion is CSS that follows the scroll position, and animates only `transform` and `opacity`. The script moves the scroll position from one resting place to the next and touches nothing else. The photo wall goes one step further: its numbers are written into the keyframes at build time, because a variable inside a keyframe is worked out again in every frame, for every one of 112 photographs.

### Changing it without breaking it

Judging type and spacing means looking at the real page, so I built an editor that sits on top of it. I click words to change them or drag a number and watch the layout move. It replaces only the characters of that one value in the source file, so it can't rearrange the code or lose a comment. An automated check then opens the built page in Chromium and tests what a visitor would notice, such as whether one push moves one scene and whether a script can read a photograph back.

If you ask for reduced motion, or your browser can't tie an animation to scrolling, you get the same page standing still.

## Running it

You need Node 22 and pnpm.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Then open `/portfolio`. The photographs and their key aren't in the repository, so a fresh clone shows made-up pictures in their place. [Running and editing the site](docs/editing.md) covers the editor, the build and the checks, and [`docs/adr/`](docs/adr/) has the reasons behind the main decisions.

## Credits

Built with [Astro](https://astro.build) and set in [Libre Caslon](https://github.com/thundernixon/Libre-Caslon), under the SIL Open Font Licence. The watermark is Meta's [Pixel Seal](https://github.com/facebookresearch/videoseal). Map data © OpenStreetMap contributors. The photographs are mine, and all rights to them are reserved.
