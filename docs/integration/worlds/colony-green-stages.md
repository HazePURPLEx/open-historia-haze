# New colonies: the same city as its world turns green

**2 January 2027 · Claude, "Build up the new space colonies" · `claude/project-thread-gttijh`.** jj, 18:32, about the [cities of a red world](colony-mars-cities.md): "yes but what happens if we teraform the planet?"

## For the owner

Four pictures of one city from one place: today's red world, the first rain (a sea in the valleys, moss), green (grass and woods, domes still up), a second Earth (blue sky, the glass gone, houses grown in between). The rocks and the round red houses stay, so it still looks like its own world. Pictures only.

**Done without asking:** where the sea lies; valleys in the land for it to fill, so this land differs a little from the earlier pictures; nothing is ever built lower than the later sea; the floors of old domes stay as round places; how thick the woods are.

## What changed (all in `scripts/space-age/made-worlds/colony/grow/`)

- `stages.js` (new): what differs at each stage (ground, sky, clouds, water, woods). The stages are the game's own (`src/runtime/space/age/green.js`). "Thin air" has no picture: it looks like the red world.
- `woods.js` (new, pure): trees in patches on gentle dry ground, clear of roads, houses and water. `trees.js`: whole crowns for seeing from high up.
- `towns.js`: `sea` (nothing is built where it will be) and `filled` (a town that began under domes and has grown between them). `roads.js`, `earthworks.js`: only a road that has to crosses water, on a bridge.
- `today.js`: windows and slopes take the colours of the stage.
- To draw them: `node grow/grow.mjs <folder> dead-far,rain-far,green-far,earth-far 500000` (maps: `rain-map` and so on).

## Tests

- `node --test grow/*.check.js plan/*.check.js`: 29 pass, 0 fail. New: the land is the same at every stage, nothing built stands in the sea, the same domes and what stood under them at the last stage, trees clear of roads, houses and water.
- ESLint on `grow`: no complaints. All four pictures looked at at full size.
- Not tested: 20 million people at the later stages (only a map of the first rain), from space, close by, speed, a real graphics card. `npm test` was not run: nothing the game loads has changed.

## Players see

Nothing yet.

## Open

- In the game a greened world still has its old look: `madeOn` has no description for it. These stages could become one.
- Nobody has looked at the stages between two of these (the game's numbers run smoothly).
- Streets and the houses beside them are laid anew for the last stage; only the domes and what stood under them are kept to the metre.
