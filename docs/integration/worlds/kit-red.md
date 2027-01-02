# The red colony's houses, buildings and roads as parts for any world

2 January 2027. `src/Game/Space/made/kitRed.js`, `kitRedWorks.js`, `roads.js`. The list of all parts: [fate-engine.md](fate-engine.md).

- **Buildings**: `red-small`, `red-round`, `red-tall`, `red-long`, `red-ring`, `red-homes`, and `red-water`, `-power`, `-mine`, `-works`, `-lab`, `-shipyard`, `-port`, `-garrison`, `-park`, `-air`. Doors look to -z. Four finenesses each, seen to 5 or 7 km.
- **Placing**: `finds: [{ shape, at, turn, flat: ROOM[shape][0] }]`; its path ends `ROOM[shape][1]` before its middle.
- **Colours**: `dyes: { earth, brow, sand, crown }`. Give `sand` the colour of the world's own ground, so that the drifts at the walls belong to it.
- **Roads**: `laidWays(say, ways)`. A later way may begin or end on an earlier one. Never steeper than 0.11, unless its two ends lie further apart in height than that allows. A road drawn straight over a canyon becomes a high bank: lead it round.
- `rough` in a `trail` of `land`: how uneven its floor is (new; a road 0.03, footpaths as before).
- `kit` may now be a list. `flat` places close together each keep their own height (before, the later one tilted the earlier).
- **Look at it**: a shot with `"settled": [x, z]` stands a colony there (`scripts/space-age/made-worlds/colony/elsewhere.js`), on any world of `made/worlds/`.
- Tests: `roads.test.js`.
