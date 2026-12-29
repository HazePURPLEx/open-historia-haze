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

## The port, as far as it is
- `src/Game/Space/port/`: `plan.js` (how it is laid out, which way it lies, the ground levelled for it and let down under its pits, what a place gives to build with), `places.js` (the walls, roofs and shapes of each kind of place), `build.js` (field, hall, tower, yard, fuel, lorries), `cradle.js` (the pit, the cradle, the gantry and the towers round a Freighter), `vapour.js`, `stuff.js` (its materials, numbers 244 to 255; pools show the ships and the wall behind them by a sum, nothing is drawn twice), `scene.js` (set on the globe).
- Second look, 29 December, after the first was too much like an airport. Clouds over the real Earth lie in wide fields now (`broad` in `walk/air.js`), and the air near the port is thicker (`near` in `scene.js`).
- One plan everywhere. Dry places: rammed earth, a pale metal roof, drifts of sand. Mild ones: white walls, red tiles, trees. Cold ones: dark boards, a dark roof, snow pushed to the edges. `builtOf` decides by the warmth over the year and how well things grow.
- As many Freighters stand there as `freighters` says, up to three, from the model the maps use, 190 metres long.
- Tried in a desert, on a coast and in the snow with `scripts/space-age/port-test/`.

## Next
- Pictures of the port to the owner; build on only after a yes.
- Then: join it to the game's record (`portOf` in `runtime/space/age/port.js`, `freightersLanding` in `aloft.js`, `siteOf` in `program.js` for the launch site); let him land on it and walk about without going through walls; people; night; how it grows.
- Streets off outside London's centre; one function that says whether a spot is built up; the update notice must promise no more than that.
- A fault: some people far off have a thin line shooting from the head. It is the head's lighter shape (`roughly` in `coarse.js`): the full one is fine.
- The live map service from inside the game (blocked where this was built). `npm test`: 27 failures were there before this branch, none of them is from it.
- Later: a second round on London's look; an obelisk, a saguaro and a Joshua tree from the owner's files, made much lighter.

## Traps
- `written.js` and all it imports run beside the picture: no three.js in them.
- The lamps stand every `LAMPS` metres along a road, and `ground.js` lights its pools by the same number. The ground keeps how far along a road it is only up to 48 metres: `LAMPS` times 4 has to be 48.
- `MADE` numbers 230 to 243 belong to this town, 200 to 229 to the alien cities.
- What moves uses `nearby.js`: beyond 32 metres it shows a shape with fewer triangles (`coarse.js`) that shares its points with the full one.
- The map often draws one house as many parts: `kinIn` in `houses.js` has them made alike.
- Small hooks in files of others: `open/worker.js`, `open/real.js`, `open/scene.js`, `land/lie.js`, `land/scene.js`, `land/inGame.js`, `fly/Flight.jsx`, `zoom/earthMaps.js`.

- Test files read `world.something` as a key of the save: name a measured world's parts another way (`src/multiplayer/host/projection.test.js`).
- The ground is levelled in `open/real.js`, which runs in the worker and beside the picture: both must be given the same `port`. Under the field the land lies 12 metres lower, so whoever walks there needs a floor of the port's own (not made yet).

## Looking at it
`node scripts/space-age/land-test/build.mjs <folder>`, then `node scripts/space-age/streets-test/shoot.mjs` (its head says how).
