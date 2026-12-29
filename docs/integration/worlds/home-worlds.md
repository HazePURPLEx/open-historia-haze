# The peoples' home worlds, on the ground

Branch `worlds/home-worlds`, from `claude/project-thread-smw9wf` `3d3bfc1f7`. Each home world gets a ground, sky, plants and light of its own, true to its sentence in `homes.js` and to its look from space.

## Done
**The Hurn's, `p:r212-3:3`: "Rust red and windy, with fortresses cut into its canyons."** Built, and the owner has said yes to the look: it is the standard for the others.

- One idea: a tableland of flat rust red layers, cut open by canyons; amber dust in the air; nothing out there shines, so the fires of the Hurn's city are the only ones.
- `src/runtime/space/age/hurnHome.js`: which world. Its row in `worldThemes.js` has the key `canyons`.
- `src/Game/Space/open/canyons.js`: the shape (`canyoned`, asked by `open/height.js`) and the colours (`STRATA`, put into the ground's sums by `open/scene.js`). Both read the one list `LAYERS`, so a pale band always lies on its own ledge. Great canyons about 260 m deep, 300 m wide at the floor and a kilometre at the rim, smaller ones running into them, here and there a tower left standing.
- `src/Game/Space/walk/dust.js`: dust driven along the ground, and off the edges of cliffs (`sky.blown`).
- `src/Game/Space/walk/thorn.js`: ironthorn, a low black shrub with dark red leaves, bent by the wind (`thorns`).

## Tested
- `open/canyons.test.js`: level ground within 1.5 km of 60 places all round the world, canyons near each of them, layers that never fall back. The ground there is worked out no slower than an ordinary one.
- The tests of `open/`, `world/`, `land/`, `walk/`, `homes`, `lifeWild` and `noGradients`: none failed.
- Looked at with `land-test/build.mjs` and `stand.mjs` in Chromium without a graphics card: landed, got out, on the floor, at the rim, from the air, towards the sun.

- In the built game (Chromium, no graphics card), in a game of the year 2066 made by `long-game.mjs` with the Hurn met: from the map into the ship, down through the air from 560 km up, landed on a canyon's floor, and got out. (Where the ground rises behind the ship, the view from behind it stands higher and shows little of the ship. `land/scene.js` `chase` does that on every world.)
- The update notice, on the desktop and at phone width.

## Not tested
A real graphics card; how fast it runs there; the night there. The canyons are too small to be seen in the look from space: they come into sight some five kilometres up.

## Not asked for in so many words
1. The ironthorn shrubs.
2. The lone towers of rock.
3. `land-test`: `stand.mjs` takes `home`, and `build.mjs` copies the photographs of the ground too.

## Next
1. The Ouranth's, the Kessari's, the Velune's, then the thirty young peoples', in the order of `YOUNG_HOMES`.
2. Each world, once it has its yes, adds its lines to the update notice `2027-01-home-worlds` (`notes.js`), as long as that has not reached players.

## Traps
- A theme goes by the world, but a home is only drawn as one once its people are met. `least` in a row keeps it away until then: the air of the home's look (`HOME_LOOKS`) is thicker than the air the world was made with. The colours of its bare soil (`ground/soils.js`) don't ask, and are there before.
- `stand.mjs`: the `base` must lie near `off`, or it is night there.
- `look.canyons` also leaves out craters and most of the hills (`calmer` in `height.js`).
