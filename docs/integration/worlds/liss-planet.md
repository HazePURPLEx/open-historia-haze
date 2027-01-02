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
| Seyara | 88 W, 19 N | 2,950 km | built (`doings/liss/seyara.js`) |
| The Twin Veils | 52 W, 3 S | 7,450 km | built (`doings/liss/twin-veils.js`) |
| Oravel | 165 E, 19 N, straight under the ring of docks | 8,250 km | built (`doings/liss/oravel.js`) |
| Emberheart | 52 W, 37 S | 10,100 km | built (`doings/liss/vaelors-heart.js`) |
| Velisse | 38 E, 46 N | 10,350 km | built (`doings/liss/velisse.js`) |
| Auralis | 2 E, 15 N, alone in deep water | 10,950 km | built (`doings/liss/auralis.js`) |
| The Rose Spiral | 172 E, 33 S | 11,050 km | built (`doings/liss/rose-spiral.js`) |
| Neritha | 112 E, 30 N | 11,400 km | built (`doings/liss/neritha.js`) |
| The Ivory Teeth | 122 E, 20 S | 14,550 km | built (`doings/liss/ivory-teeth.js`) |
| The Singing Hollow | 44 E, 12 S | 16,350 km | built (`doings/liss/singing-hollow.js`) |
| The Sunken Crown | 72 E, 40 S, the far side | 19,450 km | built (`doings/liss/drowned-council.js`) |

## How a place is built (so that several can be built side by side)

One place, three files of its own; nobody else touches them:

1. `made/worlds/liss-<key>.js`: the description of its land, sea, sky, plants (as every made world; `made.test.js` checks it by itself).
2. `made/kitLiss<Name>.js`, only if it needs shapes nobody has yet; whatever two places need goes into `made/kitIsles.js`.
3. `made/doings/liss/<key>.js`: what `doings/CityWalk.jsx` takes (`say`, `box`, `doings`, `houses`, …), as `doings/liss/city.js` does for the capital.

Land that lies at one certain spot: `made/landIsles.js` (`isle` with beach, bays and cliffs, `plate` to build on, `bank`, broken `rings`), beside the shapes thrown by chance in `land.js` and `landWild.js`.

Then one line in `LOADS` of `planet/list.js`. A place without that line can't be chosen, and nobody is told that it is finished.

What stands on the ground must fit what is drawn from space: the same kind of land round it, the same colour of sea.

## Ways, houses, checks

- `made/isleWays.js` lays a paved way or stairs over the land and gives its `bed` (`landIsles.js` `way`), which goes into the description's `land`: without it the hill covers the stones. Lay stairs with `long: 0.8, rise: 0.27`; leave 10 metres or more between two bends at different heights.
- Order in `land` counts: what must stay level (a square, a harbour) comes after the hills round it.
- The guide line to a chosen place keeps off slopes over 45 degrees and out of deep water (`doings/way.js` `createTrails`): it goes as the walker does, also up stairs that wind over themselves.
- `scripts/space-age/liss-planet/walk.mjs <key>`: how much of a place can be reached, and what is drawn where one can walk. `build.mjs <folder>`, then `play.mjs <folder> <pictures> <key> [hour]`: the page played by script, every sight on foot and up again.
- A long winding way: push `...bedParts(way.bed)` instead of `way.bed`, else every point of the island is measured against all of it (Seyara: 9.5 to 2.7 microseconds for one height). A crescent of land round a lagoon: `sickle` in `landIsles.js`.
- Terraces: the land is a plain slope (`slope` in `landIsles.js`), and the walls and fields are shapes 6.2 metres long that stand on it side by side (`kitLissVelisse.js` `field`); the ground's own squares are 2 metres wide and can't draw a wall. A sight has to lie 0.6 metres clear of anything solid, else the guide line says that there is no way.
- Not tested: a real graphics card and its speed, Windows' shader compiler, a phone.

## Building a town from these shapes (`kit: "isles"`, made/kitIsles.js)

`made/worlds/liss-auralis.js` is the example to copy. All sizes in metres; what has a front looks to -z at turn 0; turns of `finds` are in degrees, clockwise.

| Shape | What | To know |
|---|---|---|
| `cottage0` to `cottage3` | white houses under shell roofs | `flat: 6.4` makes level ground; the door is about 5 in front of the middle, a way ends 6.2 in front of it; shut inside |
| `quay0`, `quay1` | 5 of quay wall along x, the water on its +z side | y = how high one walks; a tread of [2.62, 1.06] behind the edge |
| `jetty0`, `jetty1`, `jettyend` | 8 of jetty along z; a round end, r 7, to land on | legs go down 6; treads: half 1.6 wide, r 6.7 |
| `flags0` to `flags2` | paving and steps, laid by `isleWays.js` | never by hand |
| `place` | round paved square, r 9 | tread r 9 (times `size`) |
| `twinlamp`, `buoy` | lamps | each needs its row in `lights.all` as well, else it lights nothing |
| `sailer0`, `sailer1`, `yacht` | boats, y: 0 | at least 3 of water |
| `agave0`, `agave1`, `bench`, `crates`, `barrel`, `nets`, `basket0` to `basket2` | what stands about | |
| `beacon`, `clockwork` | the great light and what stands in it | only Auralis |

Say what stands on the ground in `ISLE_FEET` for a new shape: the map draws it from there. Two rows of houses need terraces (`plate`, r 7 to 8.5) at heights a lane can reach.

For later in Auralis: sails of thin cloth with seams; darker wood, shade, nets, washing, a stall by day; fuller water plants; the hall is bare round its globe.

## What makes a place the Liss' own (made/kitLissLight.js)

- `lightShapes()`: their trees (`veiltree`, `stairtree`, `dishtree`, two kinds each), `agave` as a plant of the sea floor, a lamp that floats under the old name `twinlamp` (nothing solid), `ray` and `rayfoot`, `telering`.
- `lit(kit)`: thin lines of light in paths, landings, squares and boats, and landing stages of bone and pearl in place of the wooden ones, under the same names. In kit.js `seyara` and `velisse` show how a kit takes both.
- A teleporter: a row in the doings with `kind: "beam"`, and a `telering` where it stands.
- Stairs: keep each step under 0.27 metres (run times slope), or the guide line avoids them: Velisse's way to the top went round over the terraces and got caught.
- Where a floor ends, the ground beside it must lie less than 0.3 metres lower, or more than 0.5: in between one gets down and not up again. Two terraces that open towards the hill get a path between them (`between`).

## A cave

Land has one height at every spot, so a cave is a pit in the hill (`landHollow.js`) with a vault of rock over it and the hill's own top laid on that (`kitHollow.js`); both read the same measures. `lights: { byDay: true }` keeps lamps lit by day, `sky.glow` says how strong at that hour, `sea.calm: [x, z, r]` is water without surf. One can't leave the cave on foot: great stones close the ledge, because over the cave there is nothing to stand on. For later: the boat plain inside, the corals' lower edges, a sound for the place. The corals, threads, specks and hanging crystals are in `kitHollowLife.js`; the shaft over the inner pool (`SHAFT`) needs 7 metres round it without trees.

## What is solid, and what carries the walker

- **What one sees is solid, by itself**: in a world without a city, streets or towns `made/drawn.js` works out from a shape's own triangles where something hard stands between a walker's shins and head, and `made/stops.js` keeps the walker out of it. Whatever lies lower carries the walker, like a step. Leaves, light, water and sheens are soft. The blocks said by hand in a kit count for shots only there, and for shapes in which nothing hard is drawn.
- Nobody steps down more than 3 metres at once, nor through a gap into something hollow (`falls`). A stair needs its tread from before the lowest step that is drawn, else its first steps are a wall (Oravel).
- **After every change to an island**: `node scripts/space-age/liss-planet/ways.mjs <key>` (walks the lit way to every named place), `node --test src/Game/Space/made/drawn.test.js` (walks into every kind of thing from eight sides, checks the arrival spots of fast travel, 3 minutes), and for a new shape of land `solid.mjs <key> --traps` (every place one can stand, and pits one can't leave; `--coarse` for a large island: Emberheart takes 15 minutes even so).
- The rim of Emberheart's mouth is closed all round by unseen posts (`RIM`), but for the lookout, which has its own rocks.

## What the Liss have grown

`made/lissGrown.js`: which of the grown things (`street/laid.js`) stands wherever an island's world still says a boat with sails, a table, a stall, a lamp, a bench, a crate or a net. A world hands its `finds` through `grown(...)` and says `laid: PIECES`. `openboat` is their boat without its dotted glass; `boat/looks.js` `createStillGlass` lays clear glass over it.

## The people of the towns

- `made/doings/liss/folk.js`: who lives in each of the five towns (38 to 52) and what they do there: beside which things they work (`work`), where three stand and talk (`rings`), what a day of theirs is (`ofTown`). The wild islands have none: nobody lives there.
- `made/crowd/ofIsland.js` finds their ways by itself: between the sights and to every rack, bench and door, with the same search that leads the player. That takes 1 to 20 seconds, so it is worked out beforehand and kept in `made/doings/liss/folk/<town>.js`.
- **After every change to a town** (land, `finds`, `treads`, `grows`, sights): `node scripts/space-age/liss-planet/folk.mjs <town>` and commit what it writes. If one forgets it the town still works, but opens some seconds later.
- They are the capital's crowd (`crowd/peoples/liss.js`, its file `crowd-liss.bin`, 28 MB, loaded once). On the page they are the light doubles only; in the game give `residents` to `townCrowd`, then whoever is close is one of the game's whole people.
- Known: about one walker in ten stands still for some seconds at a narrow bend.

## Houses that stand open

One in Seyara (a fisher's, by the court) and one in Velisse (round, on the meadow by the shore). One can walk in and look round; nothing is sold in them.

- **Inside**: `scripts/space-age/made-worlds/inside/cottages.py`, shaped and lit beforehand like the homes of the capital ([liss-homes.md](liss-homes.md) has the tools and traps). Only the room, not the outside. New light after a change (about ten minutes): `python3 bake.py liss seyara <folder> --samples 32` in that folder, then copy `seyara.bin`, `seyara-light.webp` and `seyara-round.webp` to `public/space-age/made/inside/liss/`.
- **Outside**: `kitLissCottages.js`, ordinary shapes of the kit. Up to 50 metres off they have real doors and windows, after that they are shut and lit like their neighbours; the room is drawn to 58 metres (`near` in `cottages.py`). The measures of the openings, and in Seyara of the shell, stand in both files: change both.
- **In a world**: `insides: { folder, bright, units: [], homes: [[name, x, z, turn, how high its floor lies]] }`, a shape `home-<name>` at the same spot, a level place in the land, a floor in `treads` at the same height, a sight just behind the door. What stands in the room is solid through the rows beside the shape.

## Boats

`boat/Sea.jsx` stands where `CityWalk.jsx` was ([liss-boats.md](liss-boats.md)). `without`: places one can't sail to; the planet's page leaves out the capital, which has a page of its own.

## NEXT

1. What one can do, earn and decide in each place: only proposals so far, the owner says what is built.
2. Rows for `made/join/cities.js`, so that the game itself has the places. Then the update notice.
3. **What could still come from Earth, or is coarse at arm's length**, island by island (left for after the release into the game):
   - Seyara: jetty, boarded walks and boathouses of planks; woven fences in the shallows; the inside of the fishers' hall with its counters; golden sails hung out on the ridge; house fronts of plain plaster with gold round the windows.
   - Velisse: the drying racks are gone, but walls, terraces and vines are those of a hill town; draws the most of all (10 million triangles at the market, 14 % more than before the swap).
   - Oravel: racks and cases of goods, plain quays.
   - Neritha: wheels like windmills, rakes and carts for the salt, a jetty of long slabs with round knobs that show their corners.
   - Auralis: conifers, buoys with four legs, plain cottages.
   - The Ivory Teeth: wooden posts and rope on the stair, its stone stretched and blurred, steps with nothing under them at the side.
   - The Twin Veils: the camp's roof of striped cloth, chests and hearth.
   - Emberheart: pale patches on the black sand, box-like columns.
   - The Sunken Crown: columns and arches like those of Rome. The Rose Spiral and the Singing Hollow are the least like Earth.
   - Everywhere: rock blurred at arm's length, the water's white edge broad and zigzag, sharp white corners of sand, smears where sand becomes rock, fern leaves cut in steps.
4. A sound for the boat in the Singing Hollow. From space: the flower towns varied, finer and fewer.

## What this changes

- Tells the AI: none.
- Blocks or limits: on the islands the walker is stopped by whatever is drawn hard, can't step over an edge more than 3 metres deep, and can't get into Emberheart's crater. (A place that isn't built can't be chosen.)
