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
- On the test page only (`port: { launch: "lands" or "burns" }`, for rockets that land again or not); shown to the owner on 29 December, 16:57, waits for a yes. `launchPlan.js`, `launch.js`, `launchGround.js`; people, lamps, vapour and materials come from the port's files.
- After the yes: `siteOf(world)` where it is `own`, `wayOf(world)` for how his rockets fly, a place of its own beside the port (`heights.port` in `open/real.js` and `haven` in `land/scene.js` hold only one so far), its mark in `fly/marks.js`, a notice of its own.

## Next
- The port in the built game again after the merge of 29 December, 16:40.
- London's centre in the whole game with the live map service (blocked where this was built).
- Lights and a skyline from above for every other city, and one function that says whether a spot is built up.
- A fault: some people far off have a thin line shooting from the head. It is the head's lighter shape (`roughly` in `coarse.js`): the full one is fine.
- `npm test`: 27 failures were there before this branch, none of them is from it. Not run in full since the merge.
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
- The ground is levelled in `open/real.js`, which runs in the worker and beside the picture: both must be given the same `port`. Under the field the land lies 12 metres lower; `stands.js` has the floor.

## Looking at it
`node scripts/space-age/land-test/build.mjs <folder>`, then `node scripts/space-age/streets-test/shoot.mjs` (its head says how).
