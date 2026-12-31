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

## Done: speed, without a change of looks
The whole city is drawn out of one heap (`heap.js`): all shapes' points in one large shape, all rows (what stands where) in one picture the shader reads, one call for each pass. Nothing behind him is drawn, shadows take only what the light's volume holds, glass and water reflect only what stands on their side.

Counted at maximum, by night, no graphics card here. "Before" is the playable city at 54d6e64ab.

| Place | Pieces before | now | Triangles before | now |
| --- | --- | --- | --- | --- |
| Shop street, no people | 411 | 81 | 3.20 M | 1.82 M |
| Market, no people | 449 | 95 | 4.12 M | 2.95 M |
| Shoot-out, 500 people | 695 | 368 | 4.27 M | 3.95 M |
| Shoot-out with guards | 693 | 372 | 4.42 M | 4.11 M |

Processor for one picture, on the same slow machine: shoot-out 21.6 ms before and 17.2 now, with guards 16.4 and 9.7 (two runs side by side, so take it as a fifth to two fifths less). The pictures differ in at most 123 of 518,400 dots. NOT measured: a real graphics card, Windows.

The second reader's findings, each checked: 1 to 9 were right. 1: the mirror used up the shadow's refresh; plants and eaves close by are shaded a little differently now, which is the right shade. 2, 3, 4, 6: mended with the heap. 5: gone with the heap. 7: right, but the gain is small (about 8 % fewer dots that jump). 8: a real leak, 742 to 1219 lists on the graphics card over a long flight, steady below 200 now. 9: right; all shapes that stand anywhere are made while loading. 10: right by its count, not touched, because only a real card can say whether it matters. A sea without its towers for some pictures after a jump was a fault of its own: the surroundings were still those of the last place.

What still costs most in a shoot-out: people (about 190 pieces with shadows and mirror), rooms (34, and 34 again in the water), ground (34), shops and keepers (32). People are made faster on `astra/crowd-speed`; `made/crowd/` and `scripts/space-age/crowd/` are not changed here until its result has been checked.

### The heavy new places
Steady picture (no new shadows), maximum, no people. Before: 3hplfe at 5f9f3c68, 5zzemz at 90b8372c. Islands counted at 480 by 270, the street at 960 by 540.

| Place | Pieces before | now | Triangles before | now |
| --- | --- | --- | --- | --- |
| Rose Spiral, landing | 258 | 170 | 4.33 M | 2.39 M |
| Vaelor's Heart, landing | 364 | 193 | 4.94 M | 2.95 M |
| Vaelor's Heart, trail | 331 | 173 | 4.21 M | 1.91 M |
| Dusk street, its start | 273 | 273 | 5.83 M | 3.01 M |
| Dusk street, middle | 271 | 271 | 4.56 M | 2.36 M |

- The islands gain from the heap alone. Compared after the picture has settled and with the shadow's mend (finding 1) in both: without it plants and trunks near him were shaded too little, so an island looks a little darker in the shade than it did before.
- The street: `street/plainer.js` cuts each piece into blocks of about 5 m with plainer orders of the same points, each as plain as one point of the screen allows, in the mirrors 3.6 (`TRUE`, `BLURRED` in `street.js`). It works from `street.bin` as it is, in the land's worker.
- What is left in pieces there is mostly squares of land and sea (about 60 to 90 and 60). Drawing those in one go too was looked at and left: well under the 600 wanted, and every world's own land look would have to follow.
- Coral that costs most: `posy0` to `posy2` far off (about 0.4 M of 2.4), which have three steps and no fourth.

## Done: the places that came on the night to 31 December, counted

At maximum, 1920 x 1080, each at the heaviest of the places one goes to there. "Usual": a picture in between; "most": a picture that also throws the sun's shadows anew (every 8 to 10 m he walks). None of it measured on a real graphics card.

| Place | Pieces, usual / most | Million triangles, usual / most |
|---|---|---|
| City, market, 500 people | 140 | 3.23 (was 246 pieces, 5.63) |
| City, shoot-out, 500 people | 192 | 4.60 (was 250, 5.51) |
| City, canal street, 500 people | 219 | 3.73 (was 4.30) |
| Velisse | 160 / 193 | 2.75 / 4.81 |
| Drowned Council | 241 / 277 | 2.53 / 3.20 |
| Ismere | 160 / 200 | 2.45 / 3.97 |
| Oravel | 154 / 186 | 2.34 / 4.13 |
| Twin Veils | 169 / 201 | 1.93 / 2.76 |
| Seyara | 152 / 191 | 1.62 / 2.77 |
| Singing Hollow | 177 / 215 | 1.60 / 2.94 |
| Neritha | 161 / 196 | 1.26 / 2.08 |
| Ivory Teeth | 195 / 235 | 1.24 / 2.15 |
| Auralis | 153 / 184 | 1.22 / 1.89 |
| The ring of docks with its gates, in the flight | 65 | 0.97 |
| The towns on the ice, in the flight | 37 | 0.90 |
| The portal, open | 32 | 0.52 |
| The mirrors | 24 | 0.39 |
| Added by the city's animals | 8 | 0.28 |
| Added by a boat close by | none (they are in the heap) | 0.02 |

- The city as it is with the work of all threads up to 08:00. The lighter insides alone, with everything else the same: market 154 pieces and 3.99 million, shoot-out 168 and 4.22, canal street 209 and 3.51.
- What had made the city heavier again: the insides of the three great shops and the homes (`inside/`, a quarter to half a million triangles each) were drawn in full as far as 130 to 155 m, also from behind and beside; so were the weapons on show, in the water's mirror too. Now each is drawn only where the picture has it and only from before its front (`inside/seen.js`), and plainer the farther off: never more than about a point of the screen (`inside/plainRoom.js`, worked out beside the page while it loads). Before and after can't be told apart by eye: at five places at most 0.6 % of the dots differ at all visibly, all of them along edges.
- Open water over deep ground is drawn as one square on the islands too: 15 to 25 pieces less, the same dot for dot.
- `parts.mjs` counts at a player's size now, without drawing: how plain a part is depends on how many points high the picture is. A small picture says too little.
- Still the most in the city: bodies close by (up to 0.9 million triangles in the market), the farthest towers (`blade`, `stack`, about 0.7).

## Done: a clock in the cities

The light goes with the time of day in the city, on all islands and on the crossing (see "The time of day" in made-worlds.md). Counted in the city with 500 people at 1920 x 1080: usually as before, on average 0.8 % more; while shadows are thrown anew, five pictures out of some twenty-five are up to 8 % heavier (it was one picture, 28 % heavier), and every three seconds six pictures are up to 17 % heavier, for the six sides of what glass and water mirror, as also while walking. Played through half a day in the built page: no programme, shape or picture is made on the way. Not measured on a real graphics card.

Left: worlds whose sky holds real bodies (they need the true turning of that body), the dusk street's page, whose light is worked out for one hour, and the pages of the planet and of Ismere, which still ask for day, dusk or night. Opening hours, keepers and the crowd belong to the city's life (city-life.md).

## Next, in this order
1. The owner's measurement on the real card, at maximum, in a shoot-out (120 wanted, never under 90). If the card is the limit: finding 10.
2. The crowd's result, when it comes. The farthest step of the people can be left out of the water: `userData.dry = true` on its mesh.
3. Coloured light worked out beforehand (`gleam.js`), only if the measurement leaves room.
4. A second city of the Liss from the same kit by a seed, then the other peoples.

## How to look
- `node scripts/space-age/made-worlds/shoot.mjs <folder> <shots.json>` makes pictures. One shot: `{"kind":"made","name":"a","world":"liss-city","hour":"night","graphics":"maximum","w":820,"h":490,"seconds":29,"fov":65,"eye":[30,1.7,-480],"to":[8,34,-700]}`. The size of the first shot holds for all. `NODE_PATH` and `PLAYWRIGHT` point to an installed Playwright.
- `node scripts/space-age/made-worlds/parts.mjs <folder from city-life/build.mjs> [out.json]` says what each part of a picture costs, for each pass, with people and in a shoot-out (`ONLY=street,turn,market,fight`). One at a time, about three minutes.
- `lanes.mjs` finds ships and trains that run through things, `meets.mjs` ships that fly through one another: run both after moving a building or a lane.
- `tryBuild.mjs <file.html> <picture>` makes the trial page.
- Tests: `node --test src/Game/Space/made/*.test.js src/Game/Space/made/crowd/*.test.js src/Game/Space/made/doings/*.test.js`.

## Traps
- No backticks in comments inside shader text.
- What moves by itself or comes later goes through `heap.piece()`; a material drawn from the heap needs `extensions.multiDraw` and `...draws()`. Without the browser's `WEBGL_multi_draw` it falls back to one call for each shape, with the same picture.
- Patterns are worked out for the size of a point of the screen (`mfLines()` in `fine.js`), else far towers flicker.
- A target with samples and a stencil needs `resolveStencilBuffer: false`; a clear, two-sided material needs `forceSinglePass: true`.
- `block` entries (what one can't walk through) have their own form, see `solids.js`; `scripts/space-age/city-life/solid.mjs` lists places where one stands inside something (13 small ones on the street and at three trees).
- The far shade is worked out again after a jump: `tally()` then shows more shadows than a steady picture has.
