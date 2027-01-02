# portfolio

My website: a short CV, 53 of my photographs, and the projects I most want to show, on one page that turns a screen at a time.

**Live:** [chrisj.uk/portfolio](https://chrisj.uk/portfolio)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/first-screen-dark.webp">
  <img src="docs/images/first-screen-light.webp" alt="The first screen. A narrow column holds a short CV, and a row of photographs runs through it past both edges of the window: an orange clivia, the Gherkin, the Palm House at Kew, red flowers and St Paul's. The word PROJECTS is cut in half by the bottom of the window.">
</picture>

I wanted it to feel like something printed, with the photographs and the work on the same page. The projects used to have a page of their own, a wall of eleven cards, and in a grid like that everything looks the same. Now three of them get a whole screen each, drawn to suit what the project does, and the rest follow as a list.

## What to look for

- **The word at the bottom.** PROJECTS is cut in half by the edge of the window, which is how the page asks you to scroll. As the page turns, its letters change from a serif into a sans and it becomes the title of the next screen without moving.
- **Night.** The page goes from paper to black as you turn it. In the dark theme, St Paul's and the London Eye stand under stars, in moonlight that slowly brightens and dims.
- **The photo vault** plays in a browser window on a slab of marble, with its reflection moving in the polish.
- **The Eater map** comes apart into layers. The cards are the app's own interface, lifted off the map and labelled.
- **The Counter-Strike guide** has a sun you can drag from one side of the map to the other. It looks like live 3D. It is 28 photographs of the model with the light moved a little each time, because the camera never moves and the real model is nearly 3 MB.

![The Eater map's screen. A tilted slab of London with red restaurant dots has the app's search box, results, station bar and restaurant card floating above it, each joined by a thin gold line to a numbered note.](docs/images/eater-map.webp)

## How it works

### One push, one page

On a desktop window, one push of the wheel turns one screen. That is easy with a mouse, where a push is one event. A trackpad sends dozens for a single flick and carries on for over a second after your fingers have left, and the browser doesn't say which events are momentum.

Acting on every event runs through the whole page in one flick. Waiting for silence ignores a second flick made during the first one's tail. So the page reads the shape instead. A push is over when the wheel falls to half its peak, and a new one starts when it climbs to twice its lowest point since, which a fading tail never does. There is no timer to wait for.

You can also change your mind halfway. The turn is a curve that starts from the page's current speed and acceleration, so scrolling back in mid-air slows, stops and returns instead of jumping. Phones and small windows scroll normally.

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

### Keeping the turn smooth

The colour of the whole page follows one number, from paper at 0 to black at 1. It began as a CSS variable on the root element, and the first turn ran at about 40 frames a second. Changing an inherited variable makes Chromium restyle everything below it, whether or not anything uses it: 14 ms for each frame, nearly all the time there is.

Now the variable doesn't inherit, and is written only on the parts of the page you can see while it changes. That takes 2.5 ms, and the turn runs at 57 to 60. The sections below are also set up early, while the browser is idle, because building one halfway through a turn is a stall you can see.

### Changing it without breaking it

Judging type and spacing means looking at the real page, so I built an editor that sits on top of it. I click words to change them or drag a number and watch the layout move. It replaces only the characters of that one value in the source file, so it can't rearrange the code or lose a comment. An automated check then opens the built page in Chromium and tests what a visitor would notice, such as whether one push turns one screen and whether a script can read a photograph back.

If you ask for reduced motion, the turns become jumps and the recordings don't download by themselves.

## Running it

You need Node 22 and pnpm.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Then open `/portfolio`. The photographs and their key aren't in the repository, so a fresh clone shows made-up pictures in their place. [Running and editing the site](docs/editing.md) covers the editor, the build, the checks and the typography, and [`docs/adr/`](docs/adr/) has the reasons behind the main decisions.

## Credits

Built with [Astro](https://astro.build) and [GSAP](https://gsap.com). The watermark is Meta's [Pixel Seal](https://github.com/facebookresearch/videoseal), and the paper texture is from [Texturelabs](https://texturelabs.org). Map data © OpenStreetMap contributors. Counter-Strike maps and game pictures © Valve. The photographs are mine, and all rights to them are reserved.
