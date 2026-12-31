# The four wild places of the Liss' planet

Branch `claude/project-thread-3hplfe`, from `claude/project-thread-0bim5m`. No pull request: all worlds change in one update.

| Place | What there is | Its files (`made/`) |
|---|---|---|
| Vaelor's Heart | a crater with a lake of fire in the jungle, a trail up to it, an old camp | `worlds/liss-vaelors-heart.js`, `landPeaks.js`, `ownFire.js`, `kitLissWild.js`, `kitJungle.js`, `kitWay.js` |
| The Twin Veils | two falls into a lagoon, a cave behind one, lanterns of an expedition | `worlds/liss-twin-veils.js`, `landVeils.js`, `kitFalls.js` |
| The Ivory Teeth | pale needles in the shallows, a stair round the greatest (96 m), a hanging bridge, two old posts | `worlds/liss-ivory-teeth.js`, `kitTeeth.js` |
| The Rose Spiral | a reef of coral in two broken arms, a jaw over the way, the great Rose in its pool | `worlds/liss-rose-spiral.js`, `landSpiral.js`, `kitCoral.js` |

What can be looked at on foot: `made/doings/liss/<key>.js`. Each has its line in `LOADS` of `made/planet/list.js`. They all build with the kit `lissWild` (`made/kit.js`).

## What the builder can do since then

- `treads` may lie over one another: `land.tread(x, z, feet)` gives the highest floor up to 0.7 above his feet. So a stair can wind round a rock and a bridge can cross a path. `scene.ground(x, z, y)` passes the feet on.
- A row of `grows` takes `where` and `not`: `[number of the land shape, "name"]`. The names are in the WHERE functions of each land file (`landSpiral.js`: arm, middle, between).
- `lights` also work in worlds with a `dusk`, at dusk only.
- Skin 14 of the net kind "glass" is boiling foam (`fine.js`).
- A world may export `WALKS`, lists of points that `walks.mjs` walks.

## Tools (`scripts/space-age/made-worlds/`)

- `walks.mjs`: walks a place's ways with the game's own walker and says where he is stopped.
- `trail.mjs`: finds a trail over the land.
- `shoot.mjs <folder> <shots.json>`: pictures, with how much is drawn.

## Traps

- A step of more than 0.3 m stops the walker.
- Never use `Math.round(v * …)` inside a net's `at()`: the normals fail and the surface goes black. Interpolate.

## Measured

- Triangles in one picture, all passes, without a graphics card: Twin Veils 1.4 to 4.3 million, Ivory Teeth 1.1 to 2.8, Rose Spiral 1.1 to 4.8 (up to 466 pieces).
- Walked by script: Twin Veils 154 s; Ivory Teeth, beach to top, 98 s; Rose Spiral, landing to Rose, 248 s.
- Not tested: a real graphics card, Windows' shader compiler, a phone, the game itself, the full `npm test`.

## Added without being asked

The landings, a boat, a shelter, signs, the camp and its awning, the stair, the bridge, the spyglasses, the two posts and their charts, the jaw, the bowls, the glowing buds, the great Rose.

## For the owner to decide (nothing of it is built)

- Vaelor's Heart: what one can bring back from the fire.
- Twin Veils: what drove the expedition inland, and what is in its chests.
- Ivory Teeth: whether one may take the old charts, and what they show.
- Rose Spiral: the hunt for reef predators, gathering medicine from the buds, the rewards; whether the place is holy to the Liss.

## NEXT

The second pass is done, and the towns Neritha and Oravel stand: `liss-neritha-oravel.md`, with the newest checks.

## What this changes

- Tells the AI: none.
- Blocks or limits: rock is solid; the lake of fire and the crater's inner edge stop him; from the stair and the bridge he can't fall or jump into the sea.

## Woods of the Liss' own (31 December, 07:20)

No palm or other tree of Earth stands on the seven islands any more. `kitLissWood.js` (`woodShapes()`, in the kits `lissWild`, `hollow`, `ruins` and `auralis`) has four kinds more than `kitLissLight.js`: `loft` (great tree on arching ribs, bells in storeys), `fan` (open shells on a slim stem), `horn` (a bare stem that rolls up, a crest on its back), `chime` (boughs like a fountain, hung with small bells).

| Island | Its trees (name in `grows`) |
|---|---|
| Vaelor's Heart | `emberloft`, `emberfan`, `emberhorn`: black stems, dark green, rims like glowing coal |
| Twin Veils | `mistloft`, `mistveil`: grey-green and white, many long veils |
| Rose Spiral | `rosefan`: only a few, on the cay; the corals are its wood |
| Ivory Teeth, sparse | `ivoryhorn`, `ivorydish`: bone and pale green |
| Auralis | `sunstair`, `sundish`: honey and green |
| Drowned Council, sparse | `deepveil`, `deepdish`: grey-green, muted |
| Singing Hollow | `songloft`, `songchime`: blue, warm undersides |

- `broad0`, a plant that looked like a banana, is a low plant of open shells now.
- A colour seen from below is mixed with the light of the sea: on the Rose Spiral the undersides needed a far stronger red than one sees (`full`).
- `pipe` in this file takes a way that lies across the bough (`over`); without it the skin twists where a bough stands upright.
- Costs, maximum, steady picture counted at 480 by 270: at most 3.4 million triangles and about 200 pieces (dearest: the Drowned Council where he arrives). While shadows are worked out anew up to 5.5 million.
- After a change to a town run `node scripts/space-age/liss-planet/folk.mjs <town>`: done for Neritha and Auralis.
- Checked: all ways of the four wild islands, Neritha and Oravel walked by script; on Auralis, the Drowned Council, the Singing Hollow and the four towns `liss-planet/walk.mjs` finds every doing within reach. It still ends with an error code: he can brush through the outer leaves of low trees (on Auralis at 2,413 of 281,680 points, 680 before the new trees).
- Joined with `claude/project-thread-0bim5m` at 7b532f915. Two tests of `made.test.js` fail there and here alike, both about Ismere (`say.city.lanes is not iterable`; more than allowed in one square). All others of the made worlds pass. (Later joined at 9b7d1bd1b: only the second is left, mended on `claude/project-thread-sttnyp`.)
- The boats' quay and the round floor of `kitWay.js` are both called `landing`. In the kit `lissWild` the floor has to win (`boatShapes` comes first), else he is caught at the landing of the Ivory Teeth.
- Tells the AI: none. Blocks or limits: trees stop him at their stems; the great trees (`loft`) at each leg, so that he can walk through between the legs; the stair trees somewhat wider than before, also in Oravel, Velisse and Seyara.

## Undergrowth and Auralis' jetty (31 December, 08:30; for a later version of the page than 504b7e29f)

- `kitLissPlants.js` (`plantShapes("ember", …)`) grows in place of bushes, ferns, flowers, grass and vines on the seven islands, Neritha and Oravel. Names begin like those of the island's trees (`tide…`: Neritha and Oravel), then: `mound0` to `2` (bush of ruffled cups), `plume0`, `1` (feather star), `vase0`, `1` (lit tubes), `vase2` (winding straps), `glass0`, `1` (small dishes on stalks), `frill` (soft fingers with lights), `pads` (covers the ground), `fringe0`, `1` (hangs from cliffs). Colours: `ISLES` in that file.
- The colours of the grassy ground go with them.
- `kitSun.js`: Auralis' jetty of shell scales, lit scallops along both sides, a nautilus as its landing. Names, places and measures as before (`jetty0`, `jetty1`, `jettyend`).
- Costs, maximum, steady picture counted at 480 by 270: at most 3.5 million triangles and 221 pieces (Drowned Council); Vaelor's Heart 3.2, Twin Veils 2.9, Rose Spiral 2.1, Auralis 1.9, Ivory Teeth and Neritha 1.4, Singing Hollow 1.25. Oravel not counted anew.
- Checked: all ways walked again; all doings of Auralis, the Drowned Council, the Singing Hollow, Neritha and Oravel within reach. Not tested: a real graphics card, the game itself, a phone.
- Still like Earth: climbing flowers on houses, plants on the pillars of the Ivory Teeth, weed in the sea, small leaves in the crowns, the sailing boats. Velisse and Seyara keep their own undergrowth.
- Tells the AI: none. Blocks or limits: none new; one walks through all of these plants.
