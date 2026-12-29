# The city of the Ordin

The owner agreed to its look on 29 December. Nothing in the game opens it yet. Folder `src/Game/Space/walk/kept/`, test page `scripts/space-age/walk-test/kept.js`, branch `claude/project-thread-q7d5p7` (from `try/editor`; the city came over from `worlds/alien-cities` at `c2cb3c4ac`).

## What it is
Black slabs, straight edges, thin cold light, like their station. The world of `p:r235-8:3`. Blocks 126 m apart; what stands on them goes by one rule (`rankOf`), so it looks the same from every crossing. An avenue leads from the great tower (south, z 1008) to the core (north, z -1900).

- `plan.js`: where everything stands, how high the ground is (`groundOf`), what flies and marches. `built.js`: eight kinds of building, raised road, carrier, core.
- `spire.js`: the great tower, 1,400 m. The shape is the owner's own model, measured row by row and drawn anew from the numbers (460,000 triangles became about 4,500), so that its edges are straight at that size.
- `terrace.js`: steps, terraces with niches, the bastion an obelisk rises from, the hall inside the great tower.
- `obelisk.js`: the owner's obelisk in two finenesses (`scripts/space-age/kept/obelisk.mjs`). `march.js`: the machines that march and those that wait (`scripts/space-age/kept/march.mjs` makes the plain bodies). `solid.js`: what stands in the way, worked out block by block as one comes near.
- `look.js` (kinds 220 to 224 and 260 to 264; 225 to 229 are the station's): plates, ribs, slits, wet ground, gates, the light inside the tower; `inHaze` puts a model's own material into this city's haze. `heaven.js`: clouds.
- What the ground shows is a true picture: the city is drawn first from under the ground, at half the size (`mirror`).

## Done
- 11.9 million triangles a picture became 0.7 to 2.3 million; the agreed pictures look the same.
- The machines march in step, the lines fly.

## Next
1. Look at everything up close at the height of whoever walks there; pictures for the owner.
2. A lighter setting for weak computers (`set({ full: false })`: no mirror).
3. `plan.test.js`: what one can walk, and that nothing stands in the way. ESLint, the tests of this folder.
4. A pull request into `try/editor` that nobody merges here. The main team opens the city in the game.

## Traps
- `look(camera)` has to be called for the mirror's camera too, and again for the real one after it.
- Large blank plates look empty: they carry smaller plates, vents and small lights.
- The core needs smooth normals, or the sun shows on it as a square; the plain obelisk needs flat ones, or it shines like wax.
- In three.js r188 the surface colour in the light's sums is `material.diffuseContribution`.
- An obelisk's own foot is 160 m wide, far more than a block: `obelisk.js` draws it in, and the bastion hides that.
- `many.js` and `marks.js` in `src/Game/Space/walk/` are shared with the Hurn's and the Ouranth's cities: don't change them here.
