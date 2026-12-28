# Flying your own ship: a trial

**28 December 2026.** Asked for by the owner: a few ships to fly about in and try, that can shoot. A page of its own to try it on; **nothing in the game opens it yet.** Built on `56faca415`.

![The four ships](flying-ships.jpg)
![Shooting](flying-shooting.jpg)

## Trying it
`node scripts/space-age/fly-test/build.mjs <folder>` makes the page (about 4 MB); serve the folder over http. Keys: the mouse turns and aims, W and S forwards and backwards, A and D slide, Shift with W is faster, the left button shoots. There are no others.

## What is where
- `src/Game/Space/fly/flight.js`: all the sums, with no picture and no keys (`flight.test.js` flies it). `SHIPS` holds every number: speed, turning, guns. The Earth is 1,000 across half of it, so 1 is 6.4 km.
- `ships.js`, `shapes.js`: the four ships and the drone, in the plates of the great works (`works/real/kit.js`), each with its own shadow.
- `earth.js`: the game's own maps of the Earth, seen from any height and side, with its air, clouds and town lights; the stars, the Sun and the Moon.
- `sparks.js`: shots, fire, sparks and dust, all in one draw. `scene.js`: puts it together. `createFly(canvas, { maps, towns })`, then `show(dt)` or `frame(dt, held, pointer)`.
- `scripts/space-age/fly-test/`: the page, its keys and what is written over the picture.
- In the game itself only `zoom/rocks.js` changed: two of its parts can now be used from outside. It draws what it drew.

## Rules of the flying
- The Earth comes back below by itself. The lowest he can go is 180 km (`LOWEST`); the page says so when he is there.
- Rocks bounce him off, and nothing hurts him. Drones don't shoot back.
- Shots go to where the thing under the pointer will be, so a moving drone can be hit. A missile goes off when it passes close.
- A large rock breaks into three. What he shoots, or leaves far behind, is made up for by a new one ahead: 26 rocks and 6 drones.
- "Change ship" takes him back to where he began.
- On a slow graphics card the picture is drawn with fewer points until it goes smoothly.

## To bring it into the game (not built)
- The calendar stops while he flies, and the trip is added when he arrives, so that Undo and saves stay exact.
- Its strings go into `public/lang/catalog-en.json`, and it needs its update notice.
- Not tried on a real graphics card, nor for speed on the owner's PC.
