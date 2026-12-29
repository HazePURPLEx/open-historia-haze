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

## Next
- The live map service, from inside the game: not reachable where this was built.
- A second round on the look: bare squares, houses beyond 5 km, more people and trees, more kinds of wall and roof.
- Plants of dry places (a saguaro, a Joshua tree) and an obelisk where one really stands: models are with the owner's files and must be made much lighter first.

## Traps
- `written.js` and all it imports run beside the picture: no three.js in them.
- The lamps stand every `LAMPS` metres along a road, and `ground.js` lights its pools by the same number. The ground keeps how far along a road it is only up to 48 metres: `LAMPS` times 4 has to be 48.
- `MADE` numbers 230 to 242 belong to this town, 200 to 229 to the alien cities.
- What moves uses `nearby.js`: beyond 32 metres it shows a shape with fewer triangles (`coarse.js`) that shares its points with the full one.
- The map often draws one house as many parts: `kinIn` in `houses.js` has them made alike.
- Small hooks in files of others: `open/worker.js`, `open/real.js`, `open/scene.js`, `land/lie.js`, `land/scene.js`, `land/inGame.js`, `fly/Flight.jsx`, `zoom/earthMaps.js`.

## Looking at it
`node scripts/space-age/land-test/build.mjs <folder>`, then `node scripts/space-age/streets-test/shoot.mjs` (its head says how).
