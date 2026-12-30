# The peoples' home worlds, on the ground

Branch `worlds/home-worlds`, from `claude/project-thread-smw9wf` `3d3bfc1f7`. Each home world gets a ground, sky, plants and light of its own, true to its sentence in `homes.js` and to its look from space.

## Done
**The Hurn's, `p:r212-3:3`: "Rust red and windy, with fortresses cut into its canyons."** Built, and the owner has said yes to the look: it is the standard for the others.

- One idea: a tableland of flat rust red layers, cut open by canyons; amber dust in the air; nothing out there shines, so the fires of the Hurn's city are the only ones.
- `src/runtime/space/age/hurnHome.js`: which world. Its row in `worldThemes.js` has the key `canyons`.
- `src/Game/Space/open/canyons.js`: the shape (`canyoned`, asked by `open/height.js`) and the colours (`STRATA`, put into the ground's sums by `open/scene.js`). Both read the one list `LAYERS`, so a pale band always lies on its own ledge. Great canyons about 260 m deep, 300 m wide at the floor and a kilometre at the rim, smaller ones running into them, here and there a tower left standing.
- `src/Game/Space/walk/dust.js`: dust driven along the ground, and off the edges of cliffs (`sky.blown`).
- `src/Game/Space/walk/thorn.js`: ironthorn, a low black shrub with dark red leaves, bent by the wind (`thorns`).

**The Ouranth's, `p:r416-7:3`: "A dim star, half wrapped in a shell that nobody finished."** Built, and the owner has said yes to the look.

- One idea: he stands on the shell itself. Dark metal plates as large as villages, the light of the star up through the gaps, and the ribs of what was to come next, broken off.
- `src/runtime/space/age/ouranthHome.js`: which world. Its row in `worldThemes.js` has the key `shell`.
- `src/Game/Space/open/shell.js`: the net of three-cornered plates, 24 by 28 to the ten kilometres the ground's grain takes to begin anew. The heights (`shelled`) and the colours (`SHELL`) work it out with the same whole numbers (`dice` here, `once_` there): change one, change the other. How much was finished follows the look from space (`builtAt`).
- `src/Game/Space/walk/masts.js`: the ribs, on every second row of hubs, in three degrees of detail. They stand by where they are on the globe, not by the net of 8 km that all else strewn goes by.
- `src/Game/Space/open/ownGround.js`: the one place where a ground like no other puts its lines into the ground's sums. The canyons go through it as well.
- `land/lie.js` takes `tall`: how high something stands there that is neither ground nor city, so that no ship sets down in it.

**The Kessari's, Norurine III, `p:r258-3:3`.** Built, and the owner has said yes to the look.

- One idea: one long summer of sand. A huge sun that stands low and never sets, high dunes on the hard floor of a dried up lake, striped table mountains, and round the one city giant fans that keep the sun off it.
- `src/runtime/space/age/kessariHome.js`: which world. Its row in `worldThemes.js` has the key `dunes`; `town` says where the city stands, its road and the camps; `scrub` the sagebrush and rocks; `sky.near` how much wider the sun looks; `sky.stands` how high and which way it stands over the first landing place (`fly/places.js`), as this world does not turn.
- `src/Game/Space/open/dunes.js`: the dunes (`duned`), the land round the city (`landRound`: level, the road swept free and cut through rock as a gorge, sand piled against the wall), the colours of rock and ground (`SANDSTONE`, `DUNES`). `open/height.js` asks it.
- `src/Game/Space/walk/roundCity.js`: the city's outline with the measures of `walk/brass/plan.js`, and the houses outside its wall: pods in weathered scales (`walk/outside.js`: where they stand, and the sand piled against each). Nobody walks into them. `walk/caravanWay.js`: its road, the fans along it, the tents, and `crown()`, the eleven giant fans round the city.
- `src/Game/Space/walk/scrub.js`: sagebrush (cut-out pictures) and two rocks, from the owner's models, CC0, made light with `scripts/space-age/life/wild/`.
- For the main team: the city's middle is at longitude -101.69766, latitude -12.597488, which is 330 m north and 300 m east of the first landing place ("The great plain", -101.7, -12.6). The giant fans stand 128 to 174 m from its middle. Nothing stands on the landing place.

**The Velune's, `p:r356-9:4`: "It is always dusk there, and its people sleep by day in dark lofts and fly to the lamps at night."** Built, and the owner has said yes to the look.

- One idea: an evening that never ends over a still lake, with their town hanging above it and once more in the water.
- `src/runtime/space/age/veluneHome.js`: which world. Its row in `worldThemes.js` has the key `dusk`: `sky.evening` (`walk/evening.js`: the sky and its bands of cloud), `mere` (the lake), `float` (the town), `moss`, `weepers`, `rock` (one colour for all stones), `tips` (the seeds of the grass).
- `src/Game/Space/open/mere.js`: the lake, its islands and the level meadow round it, asked by `open/height.js`. `walk/mirror.js`: everything is drawn a second time from under the water, at half the size, only while the lake is near.
- `src/Game/Space/walk/floatTown.js`: the town, made from the houses of `walk/dusk` in simple shapes (`walk/coarse.js`); its First Lamp is kept in `wild/first-lamp.bin` (`scripts/space-age/velune/far-lamp.mjs`).
- `src/Game/Space/open/mossy.js`: moss and the gravel of the shore. `walk/weepers.js`: the trees, from the owner's model, CC0 (`scripts/space-age/velune/wisteria.py` and `core.py`, then `life/wild/pack.py`). `walk/meadow.js`: silver grass and standing flowers in uneven patches, in place of the ordinary grass.
- The landing place, "The green shore" (92.4, -53), lies 27 m from the water; the town's middle hangs 620 m away.

**The Ordin's, Belux III, `p:r235-8:3`: "One city from pole to pole, with its lights in perfect lines."** Built, and the owner has said yes to the look, on the ground and from space.

- One idea: black stone and dark metal under a high grey cover of cloud, and only thin straight lines of cold light shine.
- `src/runtime/space/age/ordinHome.js`: which world. Its row in `worldThemes.js` has the key `streets`.
- `src/Game/Space/open/streets.js`: one net of blocks, 125 m from one to the next, that begins again every 5 km: a great square, two avenues, a great tower. `lotOf` says what lies where; the pavement and its lines are drawn by `STREETS`. The ground is level all over (`open/height.js`).
- `src/Game/Space/walk/blocks.js`: the towers, from the Ordin's own city (`walk/kept/`), whole near by, then in their largest parts, then as two boxes. 11 km out they sink into the pattern of the ground.
- From space (`world/homesGl.js`, look 11): districts of every size, avenues of which only some are lit, windows as fine as the screen can show, light round the great towers. The old look was sand coloured close by, because the width of a road was given the wrong way round.
- `land/way.js`: a ship goes round what stands there up to 1,500 m instead of 700 m, as the great towers are 1,400 m high.

**The Berrotur's, the first of the young peoples, Aronax IV, `p:r110-1:4`: "Its hills are cut into steps, with water standing on them."** Built, and the owner has said yes to the look.

- One idea: whole hills laid out as fields, one step above the next, and many of them hold a piece of the sky. Woods only on top, the sea below.
- `src/runtime/space/age/youngGrounds.js`: which worlds of the young peoples have a ground of their own. Its row in `worldThemes.js` has the key `steps`.
- `src/Game/Space/open/steps.js`: the heights (`stepped`) and the colours (`STEPS`), both from two numbers: how many steps up a place lies, and how far off the next path is. `kindOf` says what a field is (young shoots, water, ripe grain, grass), with the same whole numbers in both. `landings`: a level field at every landing place, and at the first a bay that opens to the sea.
- `src/Game/Space/walk/shoots.js`: shoots, grain and grass, only within 62 m of him.
- From space: how near the ship's own bars start (`far.air` of its row in `world/youngGl.js`), so that the sea is there close by as well.

**The Hrogarn's, Arudis VI, `p:r166-1:6`: "Its ice is wound into one great shell."** Built, and the owner has said yes to the look.

- One idea: the whole ball is one shell, and where ships come down the ice does the same once more, small enough to be seen whole from the air: a coil two miles across, cliffs of old blue ice on one side of each turn, a round slope of snow on the other, a level floor between.
- `src/Game/Space/open/whorls.js`: the heights (`wound`, `whorl`, the coil `COIL`) and the colours (`WHORLS`), both from how far behind the last crest a place lies. Its row in `worldThemes.js` has the key `whorls`. `COIL.stands`: how far along between two crests he lands.
- The cliffs: pieces of broken ice (`piece_`), beds of snow, clear ice, clefts.
- `sky.ring` in a row (`walk/air.js`, `walk/heavensOn.js`): the ring of light round the Sun that fine ice makes in the air.
- `walk/dust.js`: the plumes off the edges are left out where one looks down on them. The Hurn's world has them too.
- From space: look 2 in `world/youngGl.js`, the shell round the whole ball.

## Tested
- The Hrogarn's, in the built game: the ship on the floor between the cliffs, out, a walk, in again, lifted off. `open/whorls.test.js`: every landing place is level and wide enough, the cliffs stand and the floor can be walked, every turn is wider and higher than the one inside it, nothing tears. From the ship and the way down: on the test page only.
- The Berrotur's, in the built game: the ship on its field, out, a walk, in again, lifted off. `open/steps.test.js`: every one of its 28 landing places is level, dry and wide enough; a path leads up and down from each, nowhere steeper than one can walk. The way down from space: on the test page only.

- The Ordin's, in the built game (state e48a97e14, before the last merge): the ship on the great square, out, a walk, in again, lifted off; its page in the notice at both widths. The way down from space and flying between the towers: on the test page only. Its globe had dark seams where two faces of the cube meet (`fwidth` jumps there): mended, looked at on the test page.
- `open/canyons.test.js`: level ground within 1.5 km of 60 places all round the world, canyons near each of them, layers that never fall back. The ground there is worked out no slower than an ordinary one.
- `open/shell.test.js`: a third of the places and more are level enough to stand on, plates and inner deck; the net meets itself; every rib stands on its hub from wherever one looks.
- The tests of `open/`, `world/`, `land/`, `walk/`, `homes`, `lifeWild` and `noGradients`: none failed.
- Looked at with `land-test/build.mjs` and `stand.mjs` in Chromium without a graphics card: landed, got out, on the floor, at the rim, from the air, towards the sun.

- In the built game (Chromium, no graphics card), in a game of the year 2066 made by `long-game.mjs` with the Hurn met: from the map into the ship, down through the air from 560 km up, landed on a canyon's floor, and got out. (Where the ground rises behind the ship, the view from behind it stands higher and shows little of the ship. `land/scene.js` `chase` does that on every world.)
- In the built game, in a game of 2066 with the Ouranth met and the ship standing on the shell: got out, walked about, climbed in, lifted off to 90 metres; the sky stays black.
- The update notice, the pages of all four, on the desktop and at phone width.
- `open/streets.test.js`: the first landing place is free, the world is level and dry, every block has streets round it, nobody ends up inside a tower.
- `open/mere.test.js`: the lake, its islands and its shore. `open/homeLand.test.js`: all four keep their own land round the landing place.
- In the built game, in a game of 2066 with the Velune met and the ship standing on the green shore: got out, walked by the lake, climbed in, lifted off to above the trees.

## What it costs, and how it was made lighter (30 December)
Windows' own shader compiler (D3DCompile) is what freezes a landing on a PC: it writes every call and every loop out. Timed one by one with the real `d3dcompiler_47.dll` under Wine (GLSL to SPIR-V with `glslangValidator`, to HLSL with `spirv-cross`), with nothing else running:

| | before | now |
| --- | --- | --- |
| Houses' stuff and bark, on every planet, though nothing was drawn with them | 6.5 s and 6.5 s | not made |
| Clouds | 2.6 s | 1.0 s |
| The Hurn's world from space | 12.4 s | 2.8 s |
| Its map | 2.3 s | about 1 s |
| The Velune's town | 8.7 s | 1.7 s |

Triangles on foot (480x270, software drawing, everything loaded): Velune 2.18 to 1.51 million, Hurn 0.89 to 0.64 million; an ordinary red planet stays at about half a million. Memory is unchanged, and everything is let go on leaving.

- **No empty meshes.** Three compiles the programs of what is hidden or empty too. A set with nothing in it isn't added (`walk/scene.js`, `walk/green.js`).
- **`plain: true`** in a stuff's `extra` (`walk/stuff.js`) leaves out windows, rooms, panes and adverts (kinds 3, 4, 11, 16, 17). Other places drawn with `createStuff` that have none of them can take it too.
- **`+still`** in a loop's end (`still` is always 0) keeps Windows' compiler from writing the loop out. Noise that is asked for many times goes into one such loop, so that it is written once.
- **Trap:** what a loop works out can't be left out by the compiler if part of it isn't used. The map of the Hurn's world uses no shade, so `fly/oddWorld.js` ends its loop after the first height; without that the map takes 8 seconds longer without a graphics card.
- Stones more than about eighteen times their size away have fewer corners (`walk/outdoors.js`), and ironthorn between 15 and 34 m has half the leaves, each larger (`walk/thorn.js`). Pictures before and after differ in at most 0.12 percent of their points.

## A round of all seven worlds (30 December), and what was mended
Each world was looked at from two to four landing places by day and at one by night, and a landing was tried at all 95 landing places.

1. **The same stones, bushes and trees at every landing place.** `land/scene.js` gave seed 0 wherever `site.home` is true, and the seed only moved the clouds of noise, not each square's own dice. Now an empty landing place has a seed from its `lng` and `lat`, and `walk/strewn.js` counts its squares from somewhere else for each seed. Round a town of his all lies as it did.
2. **The Berrotur's: 14 of 28 landing places lay under the sea**, each on a small round disc. They are moved to the nearest land in `homeLandings.js` (with `scripts/space-age/home-landings/make.mjs move`, which now looks under the fields that are raised there). The first keeps its bay. Whoever stood at one of them before stands at the new place (`whereNow`).
3. **Mounds of blown sand on a meadow**: none where `green` is over 0.35 (`walk/outdoors.js`).
   With a pattern of its own a landing place could lie on the bare moss between two patches of the meadow. `walk/meadow.js movedBy` looks for a pattern that is thick round the place, and low grass and a few flowers stand between the patches within 52 m. There was also too little room for the grass (`ROOM`): where it was thickest, the squares he walked to last could stay bare.
4. **Bright points in an upright row under the evening sky**: straight opposite the sun `a` in `walk/evening.js` came out a hair under 0, and its root was no number. It is held at 0 now. The white picture with the sun under the rim was the same fault.
5. **The Ouranth's saw-toothed edges.** The ground's points are moved onto the edges of girders and pits (`shell.js ontoEdge`, `tiles.js`), flanks are straight between their edges, and each face is lit by itself (`FLAT_FACES`). Traps: points on the border of a piece may only slide along it, or gaps show; the coarser piece's height is asked of the ground at the finer point's own place, and not taken as the mean of its neighbours; both the sums here and in SHELL must say the same. Girders and pits keep their shape twice as far off.
6. Left as they are: the thin bright line on the Hurn's ground is a ledge of pale rock; at `the-south-ice` and `the-high-cliffs` (Ouranth) and `the-sleeping-hills` (Ordin) there is no level ground just at the mark, but 100 to 250 m beside it.

**Known, not mended:** some 40 km from where one landed, and every 10 km after that, the ground is counted from another point, and all stones and bushes near him change places at once. The far mountains at one of the Velune's landing places are bare and tan.

## The Naiun's: islands in one sea, and the city beside them (30 December)
- **Ground:** `open/isle.js`: at every landing place an island of dark rock (`worldLook.js isleOf` puts one at each place of `landsOn`, each turned its own way), beside it a level floor 86 m down for the town, and no other land anywhere, whatever the world's map says. `open/tide.js` is its look: paving, tide pools with small lights, cliffs of columns.
- **Columns:** `walk/columns.js`, one shape put down many times, round the first island's plan and the same at each. They stop whoever walks (0.45 m and more) and a ship can't set down on them (`far.stands`, `far.clear` in `land/scene.js`).
- **City:** `walk/drownedTown.js`, a picture of its own that is taken before the sea's skin is drawn; the town he can walk in stays the one of `Game/Space/cities/`.
- **Heights are counted from the sea** (`height.js`, `level`). Asked of the map, the place everything is counted from came out up to 2.9 km over the island after a change of the maps, and the ship was put that much too high.
- **Windows' compiler:** the ground took 3.4 s, now 1.3: one loop for "here and a step to either side", `+still_` in the loops, and four of the five photographs of sand and gravel left out, of which nothing was seen. All 49 programs together about 20 s, less than the Ordin's or the Velune's, and made ready beside the game.
- **Lighter:** the city is made in some forty small steps (`function*`), the longest 0.2 s in Node; it was one of 1.9 s. Its shapes are coarser than the ones he walks among (`cityInSteps(cell)`, `coarse`), the columns have no foot: 1.69 million triangles for each picture on foot instead of 2.24, a quarter more than the Ordin's (1.34).
- **Trap:** what stands deep under water still shows through the sea, as the sea goes by how deep the *ground* is. Columns that don't come out of it are left out, and those that do go dark below it.

## Not tested
A real graphics card (the Naiun's sunken city draws a second, half-size picture each time); how fast it runs there; the night there. The canyons are too small to be seen in the look from space: they come into sight some five kilometres up.

## Not asked for in so many words
1. The ironthorn shrubs.
2. The lone towers of rock.
3. The ribs of the shell, and the joints that glow.
4. The Kessari's: the giant fans round the city, the houses in scales, the gorge of the road, the tents.
5. The Velune's: the trees along the shore and in groves, the silver grass and flowers, the small islands, the lake as a mirror.
6. The Naiun's: the cliffs beside the columns are drawn as columns as well.
7. `land-test`: `stand.mjs` takes `home`, and `build.mjs` copies the photographs of the ground too.

## Next
1. What each home world costs beside an ordinary planet, and lighter where it is heavy. The other young peoples' worlds are not begun: they are to use what is made for ordinary planets.

## Traps
- Keep a build, the pictures and the lightening of a model apart: together they run out of memory, and the browser or the build is killed.
- A ship can fly through a rib: only its foot is solid.
- `shell.js` has its own `most` in the row, as the shell has no air: before the Ouranth are met the world has a little.
- A theme goes by the world, but a home is only drawn as one once its people are met. `least` in a row keeps it away until then: the air of the home's look (`HOME_LOOKS`) is thicker than the air the world was made with. The colours of its bare soil (`ground/soils.js`) don't ask, and are there before.
- `stand.mjs`: the `base` must lie near `off`, or it is night there. **Put it where the ship stands and give `empty: true`, as it is in the game:** the land of a town, with hills of its own, is set into the ground for 2 to 4 km round every landing place (`open/height.js`, `for (const town of towns)`). It is left out for an empty place where the world's look has `canyons`, `shell`, `dunes`, `mere` or `skerries`: a new world with a land of its own must be added there, and to `open/homeLand.test.js`.
- `look.canyons` also leaves out craters and most of the hills (`calmer` in `height.js`).
- `open/steps.js`: a step's number is counted from the one he is on (`vFrom_`), or the steepness worked out from it is too coarse close by. How wide a wall is must come out the same in the heights and in the colours: whatever changes a hill belongs into `tallAt`, which both slopes are taken from.
- A picture painted on a canvas has black where nothing is painted, and at a distance that black mixes in (`walk/shoots.js` fills it with the plant's own colour).
- Small shapes on coarse ground come out as a woven pattern (the ribs of `open/whorls.js` did, seen from the ship). `seen(wide, fine)` leaves a shape out where the ground is asked for too coarsely to show it: every new small shape needs it.
- In a saved game made for trying, a young people is met by its id, `young-2`, not by its name. Else the world is drawn as an ordinary one.

## The worlds seen from their stations (2026-12-30)

- `stations/StationWalk.jsx` did not tell `placeToFly` whose home the world is, so every people's station hung over a plain planet of the same key. Whoever asks `placeToFly` for a world must give `home` (`homeWorldOf(...).look`), as `Flight.jsx` and `Aboard.jsx` do.
- `stations/beyond.js` draws the six sides twice as fine as it keeps them (the rim was a row of teeth), one side at a time. By day it takes a moment at which the clouds of the map are open over the station (`clearAt`); at dusk and by night all stays as it was.
- `world/homesGl.js` 15, the Liss: what is close by comes in between 900 and 2600 points to the half width of the ball (`near_by_`), so the ball on the map and the ground (`groundOf`, 326 points) are what they were. All its new noise stands in one loop: spread over three it took Windows' compiler 12.5 s, now 3.8 (2.7 before). Skipping noise with more conditions made that 7 s and nothing quicker.
- A picture over the Liss's world costs about a fifth more within 1000 km of it, a twentieth more from 3000 km (measured without a graphics card).
- The home of the green Liss was drawn so cold that half of it was under snow; it is warmer (`world/exotic.js`). Its first landing place lies at 76 degrees north and is still a field of snow.
- No rivers are drawn on the Liss's islands: there are none on the ground.
- Pictures: `scripts/space-age/station-test/shoot.mjs`, with `home` in a shot.
