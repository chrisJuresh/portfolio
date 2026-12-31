# One tick of the wheel is one Rest

ADR 0009 gave the wheel back to the browser. The page is a row of states with long
animations between them, so that meant ten or fifteen ticks to get through one, and
stopping half way through most of them. The author asked for a tick to a state.

`src/kernel/rests.ts` takes the wheel and the keys and eases the scroll position to the
next Rest. The animations are still CSS on the scroll position and know nothing about it,
so everything else in ADR 0009 stands: there is no library, no timeline in script, and
touch, the scrollbar and the still page behave as they do anywhere.

A turn is counted by the push. One event is too little, because a trackpad's tail would
run through the whole page; one gesture is too much, because a second flick into the tail
of the first would be lost.

## Consequences

The state a Section stops in has to be finished there, so its `data-rests` and its
`animation-range`s change together.

A glide runs on the main thread. What is on the page at the time has to stay cheap: a
`transform` and an `opacity`, and no layout.
