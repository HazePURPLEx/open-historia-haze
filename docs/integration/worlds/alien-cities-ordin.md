# The city of the Ordin

The owner agreed to its look on 29 December. `src/Game/Space/cities/` opens it. Folder `src/Game/Space/walk/kept/`, test page `scripts/space-age/walk-test/kept.js`, branch `claude/project-thread-q7d5p7` (from `try/editor`; the city came over from `worlds/alien-cities` at `c2cb3c4ac`).

## What it is
Black slabs, straight edges, thin cold light, like their station. The world of `p:r235-8:3`. Blocks 126 m apart; what stands on them goes by one rule (`rankOf`), so it looks the same from every crossing. An avenue leads from the great tower (south, z 1008) to the core (north, z -1900).

- `plan.js`: where everything stands, how high the ground is (`groundOf`), what flies and marches. `built.js`: eight kinds of building, raised road, carrier, core.
- `spire.js`: the great tower, 1,400 m. The shape is the owner's own model, measured row by row and drawn anew from the numbers (460,000 triangles became about 4,500), so that its edges are straight at that size.
- `terrace.js`: steps, terraces with niches, the bastion an obelisk rises from, the hall inside the great tower.
- `obelisk.js`: the owner's obelisk in two finenesses (`scripts/space-age/kept/obelisk.mjs`). `march.js`: the machines that march and those that wait (`scripts/space-age/kept/march.mjs` makes the plain bodies). `solid.js`: what stands in the way, worked out block by block as one comes near.
- `look.js` (kinds 220 to 224 and 260 to 264; 225 to 229 are the station's): plates, ribs, slits, wet ground, gates, the light inside the tower; `inHaze` puts a model's own material into this city's haze. `heaven.js`: clouds.
- What the ground shows is a true picture: the city is drawn first from under the ground, at half the size (`mirror`).

## Where its files come from
`kept/obelisk.glb`, `obelisk-far.glb` and the shape of the great tower: the owner's own models, made with Meshy on a paid plan. `kept/march-mid.glb`, `march-low.glb`: the game's own `soldier.glb`, made plainer. `hold/cracks.webp`, `shell/grown.webp`: our own pictures, made by scripts on the branches of the Hurn's and the Ouranth's cities. The photographed surfaces are those the game already has (CC0).

## Done
- 11.9 million triangles a picture became 0.7 to 2.6 million (3.1 from high up behind the great tower); the agreed pictures look the same. 98 calls before, 80 to 130 now.
- The machines march in step, the lines fly. A lighter setting, `set({ full: false })`: no mirror, plainer machines; 1.3 to 1.4 million triangles, 60 to 80 calls. `hourAt` changes only what comes through the clouds, the lamps always burn.
- `plan.test.js` (8 tests): the avenue from end to end, the steps, the streets, the hall, what holds, the march, how many triangles.
- One frame costs the processor 3.6 ms, 2.1 with the lighter setting (Chromium, on the machine that made the pictures; the graphics card is not in that).
- Tried out in the main team's `cities/inCity.js` (their branch at `bc03c8f18`, without people in it): one comes in, walks, and noon and night both look right.

## How to open it
A row in `cities/streets.js`, fetched like the others: `made`: `await marksReady()` (`kept/marks.js`), `createKept(how)`, `await city.ready`; `from: { x: 2, z: 33, turn: 0 }`, `rings: [20, 8]`, `lit: true`, and `dark: () => 0`. (`dark` is on the main team's branch, not yet in `try/editor`.) Without it the eyes are opened as if it were night, and the black city turns grey.

## Next
The owner agreed to it up close too (29 December, afternoon). The pull request into `try/editor` is open and nobody merges it here. The main team opens the city in the game and writes its update notice.

## Not tested
A real graphics card, the finished game, and the city with people in it.

## Traps
- `look(camera)` has to be called for the mirror's camera too, and again for the real one after it.
- Large blank plates look empty: they carry smaller plates, vents and small lights.
- The core needs smooth normals, or the sun shows on it as a square; the plain obelisk needs flat ones, or it shines like wax.
- In three.js r188 the surface colour in the light's sums is `material.diffuseContribution`.
- An obelisk's own foot is 160 m wide, far more than a block: `obelisk.js` draws it in, and the bastion hides that.
- `many.js` and `marks.js` in `src/Game/Space/walk/` are shared with the Hurn's and the Ouranth's cities: don't change them here.
- A pillar of the raised road stands before the middle of every flight of steps along the avenue: one goes up beside it.
- `solid.js` `held`: whoever is up on a block or its steps leaves it only by the foot of the steps, at any height; the walls alone don't stop a jump. The random runner in `plan.test.js` checks it, on foot and jumping, with the Earth's pull and a third of it.
- A building's foot has to stay on its block (`FOOT` in `plan.js`): some used to hang up to 13 m over the side streets. Whoever changes a shape in `built.js` changes its row there; the test says so if it was forgotten.
