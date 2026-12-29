# A sea of giant lilies (TRAPPIST-1 e)

One bland sea world with a look of its own: sea lilies up to 250 m high stand in clear, dark water off black tide rocks and hold their bowls into the wind, under one low sun. Glass lilies and violet reef grow in the tide pools.

## Done
- The world's row in `worldThemes.js` (key `lilies`), its place in `lilyWorld.js`, its soils, its name as a kind of world.
- `open/skerries.js`: flat stepped rock with pools and channels, and what the tide leaves on it. `open/scene.js`: clear water and foam (a theme's `surf`).
- `walk/lilies.js`: the giants, in four finenesses and four kinds.
- `lifeWild.js`: numbers 46 (`bloom`) and 47 (`amethyst`), given by the Main team at 15:23.
- `life/wild/`: `bloom` (glass lily) and `amethyst` (violet reef), with `tide` (how high over the water a plant lives) and `sheer` (the Sun comes through its leaves).
- `walk/heavens.js`: a sister world in the sky can stand to one side (`side`). `open/changed.js`: `changed` moved out of `open/scene.js`.
- Pictures shown to the owner, then a second set: arms that roll in at their ends, some half shut, lighter rock and pools, soft pool edges. **The look isn't approved yet.**

## Next, only after the owner's yes
- From space it is still the plain blue planet with sandy coasts.
- The night there, a city there, the built game, speed on a real graphics card: not looked at.
- Cards for the book of life (`card-bloom.webp`, `card-amethyst.webp`), strings in the catalog, the update notice, the pull request.

## Known
- `lifeWild.test.js` fails in one test until the two cards are there.
- The full suite hasn't been run.

## Traps
- The tools that make the pictures are in the project's files, `sea-world/work/`, with a README.
- `stand.mjs` finds "nowhere to land" at guessed places: a coast that works is lng 13.8648, lat 4.7402.
- Animals (crabs, ray) belong to the creatures job. None are in this branch.
- The giants' combs are cut by the shader with `alphaToCoverage`: look at them at full size, small pictures look grainy.
