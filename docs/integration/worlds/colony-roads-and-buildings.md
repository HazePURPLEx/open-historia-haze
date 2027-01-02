# New colonies: roads, and the looks of eleven buildings

**2 January 2027 · Claude, "Add colony roads and buildings" · `claude/project-thread-gttijh`.** Built on `claude/project-thread-f1265l` at `32641f4d6`. Rows 3.1 and 3.2 of `SATURDAY.md`.

## For the owner

In the trial of the new colonies you can now draw roads and paths from above, point by point, and take them away again. Every building gets its own path of slabs from its door to the nearest road. All eleven buildings besides the glasshouse have a real shape instead of an outline, and you can tell each from the others at a glance. None of it is in the game yet: it goes out with the other new worlds.

## What changed

All of it lies in `scripts/space-age/made-worlds/colony/`, a page of its own that the game doesn't load.

- **Roads** (`plan/ways.js`, `trial/ways.js`, `trial/places.js`, `trial/try.js`): Road and Path are in the list of what one can build. Press for each next point; it ends with a double click, with E, or where it meets another road. R takes the last point back; pressing a road that is there and then R takes it away. Nothing can be built on a road, and a road can't run through what stands there; one is told why.
- **Paths from the doors** are worked out anew each time something changes, round what stands in the way. Nothing of them has to be saved.
- **What a save needs later:** one field for each colony, `ways: [{ kind, points: [[x, z], …] }]`, metres from the middle of the town, to ten centimetres.
- **Eleven buildings** (`kinds.py`): homes, water, power, mine, works, laboratory, shipyard, landing place, garrison, park, air. Walls of the town's own earth that lean in, worn steel, little paint, warm lamps. They begin with today's designs: the works keep their roof of teeth and two chimneys, the mine its tower with the wheels, the shipyard its hull under the crane, the air its tall towers. Windows are lit from behind; no rooms are painted into them.
- **Their light** is worked out for eight ways each can look, as the glasshouse's is. `trial/turned.js` turns a building and mixes its light (taken out of `glasshouse.js`, which uses it too); `trial/houses.js` fetches a kind when it is first picked, and stands as many as one builds.
- **Their size on the ground** (`trial/outlines.js`) is what the new shapes measure.

## Making it

`SCENE=<kind> WAY=<degrees> python3 bake.py lay <folder>/<degrees>` for 0 to 315 in steps of 45 (10 to 40 seconds each), then `node turns.mjs <folder> <out>/<kind> <kind>`, then `trial/tryBuild.mjs` with `<out>` as its last folder. `python3 kinds.py` says how large each is, `bake.py look` draws one quickly. The large files stay out of the repository: 1 to 3.5 MB a kind.

## Tests

- `node --test plan/*.check.js`: 17 pass, 0 fail. `npx eslint trial turns.mjs`: no complaints.
- All eleven load and turn in the page in 20 to 270 ms (drawn by the processor, no graphics card), and were looked at from the shaded and the sunlit side, from above, and from among them.
- Played in Chromium: glasshouse, works and laboratory built, the water station placed, a mine refused for want of money, a walker stopped at a wall, everything taken back to 400,000 credits and 1 March 2094. Roads and paths drawn, refused through a building, taken away.
- Not tested: a real graphics card, a phone, the Low and Medium settings with these buildings, each of the eleven half built, several of one kind, walking on the port's slabs. `trial/walk.mjs` was not run again.
- The full suite (`npm test`) was not run: nothing the game loads has changed.
- Known: seen from above, a faint straight edge lies in the sand west of the town. It was there before; the town's own light ends there.

## Players see

Nothing yet: the game doesn't load it. So there is no update notice.

## Not asked for, or chosen by us

- Roads and paths cost nothing (our suggestion; the owner hasn't decided).
- A lamp about every 15 m along a road, stones along its edges, and wheel tracks on the town's own roads too.
- Picking Road on foot takes one up by itself.
- The garrison has two gun turrets and two searchlights, and a flag of our own (rust red with a pale wedge). They are only looks.
- One can't go into the eleven; their doors stay shut.

## Open

- The owner has seen pictures, no more. He picks what changes in the looks.
- Speed on a real graphics card, and a phone: not checked.
- The shade a building throws on another building, and on the town, isn't drawn; only the one on the sand.
- A tall building's shade ends after about 30 m and fades out there, though the sun stands low.
- A second glasshouse still stands in lines.
- Homes as they become in a city.

## Traps found

- The shade on the sand is a sheet over it. Pulled too far towards the eye it drew through low floors (the landing place, the shipyard): `polygonOffsetFactor` stays at -1, and floors lie at least 10 cm up.
- `hatch` in `hard.py` leaves a three-cornered gap at the foot of its door. In the town a wall stands behind it; here `way_in` closes it.
- Points with the same place in two files must come in the same order whichever way a building looks: nothing in `kinds.py` may ask `WAY`.
