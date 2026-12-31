# The Liss' planet: twelve places, spread over all of it

Branch `claude/project-thread-0bim5m`, from `claude/project-thread-qezx2r`. No pull request: all worlds change in one update.

## What there is

- `src/Game/Space/made/planet/liss.js`: THE LIST. Each place, where it lies (degrees east and north), how far its own waters reach round it. Everything else reads this.
- `src/Game/Space/made/planet/space.js`: how each looks from space. It writes a piece of the drawing of their ball (`world/homesGl.js`, 15), so the map, the flight and the ground one lands on (`fly/oddWorld.js` `groundOf`) all have it at the same spot.
- `src/Game/Space/made/planet/list.js`: what there is to choose from, how far it is, and `fetchPlace(key)`: only the place he goes to is loaded.
- `scripts/space-age/liss-planet/globe.mjs <folder> <shots.json>`: pictures of the ball from any side (`marks: true` writes the names on it).

| Place | Where | From the capital | State |
|---|---|---|---|
| The city of the Liss | 111 W, 36 N, under their station | | built (`doings/liss/city.js`) |
| Seyara | 88 W, 19 N | 2,950 km | not built |
| The Twin Veils | 52 W, 3 S | 7,450 km | not built |
| Oravel | 165 E, 19 N, straight under the ring of docks | 8,250 km | not built |
| Vaelor's Heart | 52 W, 37 S | 10,100 km | not built |
| Velisse | 38 E, 46 N | 10,350 km | not built |
| Auralis | 2 E, 15 N, alone in deep water | 10,950 km | not built |
| The Rose Spiral | 172 E, 33 S | 11,050 km | not built |
| Neritha | 112 E, 30 N | 11,400 km | not built |
| The Ivory Teeth | 122 E, 20 S | 14,550 km | not built |
| The Singing Hollow | 44 E, 12 S | 16,350 km | not built |
| The Drowned Council | 72 E, 40 S, the far side | 19,450 km | not built |

## How a place is built (so that several can be built side by side)

One place, three files of its own; nobody else touches them:

1. `made/worlds/liss-<key>.js`: the description of its land, sea, sky, plants (as every made world; `made.test.js` checks it by itself).
2. `made/kitLiss<Name>.js`, only if it needs shapes nobody has yet; whatever two places need goes into `made/kitIsles.js`.
3. `made/doings/liss/<key>.js`: what `doings/CityWalk.jsx` takes (`say`, `box`, `doings`, `houses`, …), as `doings/liss/city.js` does for the capital.

Land that lies at one certain spot: `made/landIsles.js` (`isle` with beach, bays and cliffs, `plate` to build on, `bank`, broken `rings`), beside the shapes thrown by chance in `land.js` and `landWild.js`.

Then one line in `LOADS` of `planet/list.js`. A place without that line can't be chosen, and nobody is told that it is finished.

What stands on the ground must fit what is drawn from space: the same kind of land round it, the same colour of sea.

## What this changes

- Tells the AI: none.
- Blocks or limits: none. (A place that isn't built can't be chosen.)
