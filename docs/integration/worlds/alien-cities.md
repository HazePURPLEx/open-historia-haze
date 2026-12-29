# Cities for the Hurn, the Ouranth and the Ordin

Branch `worlds/alien-cities`, from `claude/project-thread-smw9wf` at `3d3bfc1f7`. Nothing in the game opens these cities yet.

## Where it stands
| City | Folder | State |
| --- | --- | --- |
| Hurn: fortresses cut into a canyon | `src/Game/Space/walk/hold/` | second look made (own buildings, real materials, street life), waiting for the owner's yes |
| Ouranth: a dim star half wrapped in an unfinished shell | `src/Game/Space/walk/shell/` | first pictures made; to be reworked in the same spirit once the Hurn's look is agreed |
| Ordin: one city from pole to pole, lights in perfect lines | `src/Game/Space/walk/kept/` | first pictures made; to be reworked in the same spirit once the Hurn's look is agreed |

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
It stands on the shell's open edge, as on the top of a wall: up is where the next plates were to go. The star lies to the north, half under the horizon, as wide as it is from space (0.4 of the shell, `homesGl.js` look 17), and never moves, so there is no evening. The houses are made like their own bodies and hang over the ground. A way leads through a hall of ribs, between the beds of the sleepers, to the ring in which the one who is awake keeps watch.

- `plan.js`, `parts.js`, `look.js` (materials 210 to 217), `scene.js` (`createShell`) as in `hold/`; `heaven.js` draws star, shell and ribs behind everything. `many.js` is taken from `hold/`.
- The sleepers are `ouranth-far.glb`, held still and drawn many times; the test page hands them over with `asleep(net, skin)`.
- About 3.3 million triangles in 41 calls, from far and in the street.

## The Ordin's city
The world of `p:r235-8:3`. One plan for all of it: squares 144 m apart, and heights that go by one rule (`standsAt`: one step higher for every time a square's number can be halved), so it looks the same from every crossing. Some squares hold cut trees or water. The machines stand at posts, 36 m apart. The only warm light comes from open doors: halls kept ready for builders who never came back.

- `plan.js`, `parts.js`, `look.js` (materials 220 to 226), `scene.js` (`createKept`) as in `hold/`. The ground is one flat sheet; its look says what is water, stone or a line of light.
- What the ground shows is a true picture: the city is drawn first from under the ground, at half the size (`mirror`). A setting for weak computers should leave that out.
- About 5.4 million triangles in 55 calls, half of them for the reflection. The far towers can be made simpler.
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
- In `look.js` the darker stone (`HUES.dark`) is a hewn block and the lighter one a column: only columns have joints with fire in them.
- `HUES.lacquer` is gone from the houses: instance colours now carry the colour of a house's fire (`vHouse`), white means the usual orange.
- `hour` in `shoot` only counts in the first shot of a page: take evening pictures in a page of their own.
- The canyon has two shadows, one near and one for all of it. The second light has no brightness of its own; `look.js` swaps them in the light's sums.
- In three.js r188 the surface colour in the light's sums is `material.diffuseContribution`.
- `Math.cos` just over a quarter turn is below zero, and a power of that is no number: keep the `Math.max(0, …)` in `tusks`.
