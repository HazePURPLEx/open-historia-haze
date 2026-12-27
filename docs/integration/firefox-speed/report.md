# The scene editor stopping and starting in Firefox (B-468)

**2026-12-27 · branch `claude/project-thread-si97ir`, built on `try/editor` `ac58e62b8`.** One file: `src/SceneMaker/js/stage/stage.js`.

## For the owner
In Firefox the scene editor stopped again and again for about ten seconds after it opened. The part of that which came from shaders (what draws each surface) is gone. Chrome, Edge and the client were never affected, and stay as they were.

## The cause, seen in Firefox 162
After the editor opens, it makes the shaders for the other places in the background (about 100 of the 130). A browser with `KHR_parallel_shader_compile` says when one is done. Firefox has no such thing, so three.js calls every one ready at once, and the first question asked of it (`getProgramParameter`) stops the page until it is made. All the long stops after the second second were that question, asked from `makeReady`.

## What changed
Only where the browser can't tell:
- A mark (`fenceSync`) goes into the card's queue behind the new shaders. It is looked at without waiting, and the shaders are asked only once it is passed.
- One thing at a time instead of four, with a pause as long as the work took, so that the picture gets its turn. If the player goes to a place that isn't ready, it is four at a time without pauses, as before.

## Measured
Firefox 162 on Linux, drawing without a graphics card, with Mesa's shader cache off. One run each at the end, and the earlier runs agreed. Compare before with after; the times on a real PC will differ.

| After the editor opens | Before | After |
|---|---|---|
| Stops over 50 ms | 24 | 8 |
| All of them together | 3.9 s | 1.2 s |
| The longest | 631 ms | 358 ms |
| Longest wait for a picture | 641 ms | 358 ms |
| All places ready after | 10.5 s | 16 s |
| Time to open (the same, within what one run differs from the next) | 5.8 s | 6.0 s |

- The 8 that are left come in the first 1.4 seconds and wait for no WebGL call: they are the page's own work, and were there before.
- In a browser with the extension (pretended, in Chromium): the same number of shaders, questions and calls, opens in 2.2 s and has all ready in 9.6 s (9.4 s before).
- Pictures of all five places: the same file, byte for byte, before and after, in both cases.

## Tests
The tests of `js/stage` and `js/page`: 90 pass, 0 fail. Not run: the full suite, the build. AI requests: none touched. Saves: none touched.

## Not proven
- That this is all the owner saw. The report didn't say whether it was in the editor or on the map; the map was not measured.
- Windows. Firefox makes shaders another way there, and the mark may be passed before they are done. Then a stop can remain, though a shorter one.
- Tried and left out: the same waiting behind the loading bar. The editor then opened about 3 seconds later in Chromium without the extension.
- The first picture in the bedroom took 9 seconds in this Firefox, before and after alike, with all shaders ready. It is most likely the drawing without a graphics card.

## Notice line, for whoever writes the shared one
"In Firefox, the scene editor no longer stops and starts for several seconds after it opens."

No visual change.
