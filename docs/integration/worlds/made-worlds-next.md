# Made worlds: what comes next

Branch `claude/project-thread-7gh6fi`. Nothing of it is in the players' game, and no pull request is opened before the owner says yes. All worlds change in one update.

## Done
- The Liss' city: canal street, port, market, garden of pools, council, by night and by day; settings low, medium, maximum; far towers no longer flicker.

- Towers with gardens, waves, sails and a golden ring, each on a hall (`kitSpires.js`); lanterns over the squares; the council's gate and golden ribs; gold that stays gold; falling water that moves; gardens on the street's roofs and in the skyline's towers (`GREAT` in `fine.js` draws them).

- One city: the new ships (`kitShips.js`, `ships.js`), the new train, furnished rooms (`furnished.js`), street furniture (`street.js`), the law and solid walls are joined here. Roof gardens differ from house to house (`roof0`, `roof1` in `kitSpires.js`, each turned one of two ways).
- Paid for: maximum, no crowd, one picture. Canal street 594 pieces and 5.11 million triangles before, 558 and 4.72 after. Market 7.2 million before; 3.67 with everything joined. From: far towers (`stack`, `blade`), goods in shops beyond 260 m, the sea bed under a city in larger squares. Not measured on a real graphics card.

## First: what was found while walking the city (half done)
1. Floating feet. The ribs of the train stops' glass roofs (`shell` in `kitCanal.js`) end 0.16 to 0.53 m above the pavement, 11 ribs at each of 4 halts: `roof()` begins at 0.02 of its bow. Let the ribs and both end bows begin at 0 (u = -0.025) and stand on a white shoe with a gold edge; widen `FEET` to the shoe. NOT DONE YET. The market's lines of light ended about 1 m up on clear glass: done, each petal has a foot now (`market` in `kitLiss.js`).
2. Railings. `node scripts/space-age/made-worlds/edges.mjs` goes round every edge: 13771 of 25694 places have none, 43 stretches (some may be false: an edge between two paved pieces, the canal's ledge, or a stretch behind a house). Real ones: the outer edges of both banks wherever no house stands, the ends of the footways (`set` in `city.js` leaves a railing out as soon as one of its three points is near another floor: shorter pieces there), footways at the port. Gaps for the trains, stairs and landings go into `city.gaps`. Keep it cheap: `glassrail` is drawn once for all.
3. Rings of light on the ships' pads hung about 0.6 m up, by mistake: `put` stretches a shape upwards as much as sideways unless told. Mended (`pad` is put with a height of 1), NOT LOOKED AT YET. Look for other flat shapes put with a width and no height.
   Where a footway meets a round floor, its railing and its strip of light stop in the middle of the pavement and the floor's own edge has neither for some metres (the list has these corners, e.g. x 4 to 7, z 55.5 to 57). Railing and light run on into the edge of the floor there, without a break or a loose end: cut both where they cross, and fill the corner with a short piece.
4. Missing pieces of bridge: ways were laid in pieces of 39.6 m and what was left at the end stayed empty (about 9 m of the two footways between the port's outer pads), though one could walk there. Mended in `rowsIn` in `city.js`, NOT LOOKED AT YET; look at every end of a way, and do it before the railings.
Then `solid.mjs`, `lanes.mjs`, tests, pictures, the page.

## Next, in this order (speed before any new effect; waits until the coordinator says so)
Targets on the owner's PC at maximum: 110 to 120 pictures a second in a shoot-out, never under 90, about 600 pieces drawn with crowd, nothing looks different. Before and after pictures and numbers for every step, a shoot-out included. The advice behind it was written from reading code: check each claim first and say which were wrong.
1. A tool that shows pieces, triangles and time for each part of the picture (city, ground, plants, crowd, ships, shadows, reflection, effects), and the worst pictures (1 % lows). Begun: `window.tally()` in `scripts/space-age/made-worlds/page.js` gives pieces and triangles by pass and shape, no time yet.
2. From its numbers the biggest savings first: walls, edges and windows drawn together; small things left out of reflection and shadows. The crowd (`made/crowd/`, `scripts/space-age/crowd/`) is made faster on a branch of its own, `astra/crowd-speed`: those two folders are not changed here until its result has been checked.
3. The leaves' hard cut-off in `look.js`, compared in motion.
4. Only then coloured light worked out beforehand (`gleam.js`).
A second reader's findings (branch `astra/engine-review`, `docs/integration/worlds/findings/engine-review.md`, read from the code at ad036233, not measured): check each before acting. After the tool: first 1 (the mirror uses up the shadow's refresh) and 5 (a batch that grew keeps its first limit), for both would make the counts wrong; then 2 (mirror drawn with no water in view), 3 (shadow gets things outside its range), 4 (turning the head copies unchanged lists); 7 with the leaves; 6, 8, 9 for single long pictures; 10 only if the card is the limit. Say at the end which were right and which wrong.
Later: a second city of the Liss from the same kit by a seed, then the other peoples.

## How to look
- `node scripts/space-age/made-worlds/shoot.mjs <folder> <shots.json>` makes pictures. One shot: `{"kind":"made","name":"a","world":"liss-city","hour":"night","graphics":"maximum","w":820,"h":490,"seconds":29,"fov":65,"eye":[30,1.7,-480],"to":[8,34,-700]}`. The size of the first shot holds for all. `NODE_PATH` and `PLAYWRIGHT` point to an installed Playwright.
- `lanes.mjs` finds ships and trains that run through things, `meets.mjs` ships that fly through one another: run both after moving a building or a lane.
- `tryBuild.mjs <file.html> <picture>` makes the trial page.
- Tests: `node --test src/Game/Space/made/*.test.js src/Game/Space/made/crowd/*.test.js src/Game/Space/made/doings/*.test.js`.

## Traps
- No backticks in comments inside shader text.
- Reflections show the towers only a moment after arriving; before that only the sky.
- Patterns are worked out for the size of a point of the screen (`mfLines()` in `fine.js`), else far towers flicker.
- A target with samples and a stencil needs `resolveStencilBuffer: false`; a clear, two-sided material needs `forceSinglePass: true`.
- `block` entries (what one can't walk through) have their own form, see `solids.js`; `scripts/space-age/city-life/solid.mjs` lists places where one stands inside something (13 small ones on the street and at three trees).
- The far shade is worked out again after a jump: `tally()` then shows more shadows than a steady picture has.
