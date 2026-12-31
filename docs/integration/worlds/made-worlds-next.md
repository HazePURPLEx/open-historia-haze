# Made worlds: what comes next

Branch `claude/project-thread-7gh6fi`. Nothing of it is in the players' game, and no pull request is opened before the owner says yes. All worlds change in one update.

## Done
- The Liss' city: canal street, port, market, garden of pools, council, by night and by day; settings low, medium, maximum; far towers no longer flicker.

- Towers with gardens, waves, sails and a golden ring, each on a hall (`kitSpires.js`); lanterns over the squares; the council's gate and golden ribs; gold that stays gold; falling water that moves; gardens on the street's roofs and in the skyline's towers (`GREAT` in `fine.js` draws them).

- One city: the new ships (`kitShips.js`, `ships.js`), the new train, furnished rooms (`furnished.js`), street furniture (`street.js`), the law and solid walls are joined here. Roof gardens differ from house to house (`roof0`, `roof1` in `kitSpires.js`, each turned one of two ways).
- Paid for: maximum, no crowd, one picture. Canal street 594 pieces and 5.11 million triangles before, 558 and 4.72 after. Market 7.2 million before; 3.67 with everything joined. From: far towers (`stack`, `blade`), goods in shops beyond 260 m, the sea bed under a city in larger squares. Not measured on a real graphics card.

## Done: what was found while walking the city
- The ribs of the halts' roofs and the market's lines of light stand on feet; the light of the ships' pads lies in the stone; ships on pads stand on it and are solid; footways are laid to their end; an empty terrace inside a tower is gone.
- Railings: `city.js` puts them all the way round everything paved, except where that lies on something else paved, and in `gaps` (doors of trains, feet of bridges, houses). The line of light belongs to the rail (`rail` in `kitLiss.js`), so both turn a corner together. `scripts/space-age/made-worlds/edges.mjs` finds edges without one: 6 single places are left, sills of the two open shops and one inner corner. `square` on a way: it ends straight across.
- Free for homes (another branch, `kitHomes.js`): x 60 to 190, z -60 to 40.

## Next, in this order (speed before any new effect)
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
