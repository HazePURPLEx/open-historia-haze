# The canyon city of the Hurn

Branch `worlds/alien-cities`. The owner agreed to the look on 29 December. The city is finished and can be walked; `src/Game/Space/cities/` opens it. The cities of the Ouranth (`walk/shell/`) and the Ordin (`walk/kept/`) have branches of their own.

## The Hurn's city
One canyon running north to south, about 240 m deep. Five houses hold its ledges, 95 buildings in all; 26 more stand along one street with a channel of molten iron in it. The street ends at the gate of the Great Hold. In front of the city lie a sunken ring and a landing.

It is built the way the Hurn themselves look: black lava with fire in its cracks, iron cast in flowing relief, beasts' faces, horns.

- **Houses** are poured in lava that cooled into six-sided columns (`organ.js`), with helmets and plated shoulders of iron over them and a beast's head as the door (`casts.js`; the rules they are cast by stand in `scripts/space-age/hold/faces.js` and `sculpt.js`). Each of the five houses has fire of its own colour in its cracks (`glow` in `plan.js`).
- **The Great Hold** is one horned helm. Its mouth is the gate, and the iron of the street runs out of it. Beside the steps stand the sawn-off horns of those who took the throne.
- **Life** (`things.js`): forges with hearth, bellows and anvils, tables with bread, weapon racks, a ladle that draws iron, spits, hides, awnings, a gong at the ring, plates and cords with sworn oaths.
- **Materials** (`look.js`, kinds 200 to 209): the photographed rock and rusted plates of `public/space-age/surfaces/` (CC0), and two pictures of our own in `public/space-age/hold/`, made by `scripts/space-age/hold/marks.py` (relief and cracks). `marks.js` fetches them; without them all is drawn plainer.
- **The fire of the Great Hold** (`parts.js`, `greatHold`): iron breaks out of the end wall over broken columns, falls in torn streams (`look.js`, fire with luck under .15) into a basin of columns and runs out through the jaws of a cast beast with two great horns. Smoke under a roof is the same as over the chimneys, with a width below 0 (`many.js`).
- `plan.js`: where everything stands, pure sums. `rock.js`: loose rock. `tools.js`: small makers. `casts.js`: reads the cast shapes. `guests.js`: the models. `way.js`: what stands in the way, also on the steps and in the Great Hold. `parts.js`: buildings, hold and street. `many.js`: chains, smoke, flames, sparks. `scene.js`: `createHold`, which answers like `walk/scene.js`; by day it gives the four nearest fires light of their own.
- **Made once and fetched:** `public/space-age/hold/casts.bin` (5.8 MB) holds the cast iron and the canyon's rock in several finenesses. `scripts/space-age/hold/casts.mjs` makes it from the rules and from `plan.js` (`walls.js` works the rock out). Whoever changes the canyon's form, `CASTS` or the rules runs it again.
- **The owner's own models** (`guests.js`): the cracked lava as the floor of the ring, two molten stones where the road leaves the landing, the red tree beside the road. `scripts/space-age/hold/guests.mjs` makes them light; the tree's 1.8 million triangles of foliage became 6,550 sprays of leaves (`tree.bin`, `spray.webp`). Before that the tree was thinned to about two million triangles, for the whole of it is too much for the script. The citadel of claws is no longer used; please don't put it back. The rune chest is left out: its painted skulls and its signs, real runes among them, aren't the Hurn's. Without the models the city still stands; the ring then has sand.
- `holdReady()` in `scene.js` fetches all of it; `createHold` can only be called after it.
- It fits the wild canyons of `worlds/home-worlds`: the same list of rock layers, sky, sun and wind. When both are joined, `LAYERS` in `look.js` should be read from `open/canyons.js` instead of standing twice.

## Shared with the two other cities
- `src/Game/Space/walk/many.js`: `createMany(scene, stuff, { casts })` draws many of one thing in several finenesses, leaves out what the camera doesn't see (`look(camera)` before every picture) and lets a plainer shape throw the shadow. `pieces(net, side)` cuts one great net into pieces, so that those out of sight are left out.
- `src/Game/Space/walk/marks.js`: fetches a city's surface pictures.
- `public/space-age/hold/cracks.webp`. The same files, unchanged, stand on the branches of the other two cities.

## To open it in the game
1. `await holdReady()`, then `createHold({ canvas })` (both in `hold/scene.js`); it answers like `walk/scene.js`, with `solid()`, `ground`, `edge`, `lamps` and `sunAt` for the evening.
2. One comes down on the landing: `x: axis(LANDING.z), z: LANDING.z, turn: 0` (`plan.js`) looks up the road at the city.
3. The people are `public/space-age/races/hurn-man.glb` and `hurn-woman.glb`, with `-far.glb` for those far off. None are in the city itself.
4. `set({ full: false })` is the lighter drawing: smaller shadows, no smoothed edges, no shaded corners.
5. An update notice, once players can get there.

## To look at it
`scripts/space-age/walk-test/hold.js` is the test page; it gives `window.shoot({ w, h, ratio, hour, from, to, fov, folk })`.

## Checked
- Drawn in Chromium without a graphics card, by day and in the evening, with no errors. A picture takes 0.6 to 1.4 million triangles without people (it was 8 to 14 million), 2.7 to 3.7 million in the moment when the shadows are drawn anew. The city takes about two seconds to put together (it was 16), and what stands in the way another second.
- `hold/plan.test.js`: from the landing one can walk to the ring, along both sides of the street, up the steps and through the Great Hold to its fire; not into the rock, not into the poured iron but for the gratings over it.
- Whoever runs and jumps about at random, also where a world pulls less, doesn't fall off the steps, doesn't get into the iron and doesn't leave the city. Beyond z 360 `ground` gives -20, so passers-by turn back there too.
- The tests of the game but for the scene maker's own, stopped after nine minutes: 14,700 ran, and only the 27 known ones failed.
- ESLint is clean.

## For the people in it
`ground` isn't 0 everywhere: 0.6 on the landing, up to 5 on the steps and in the Great Hold, -2.4 in the ring. Whoever keeps passers-by where the ground lies over -1 keeps them out of the ring as well, and feet that always stay at 0 sink into the landing and the steps.

## Not checked
Speed on a real graphics card; the city in the built game; people walking about in it.

## Mends of 29 December, evening (branch `worlds/hurn-mends`)
- **Windows in the red rock.** Each point of the picture used to decide for itself whether a window was there, so a turn of the wall cut them in two. `plan.js` `PANES` now lists every window beforehand, only where the rock is dressed and straight over its whole width; `look.js` reads them from a small table (`panes`). `plan.test.js` checks that each is whole.
- **The Great Hold's hall.** The inner rolls of the gate and the tunnel behind them are of cut stone (`parts.js` `jambs`; kind 202 with luck from 1 up: blocks in courses, u and v in metres), the walls are half-sunk columns, `hallAt` in `look.js` takes glow and dust out in there, and the light before the gate stands 16 m further out.
- **The furnaces in the station's street.** `ironStreet.js` `gate` with `open`: leaves of lapped plates, a stoke hole with teeth, and coals behind (fire with luck above .9).

## Next
1. The main team opens it in the game.
2. Joined to the wild canyon of `worlds/home-worlds`: the ground to the south ends at an unseen line at z 360.

## Traps
- In `look.js` the darker stone (`HUES.dark`) is a hewn block and the lighter one a column: only columns have joints with fire in them.
- `HUES.lacquer` is gone from the houses: instance colours now carry the colour of a house's fire (`vHouse`), white means the usual orange.
- `hour` in `shoot` only counts in the first shot of a page: take evening pictures in a page of their own.
- The canyon has two shadows, one near and one for all of it. The second light has no brightness of its own; `look.js` swaps them in the light's sums.
- In three.js r188 the surface colour in the light's sums is `material.diffuseContribution`.
- `Math.cos` just over a quarter turn is below zero, and a power of that is no number: keep the `Math.max(0, …)` in `tusks`.
