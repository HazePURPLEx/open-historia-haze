# Cities for the Hurn, the Ouranth and the Ordin

Branch `worlds/alien-cities`, from `claude/project-thread-smw9wf` at `3d3bfc1f7`. Nothing in the game opens these cities yet.

## Where it stands
| City | Folder | State |
| --- | --- | --- |
| Hurn: fortresses cut into a canyon | `src/Game/Space/walk/hold/` | second look agreed; to be built in full |
| Ouranth: a dim star half wrapped in an unfinished shell | `src/Game/Space/walk/shell/` | third look made, waiting for the owner's yes |
| Ordin: one city from pole to pole, lights in perfect lines | `src/Game/Space/walk/kept/` | second look made, waiting for the owner's yes |

## The Hurn's city
One canyon running north to south, about 240 m deep. Five houses hold its ledges, 95 buildings in all; 26 more stand along one street with a channel of molten iron in it. The street ends at the gate of the Great Hold. In front of the city lie a sunken ring and a landing.

It is built the way the Hurn themselves look: black lava with fire in its cracks, iron cast in flowing relief, beasts' faces, horns.

- **Houses** are poured in lava that cooled into six-sided columns (`organ.js`), with helmets and plated shoulders of iron over them and a beast's head as the door (`faces.js`, cast by `sculpt.js` from rules of how far a place is from the surface). Each of the five houses has fire of its own colour in its cracks (`glow` in `plan.js`).
- **The Great Hold** is one horned helm. Its mouth is the gate, and the iron of the street runs out of it. Beside the steps stand the sawn-off horns of those who took the throne.
- **Life** (`things.js`): forges with hearth, bellows and anvils, tables with bread, weapon racks, a ladle that draws iron, spits, hides, awnings, a gong at the ring, plates and cords with sworn oaths.
- **Materials** (`look.js`, kinds 200 to 209): the photographed rock and rusted plates of `public/space-age/surfaces/` (CC0), and two pictures of our own in `public/space-age/hold/`, made by `scripts/space-age/hold/marks.py` (relief and cracks). `marks.js` fetches them; without them all is drawn plainer.
- `plan.js`: where everything stands, pure sums. `rock.js`: walls and floor. `tools.js`: small makers. `parts.js`: buildings, hold and street. `many.js`: near and far shapes, chains, smoke, flames, sparks. `scene.js`: `createHold`, which answers like `walk/scene.js`; by day it gives the four nearest fires light of their own.
- It fits the wild canyons of `worlds/home-worlds`: the same list of rock layers, sky, sun and wind. When both are joined, `LAYERS` in `look.js` should be read from `open/canyons.js` instead of standing twice.

## The Ouranth's city
Third look; the second (houses shaped like sleepers) was turned down: rows of one shape are not a city. It is now built with the look of their station: pearl feathers, thin gold, violet glass, slate.

A long valley with eleven terraces, each a street with houses on one side and a view on the other. The avenue on its floor leads north to the crown: a round hall that opens like a flower, and over it two horns, 700 m high, that hold the dim star between them. A small white sun behind the viewer gives the light; neither moves, so there is no evening.

- `plan.js`: where everything stands, pure sums: `round(off)` is a line round the valley, `STANDING` the houses, `GREAT` the great towers, `HALO` the feathered ring.
- `built.js`: eleven kinds of building (`KINDS`), each fine and plain: long houses with a wing folded on the roof, towers of flats, small houses, rows, domed halls, slim and great towers; lamp posts and flights of steps. `body` is a round or square form with storeys, `roof` and `plumes` lay feathers on it.
- `landmarks.js`: the valley, the bridges, the halo, the crown. `lights.js`: lamps seen from afar.
- `look.js` (kinds 210 to 219): pearl, gold, slate, walls with niches, windows with rooms behind them, feathers near (`feather`) and far (`plumage`). `heaven.js`: sky, star and shell; `seenHere` is this city's own haze.
- About 8.6 million triangles in 78 calls, a bit over one second to put together here. Still too many for an ordinary computer.

## The Ordin's city
Built anew in the look of their station: black slabs, straight edges, thin cold light. The world of `p:r235-8:3`. One plan for all of it: blocks 126 m apart, and what stands on them goes by one rule (`rankOf`: one more for every time a block's number can be halved), so it looks the same from every crossing. An avenue leads north to the core, a black ball 660 m wide with broken rows of light round it.

- `plan.js`: `STANDING` the towers, `ROADS` the raised roads, `LINES` what flies in lines, `FILES` the machines on the avenue. `built.js`: eight kinds of building (`KINDS`), all prisms with cut corners; plinth, road, carrier, core. `obelisk.js`: the owner's own model, made light by `scripts/space-age/kept/obelisk.mjs` (1.18 million triangles to 15,000).
- `look.js` (kinds 220 to 228): plates, ribs, columns of slits (one thin line each from afar), wet ground; `seenKept` is this city's own haze, thicker between the towers. `heaven.js`: clouds in long bands.
- What the ground shows is a true picture: the city is drawn first from under the ground, at half the size (`mirror`). A setting for weak computers should leave that out.
- About 11.9 million triangles in 98 calls, half a second to put together here. Most are the machines on the avenue (`soldier-far.glb`, drawn again for reflection and shadow).
- The Ordin's two other worlds (black drums with fire; one great mind) have no city yet.

## To look at it
`scripts/space-age/walk-test/hold.js` and `shell.js` are the test pages; they give `window.shoot({ w, h, ratio, hour, from, to, fov, folk })`.

## Checked
Drawn in Chromium without a graphics card, by day, evening and dusk, with no errors. ESLint is clean. The Hurn's city, without people, is about 9 million triangles in 83 calls from far off and 14 million in the street: far too many for an ordinary computer, and it takes about 16 seconds to put together here. Both must come down before it is opened.

## Not checked
Speed on a real graphics card, walking through it, the full test suite. There are no tests of its own yet.

## Next, after a yes
1. `plan.test.js`: one can walk the street, the ring, the landing and up to the gate.
2. Bake the cast shapes (`faces.js`) into a file, so that nothing is cast while somebody waits; simpler far shapes; a lighter setting for weak computers.
3. Open it from the game, join it to the wild canyon, an update notice, a pull request.

## Traps
- The far side of the Ouranth's shell lies before the star in the picture, for the star is drawn with the sky: `heaven.js` leaves out what lies behind the star.
- In `grow.js` a point where all of a row meet has no direction of its own and turns grey: never begin a net with a row of no size.
- In `look.js` the darker stone (`HUES.dark`) is a hewn block and the lighter one a column: only columns have joints with fire in them.
- `HUES.lacquer` is gone from the houses: instance colours now carry the colour of a house's fire (`vHouse`), white means the usual orange.
- `hour` in `shoot` only counts in the first shot of a page: take evening pictures in a page of their own.
- The canyon has two shadows, one near and one for all of it. The second light has no brightness of its own; `look.js` swaps them in the light's sums.
- In three.js r188 the surface colour in the light's sums is `material.diffuseContribution`.
- `Math.cos` just over a quarter turn is below zero, and a power of that is no number: keep the `Math.max(0, …)` in `tusks`.
