# A sea of giant lilies (TRAPPIST-1 e)

**2026-12-29 · Worlds team · branch `worlds/sea-world`.** Holds `try/editor` `396e93bdc` and the joined pieces of `claude/project-thread-smw9wf` `4e99f739d`.

## For the owner
One bland sea world has a look of its own: sea lilies up to 250 m high stand in clear, dark water off black tide rocks and hold their bowls into the wind, under one low sun. Glass lilies, their young, and a violet reef grow round and in the tide pools. The look was approved on 2026-12-29 from the pictures.

## What changed
- The world's row in `worldThemes.js` (key `lilies`), its place in `lilyWorld.js`, its soils, its name as a kind of world.
- From space: dark land, teal shallows, a golden rim of air (`grows`, `tinge`, `paint`, `sea` in that row).
- `open/skerries.js`: flat stepped rock with pools and channels, and what the tide leaves on it. `open/scene.js`: clear water and foam (a theme's `surf`), and water that mirrors hardly any sky by night.
- `walk/lilies.js`: the giants, in four finenesses and four kinds.
- `lifeWild.js`: numbers 46 (`bloom`, the glass lily) and 47 (`amethyst`, the violet reef). `life/wild/`: `tide` (how high over the water a plant lives) and `sheer` (the Sun comes through its leaves).
- `walk/heavens.js`: a sister world in the sky can stand to one side: the seventh value of an `over` row, after the picture of its own.
- `open/changed.js`: `changed` moved out of `open/scene.js`.
- `land/scene.js`: `starlit()` is called again. Commit `6a7d0976e` had left the call out, so the stars gave no light by night on any world with air. The light over the ground by night is 1.3 again, not 0.5, and what mirrors the sky is half as bright again. The main team made the same mend at the same time (`812eeaee8`), so it is in the joined pieces too. It changes the nights of every world with air, not only this one.
- **Seen from the air** (the main team sent it back for this at 17:05): the grain of the wet rock repeated every 6 and every 48 metres and looked like cloth from 200 m up. From far off wider grains that don't fall together take its place (`mid_`, `fine_` in `skerries.js`). From 1.2 to 5 km up the shallows go over into full teal (`hold` in `open/scene.js`).
- **The aprons of far pieces of ground** (`open/tiles.js`) don't hang down where such a sea lies over them (`clear` in `open/height.js`): looked at along its edge, one showed as a line on the water from 4.4 km up.
- **Where a ship comes down:** "The largest island" lies on the lily coast now, 13.9 east, 4.7 north (`LILY_COAST` in `lilyWorld.js`, used by `spots.js`). Its name, its id and what its ground is good for are as they were. A colony somebody already has there moves with it.
- **Round a place where nothing is built yet** the shore keeps its own rock and pools (`empty` in `open/town.js`, asked in `open/height.js`), on a world with `skerries` alone. And no lamps outshine the stars there by night (`starsBy` in `land/scene.js`): that goes for every world.
- `land-test/`: the test page waits for its ship and has the files of the built ships. Without that the new Kestrel stood nowhere, and every number after it was wrong.

## The animals (branch `worlds/sea-animals`, its own pull request)
- Numbers 48 to 50 in `lifeWild.js`: the glow crab (`glowcrab`, 1.8 m), the house hermit (`hermit`, 3 m) and the pool slug (`slug`, 2.4 m), from the models and gaits of the creatures job (`92d9e0b38`, merged in). They live on this world alone. The dragon and the reaper came with that merge and live nowhere yet.
- `life/wild/scene.js`: `wades` is a beast's own now (how deep under the water it still goes), so these three go into the pools and no other animal does more than before. `aside`: the crab's body stands a quarter round to its way, for it goes sideways.
- Only the crab's eyes shine by night. Its shell doesn't, whatever its name says.
- Looked at on the test page by day and by night: they stand on the rock, walk, and turn to whoever comes.
- Update notice: `2027-01-lily-sea-animals`.
- `gait.test.js` measures every foot of the crab and the hermit. Theirs hung 2 to 4 cm over the ground as they came; `down` in `sea.js` sets them on it.

## Tests
- The full suite on the branch before the joined pieces came in: 17,000 and more pass. Two failures were this branch's and are mended (`ground.test.js`, `projection.test.js`). The rest are the known ones: the language packs, and the four in `foundPeople`, `rules` (two) and `skipNights`.
- After the joined pieces came in: every test of the drawing of space (436), and the notice, colour, text and projection tests again after the newest merge (214 with the ground, walking and human ones). All pass.
- AI requests: unchanged. Nothing here sends anything.
- Looked at in Chromium without a graphics card. On the test page: from space, 140 km, 40, 12 and 3 km, 800 m, on foot by day, by night, beside a city. In the built game: the world on the map, his ship on the shore, getting out, standing among the plants. After the joining, on the test page again: on foot and from 75 m up.

- After the starlight mend: the night in the built game and on the test page have the same light, by its numbers (1.3 over the ground, 2.55 for what mirrors the sky) and by eye. The tests of the drawing of space again, before and after the last merge (`75abc0cf0`): all pass, with the notice, colour, text and projection ones.

- From the air, after the mends: on the test page from 60 m to 14.7 km, by day and by night. In the built game (`5f7005768`) from 800 m, 1.7 and 4.4 km, held at those heights by a test script. The line on the water was mended after that and looked at on the test page alone. The sister worlds were looked at from 4.4, 9 and 14.7 km: they look cut from high up. That is a fault of `walk/air.js`, which paints plain sky over all that lies below eye level; the main team mends it.

## Players see
The update notice `2027-01-lily-sea`, looked at wide and at 375 px with motion off.

## Open
- Not checked: a real graphics card, speed, phones, the Windows application, and flying all the way down in the built game (the ship was put on the shore in the save).
- The two book of life cards were not opened in the built game.
- The three animals were seen in the built game from two to five metres, each once, and their notice too. Their pages in the book of life were not opened there, and nobody has watched them for longer.

## Traps
- The tools that make the pictures are in the project's files, `sea-world/work/`, with a README.
- `stand.mjs` finds "nowhere to land" at guessed places: a coast that works is lng 13.8648, lat 4.7402.
- The giants' combs are cut by the shader with `alphaToCoverage`: look at them at full size, small pictures look grainy.
- In a comment, a file name that ends in "world" and then ".md" fails `projection.test.js`: it takes that for a key of the world.
- `paint` in a theme's row must have the soil's `dust` second and its `sand` third (`ground.test.js`).
