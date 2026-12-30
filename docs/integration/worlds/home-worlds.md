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

## Tested
- `open/canyons.test.js`: level ground within 1.5 km of 60 places all round the world, canyons near each of them, layers that never fall back. The ground there is worked out no slower than an ordinary one.
- `open/shell.test.js`: a third of the places and more are level enough to stand on, plates and inner deck; the net meets itself; every rib stands on its hub from wherever one looks.
- The tests of `open/`, `world/`, `land/`, `walk/`, `homes`, `lifeWild` and `noGradients`: none failed.
- Looked at with `land-test/build.mjs` and `stand.mjs` in Chromium without a graphics card: landed, got out, on the floor, at the rim, from the air, towards the sun.

- In the built game (Chromium, no graphics card), in a game of the year 2066 made by `long-game.mjs` with the Hurn met: from the map into the ship, down through the air from 560 km up, landed on a canyon's floor, and got out. (Where the ground rises behind the ship, the view from behind it stands higher and shows little of the ship. `land/scene.js` `chase` does that on every world.)
- In the built game, in a game of 2066 with the Ouranth met and the ship standing on the shell: got out, walked about, climbed in, lifted off to 90 metres; the sky stays black.
- The update notice, the pages of all four, on the desktop and at phone width.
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

## Not tested
A real graphics card; how fast it runs there; the night there. The canyons are too small to be seen in the look from space: they come into sight some five kilometres up.

## Not asked for in so many words
1. The ironthorn shrubs.
2. The lone towers of rock.
3. The ribs of the shell, and the joints that glow.
4. The Kessari's: the giant fans round the city, the houses in scales, the gorge of the road, the tents.
5. The Velune's: the trees along the shore and in groves, the silver grass and flowers, the small islands, the lake as a mirror.
6. `land-test`: `stand.mjs` takes `home`, and `build.mjs` copies the photographs of the ground too.

## Next
1. The Ordin's streets and towers (it needs their city's code), a picture for the owner first. Then the Naiun's lights under the sea; then the thirty young peoples', in the order of `YOUNG_HOMES`.
2. Each world, once it has its yes, adds its lines to the update notice `2027-01-glass-world` (`notes.js`), where the main team keeps the new worlds, as long as that has not reached players.

## Traps
- Keep a build, the pictures and the lightening of a model apart: together they run out of memory, and the browser or the build is killed.
- A ship can fly through a rib: only its foot is solid.
- `shell.js` has its own `most` in the row, as the shell has no air: before the Ouranth are met the world has a little.
- A theme goes by the world, but a home is only drawn as one once its people are met. `least` in a row keeps it away until then: the air of the home's look (`HOME_LOOKS`) is thicker than the air the world was made with. The colours of its bare soil (`ground/soils.js`) don't ask, and are there before.
- `stand.mjs`: the `base` must lie near `off`, or it is night there. **Put it where the ship stands and give `empty: true`, as it is in the game:** the land of a town, with hills of its own, is set into the ground for 2 to 4 km round every landing place (`open/height.js`, `for (const town of towns)`). It is left out for an empty place where the world's look has `canyons`, `shell`, `dunes`, `mere` or `skerries`: a new world with a land of its own must be added there, and to `open/homeLand.test.js`.
- `look.canyons` also leaves out craters and most of the hills (`calmer` in `height.js`).
