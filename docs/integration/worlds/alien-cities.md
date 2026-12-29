# Cities for the Hurn, the Ouranth and the Ordin

Branch `worlds/alien-cities`, from `claude/project-thread-smw9wf` at `3d3bfc1f7`. Nothing in the game opens these cities yet.

## Where it stands
| City | Folder | State |
| --- | --- | --- |
| Hurn: fortresses cut into a canyon | `src/Game/Space/walk/hold/` | second look agreed; being built in full |
| Ouranth: a dim star half wrapped in an unfinished shell | `src/Game/Space/walk/shell/` | third look agreed; to be built in full ([own file](alien-cities-ouranth.md)) |
| Ordin: one city from pole to pole, lights in perfect lines | `src/Game/Space/walk/kept/` | second look agreed; to be built in full ([own file](alien-cities-ordin.md)) |

## The Hurn's city
One canyon running north to south, about 240 m deep. Five houses hold its ledges, 95 buildings in all; 26 more stand along one street with a channel of molten iron in it. The street ends at the gate of the Great Hold. In front of the city lie a sunken ring and a landing.

It is built the way the Hurn themselves look: black lava with fire in its cracks, iron cast in flowing relief, beasts' faces, horns.

- **Houses** are poured in lava that cooled into six-sided columns (`organ.js`), with helmets and plated shoulders of iron over them and a beast's head as the door (`casts.js`; the rules they are cast by stand in `scripts/space-age/hold/faces.js` and `sculpt.js`). Each of the five houses has fire of its own colour in its cracks (`glow` in `plan.js`).
- **The Great Hold** is one horned helm. Its mouth is the gate, and the iron of the street runs out of it. Beside the steps stand the sawn-off horns of those who took the throne.
- **Life** (`things.js`): forges with hearth, bellows and anvils, tables with bread, weapon racks, a ladle that draws iron, spits, hides, awnings, a gong at the ring, plates and cords with sworn oaths.
- **Materials** (`look.js`, kinds 200 to 209): the photographed rock and rusted plates of `public/space-age/surfaces/` (CC0), and two pictures of our own in `public/space-age/hold/`, made by `scripts/space-age/hold/marks.py` (relief and cracks). `marks.js` fetches them; without them all is drawn plainer.
- `plan.js`: where everything stands, pure sums. `rock.js`: loose rock. `tools.js`: small makers. `casts.js`: reads the cast shapes. `guests.js`: the models. `parts.js`: buildings, hold and street. `many.js`: chains, smoke, flames, sparks. `scene.js`: `createHold`, which answers like `walk/scene.js`; by day it gives the four nearest fires light of their own.
- **Made once and fetched:** `public/space-age/hold/casts.bin` (4.7 MB) holds the cast iron and the canyon's rock in several finenesses. `scripts/space-age/hold/casts.mjs` makes it from the rules and from `plan.js` (`walls.js` works the rock out). Whoever changes the canyon's form, `CASTS` or the rules runs it again.
- **The owner's own models** (`guests.js`): the cracked lava as the floor of the ring, two molten stones where the road leaves the landing, the citadel of claws as the fire at the end of the Great Hold, the red tree beside the road. `scripts/space-age/hold/guests.mjs` makes them light; the tree's 1.8 million triangles of foliage became 6,550 sprays of leaves (`tree.bin`, `spray.webp`). Before that the tree was thinned to about two million triangles, for the whole of it is too much for the script. The rune chest is left out: its painted skulls and its signs, real runes among them, aren't the Hurn's. Without the models the city still stands; the ring then has sand.
- `holdReady()` in `scene.js` fetches all of it; `createHold` can only be called after it.
- It fits the wild canyons of `worlds/home-worlds`: the same list of rock layers, sky, sun and wind. When both are joined, `LAYERS` in `look.js` should be read from `open/canyons.js` instead of standing twice.

## The part all three cities share
Finished in one go so that nobody changes it twice; whoever needs something else in it says so first.

- `src/Game/Space/walk/many.js`: `createMany(scene, stuff, { casts })` draws many of one thing in several finenesses, leaves out what the camera doesn't see (`look(camera)` before every picture) and lets a plainer shape throw the shadow. `pieces(net, side)` cuts one great net into pieces, so that those out of sight are left out. `hold/scene.js` shows how both are used; with them the Hurn's street went from 10.4 to 3.2 million triangles a picture, and looks the same.
- `src/Game/Space/walk/marks.js`: fetches a city's surface pictures.
- `public/space-age/hold/cracks.webp` and `public/space-age/shell/grown.webp` are used by more than one city.

## To look at it
`scripts/space-age/walk-test/hold.js` is the test page; it gives `window.shoot({ w, h, ratio, hour, from, to, fov, folk })`.

## Checked
Drawn in Chromium without a graphics card, by day, with no errors. ESLint is clean. A picture takes 0.6 to 1.2 million triangles without people (it was 8 to 14 million), 2.6 to 3.4 million in the moment when the shadows are drawn anew, and the city takes about two seconds to put together (it was 16).

## Not checked
Speed on a real graphics card, walking through it, the full test suite. There are no tests of its own yet.

## Next
1. `plan.test.js`: one can walk the street, the ring, the landing, up to the gate and into the hold.
2. The pictures anew, by day and in the evening.
3. Fetch `try/editor` in, a pull request. The main team opens the city in the game, and joins it to the wild canyon.

## Traps
- In `look.js` the darker stone (`HUES.dark`) is a hewn block and the lighter one a column: only columns have joints with fire in them.
- `HUES.lacquer` is gone from the houses: instance colours now carry the colour of a house's fire (`vHouse`), white means the usual orange.
- `hour` in `shoot` only counts in the first shot of a page: take evening pictures in a page of their own.
- The canyon has two shadows, one near and one for all of it. The second light has no brightness of its own; `look.js` swaps them in the light's sums.
- In three.js r188 the surface colour in the light's sums is `material.diffuseContribution`.
- `Math.cos` just over a quarter turn is below zero, and a power of that is no number: keep the `Math.max(0, …)` in `tusks`.
