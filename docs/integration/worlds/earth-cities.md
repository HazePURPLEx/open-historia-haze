# The Earth's cities and streets: progress

**Branch `worlds/earth-cities`**, begun from `4059ba93b`, with the globe's ground merged up to `5d36667fe`.

## Done
- The towns of the real Earth are drawn on the globe from the vector map of OpenFreeMap (OpenStreetMap's data): houses, streets, squares, greens, rivers, quays and bridges. All of it lives in `src/Game/Space/streets/`; the head of each file says what it does.
- Near him: roofs, window frames, doors, kerbs, paint on the road, lamps, telephone boxes, whole trees, cars, cabs, buses, people. Further off: plain houses on a small picture of their ground.
- Built by hand at their places: the clock tower and Parliament's look, the Shard, 30 St Mary Axe, the London Eye.
- He can walk on the bridges and under them. Cars drive on the side of their country, wait for each other and stop for him.
- By night: lamps with a pool of light under each, lit windows, stone landmarks lit from below. The Moon's light is held back where there is a town.
- The map is credited on the flight screen while any of it is to be seen.
- The update notice is `2027-01-earth-cities`.

- The Eiffel Tower is built by hand. No other city gets more work for now.

## The job since 29 December, 14:11
It was made smaller (`TO-WORLDS.md` of the Main team). In this order: 1. his own space port on the Earth, one picture in three places first; 2. London's centre; 3. at most about four more cities after a yes to London; 4. every other city is lights and a skyline from above, with no landing in it.

## The port
- The owner approved its look on 29 December, 15:28. `src/Game/Space/port/`: `plan.js` (how it is laid out, which way it lies, the ground levelled for it and let down under its pits, what a place gives to build with), `places.js` (walls, roofs and shapes of each kind of place), `build.js` (field, hall, tower, yard, fuel, lorries), `cradle.js` (pit, cradle, gantry), `stands.js` (what he walks on and into), `lights.js` (night), `people.js`, `vapour.js`, `stuff.js` (its materials, numbers 314 to 326), `scene.js` (set on the globe).
- It is in the game: where the save says (`portOf`), with as many Freighters as land there (`freightersLanding`, one to three). He can fly down, land on the field and walk. Its notice is `2027-01-earth-port`.
- One plan everywhere. Dry places: rammed earth, vaults, sand. Mild ones: white arches, red tiles, trees. Cold ones: dark boards, steep roofs, snow. `builtOf` decides by the warmth over the year and how well things grow.
- By night every lamp is worked out for each point in the port's own material, so it costs nothing by day.
- Parked cars are drawn in full only within 12 metres of him.

## His launch site
- The owner approved its look on 29 December, 17:43. It is in the game, where the save says (`siteOf`, only where the site is his own), with landing pads once his rockets come back (`wayOf`). `launchPlan.js`, `launch.js`, `launchGround.js`; people, lamps, vapour and materials come from the port's files. Its notice is `2027-01-earth-launch-site`.
- `port/havens.js` holds the port and the launch site together behind what a port's scene has; `land/scene.js` only talks to it. `open/real.js` takes a list, `ports`, and levels the ground for each.
- Where he put both on one spot, `besidePort` (`plan.js`, used by `fly/marks.js`) sets the launch site 3 kilometres from the port. The save isn't changed.
- Tried in the built game on 29 December, 18:05: the ship stands on it by day and at dusk. Getting out: on the test page only. Walking about on it in the built game: not tried yet (about a third of a picture a second without a graphics card; open land without a launch site is just as slow there).

## Next
- The pull request into `try/editor` (report: `earth-port-and-launch-site.md`). London was tried in the built game with the live map on 29 December, 18:50.
- London's look: the owner's yes before any other city.
- **London on foot, second round (this branch, `worlds/london`; no city is named on `worlds/earth-cities`, so take `where.js`, its test and the notice from here when the two are joined):**
  - Built on 29 December, 20:30 (the owner's yes to its look and its limits: 29 December, 20:28 and 20:32; report: `london.md`): `risen` in `houses.js` gives houses without a known height that of their neighbours; `amidst` in `pieces.js` paves open places in the midst of a town; `statues.js` has the lions, the statues and the fountains, `landmarks.js` the column and `statuesIn`; `orders.js` makes columns, gables and domes out of the map's blocks; `fronts.js` has half pillars, dressed corners and balustrades; `bridges.js` `beside` takes a footpath along a bridge for its pavement; people also go by the footpaths of a square; far trees have trunks.
  - Known: the great houses' own fronts are made up, not copied (the gallery's windows, Horse Guards); the statues are nobody's likeness. Not tried: a real graphics card, a phone. The list below is what was asked for.
  - The map gives every house whose height nobody has written down a height of 5 metres. That is Whitehall's long low wall. Such a house has to take its height from those round it.
  - Trafalgar Square: the column by hand (round, statue, four lions, bronze at its foot), two fountains, plinths with statues where the map has a small block on a small step, no brick colours for small boxes.
  - The ground between a pavement and a house is bare concrete: slabs.
  - Parliament: small parts are drawn with pointed windows up to their edge and look like broken teeth: plain stone with a pinnacle.
  - Bridges: a footpath the map draws beside the road gets walls of its own.
  - Then one picture of Whitehall and one of Trafalgar Square for the owner.
- Lights and a skyline from above for every other city, and one function that says whether a spot is built up.
- A fault: some people far off have a thin line shooting from the head. It is the head's lighter shape (`roughly` in `coarse.js`): the full one is fine.
- `npm test`: 27 failures were there before this branch, none of them is from it. Run in full on 29 December, 19:02: 27 failures, all of them without this branch too.
- Later: a second round on London's look; an obelisk, a saguaro and a Joshua tree from the owner's files, made much lighter.

## Traps
- `written.js` and all it imports run beside the picture: no three.js in them.
- The lamps stand every `LAMPS` metres along a road, and `ground.js` lights its pools by the same number. The ground keeps how far along a road it is only up to 48 metres: `LAMPS` times 4 has to be 48.
- `MADE` numbers 300 to 313 belong to this town, 314 to 326 to the port, 200 to 229 to the alien cities.
- What moves uses `nearby.js`: beyond 32 metres it shows a shape with fewer triangles (`coarse.js`) that shares its points with the full one.
- The map often draws one house as many parts: `kinIn` in `houses.js` has them made alike.
- Small hooks in files of others: `open/worker.js`, `open/real.js`, `open/scene.js`, `land/lie.js`, `land/scene.js`, `land/inGame.js`, `fly/Flight.jsx`, `zoom/earthMaps.js`.

- A test page has to wait for `foundReady([ship])` (`fly/found.js`): without the ship's file it has no hull, stands nowhere, and all is black.
- Test files read `world.something` as a key of the save: name a measured world's parts another way (`src/multiplayer/host/projection.test.js`).
- The ground is levelled in `open/real.js`, which runs in the worker and beside the picture: both must be given the same `ports`. Under the field the land lies 12 metres lower; `stands.js` has the floor.
- Before he sets down in a town (or begins there, from a save), the town's own pieces have to be asked for: `near` in `land/scene.js` does it. Without that the ground was never ready there.

## Looking at it
`node scripts/space-age/land-test/build.mjs <folder>`, then `node scripts/space-age/streets-test/shoot.mjs` (its head says how).

## Every city from above (branch `worlds/earth-skylines`, on top of `worlds/london`; not finished, waits for a yes to its look)
- Which places are cities: `where.js` `citiesBy(lights)`, by the map of the Earth's lights at night. `heights.hasTown(i, j)` says it of a piece of the map, `heights.hasStreets(i, j)` only of London.
- Houses of the map up to about six kilometres round him (the far tier London already had); beyond them and from higher up `carpet.js` draws blocks, streets, roofs and parks on the ground.
- `lands.js`: what towns are built of in each part of the Earth. `lights.js`: street lamps, cars and the red lights on high towers.
- `look.js`: windows from far off are averaged, so they don't flicker. `lying.js`: a harbour's water stands at the sea. `relief.js` `evened`: single wrong points of the height map are taken out (Tokyo, Cairo).
- Looked at in the test page only: New York by day and night, the Golden Gate, Paris, Tokyo and Cairo by day.
- Still to do: no landing in those cities (its words need a yes first), the function that says whether a spot is built up for the main team, London looked at again, tests, the notice, the built game.
- `cables.js`: 16 great hanging bridges whose towers stand on the map get cables, hangers and towers of their own (`HANGING`: where, how high, what colour); `withoutTowers` takes the map's blocks for them out. Others (George Washington, Lions Gate, Tsing Ma) have none, because the map has no towers for them.
- After dark all water of a town mirrors the night sky (`MIRROR` in `ground.js`), not the light the houses are lit by: that had made the far river brown.
- `walk/air.js` (shared): the sky goes down to the edge of the round world, so no black line lies along the horizon.
- Known: the walls of the Seine have a jagged edge from above, and there are white blocks at the feet of the Eiffel Tower. The blocky streaks in the sky over Tokyo are the game's own clouds (`land/clouds.js`).
