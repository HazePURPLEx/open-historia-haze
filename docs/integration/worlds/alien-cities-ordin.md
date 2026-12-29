# The city of the Ordin

The owner agreed to the second look on 29 December. Nothing in the game opens it yet. Folder `src/Game/Space/walk/kept/`, test page `scripts/space-age/walk-test/kept.js`.

## The Ordin's city
Built anew in the look of their station: black slabs, straight edges, thin cold light. The world of `p:r235-8:3`. One plan for all of it: blocks 126 m apart, and what stands on them goes by one rule (`rankOf`: one more for every time a block's number can be halved), so it looks the same from every crossing. An avenue leads north to the core, a black ball 660 m wide with broken rows of light round it.

- `plan.js`: `STANDING` the towers, `ROADS` the raised roads, `LINES` what flies in lines, `FILES` the machines on the avenue. `built.js`: eight kinds of building (`KINDS`), all prisms with cut corners; plinth, road, carrier, core. `obelisk.js`: the owner's own model, made light by `scripts/space-age/kept/obelisk.mjs` (1.18 million triangles to 15,000).
- `look.js` (kinds 220 to 228): plates, ribs, columns of slits (one thin line each from afar), wet ground; `seenKept` is this city's own haze, thicker between the towers. `heaven.js`: clouds in long bands.
- What the ground shows is a true picture: the city is drawn first from under the ground, at half the size (`mirror`). A setting for weak computers should leave that out.
- About 11.9 million triangles in 98 calls, half a second to put together here. Most are the machines on the avenue (`soldier-far.glb`, drawn again for reflection and shadow).
- The Ordin's two other worlds (black drums with fire; one great mind) have no city yet.

## To begin from here
Branch from `try/editor` and take only this city's files and the shared ones out of `worlds/alien-cities`: `src/Game/Space/walk/kept/`, `public/space-age/kept/`, `scripts/space-age/kept/`, `scripts/space-age/walk-test/kept.js`, `src/Game/Space/walk/many.js`, `src/Game/Space/walk/marks.js`, `public/space-age/hold/cracks.webp`, `public/space-age/shell/`, this file. The same file added unchanged by several branches doesn't clash. Material numbers: 220 to 229.

## To do
1. Up close: the avenue, a street between the towers, the place under the core, at the height of whoever walks there, as pictures for the owner before all is built.
2. Far fewer triangles: at most about 2 million a picture (`many.js`), a lighter setting (`set({ full: false })`) for weak computers, under two seconds to put together.
3. `plan.test.js`: what one can walk, and that nothing stands in the way.
4. Pictures anew, ESLint, the tests of this folder, a pull request into `try/editor` that nobody merges here. The main team opens the city in the game.

## The part all three cities share
Finished in one go so that nobody changes it twice; whoever needs something else in it says so first.

- `src/Game/Space/walk/many.js`: `createMany(scene, stuff, { casts })` draws many of one thing in several finenesses, leaves out what the camera doesn't see (`look(camera)` before every picture) and lets a plainer shape throw the shadow. `pieces(net, side)` cuts one great net into pieces, so that those out of sight are left out. `hold/scene.js` shows how both are used; with them the Hurn's street went from 10.4 to 3.2 million triangles a picture, and looks the same.
- `src/Game/Space/walk/marks.js`: fetches a city's surface pictures.
- `public/space-age/hold/cracks.webp` and `public/space-age/shell/grown.webp` are used by more than one city.

## Traps
- The machines on the avenue are most of the triangles; each is drawn again for the reflection and the shadow. `look(camera)` has to be called for the mirror's camera too.
- Large blank plates look empty: they carry smaller plates, vents and small lights.
- The core needs smooth normals, or the sun shows on it as a square.
- In three.js r188 the surface colour in the light's sums is `material.diffuseContribution`.
