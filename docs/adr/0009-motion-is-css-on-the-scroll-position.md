# Motion is CSS on the scroll position

**[ADR 0010](0010-one-tick-is-one-rest.md) replaces the part about the wheel.** The rest
stands.

The page's motion is CSS scroll-driven animation over `position: sticky` stages. There is
no animation library, no wheel handling and no script while the page scrolls. This
replaces ADR 0003, and with it the Turn, the page that moved one screen per push of the
wheel, and mounting Sections as they approach.

The old arrangement cost about 700 KB of script and took the wheel away from the reader.
The compositor runs `transform` and `opacity` off the scroll
position without the main thread, so the same kind of motion now holds the display's own
frame rate, and the page scrolls the way every other page does.

## Consequences

A browser without `animation-timeline: view()` gets the page standing still, as does
anybody who asks for reduced motion, so each Section has to read well without moving.

A Check sees motion by scrolling to a place and reading what is there. The Editor has no
Motion surface: a duration here is a length, and it is a Token.
