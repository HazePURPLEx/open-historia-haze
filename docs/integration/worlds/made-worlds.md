# Made worlds: a whole world from one short description

A made world is one file of about 40 lines in `src/Game/Space/made/worlds/`. It names shapes of land, colours, plants, a sky and, if a people lives there, towns. The system makes everything else from it: land without an end, sea, sky, clouds, shadows, plants, houses, bridges, and what stops whoever walks. Nothing is fetched and no picture is needed.

**A people's city must show how far they have come.** Whoever crosses the stars doesn't live in huts by a beach. Before anything is built, read all that is known of the people, sketch two or three different cities, and ask of each: would a stranger say at first sight who lives here and what they are able to do?

The look: clear shapes, calm natural colours, strong colours only for buildings, cloth and flowers. Simple and smooth, but not a children's cartoon: the game's realistic people stand in it.

**State: a trial.** Nothing in the game opens a made world yet. Three exist: `liss` (warm seas; its town is only a trial and will be made anew as a huge city), `redland` (an empty red desert) and `greymoon` (a moon without air). All worlds change in one update, once every one of them is finished: never half of them new and half old.

## How he gets there

- **A people lives there:** nobody flies down. He docks at their station and is beamed down to the port of their town. The beam is one shared piece, `src/Game/Space/beam/beam.js`; it hides the loading.
- **Nobody lives there and there is no station:** he still flies down and lands wherever he likes.

## Making one

1. Read what is known of the world first: its row in the game, its people, the notes beside this file. **It keeps its known character and places.** Seas stay seas, a black sky stays black.
2. Copy `liss.js` (sea, towns) or `redland.js` (dry, empty) to `worlds/<name>.js`, small letters and dashes. Give it a `seed` of its own.
3. Change it row by row, and look after every change:
   ```bash
   node scripts/space-age/made-worlds/shoot.mjs <folder> <name>
   ```
   This writes one sheet with six views: from 1,400 m, from 160 m, and four times on foot. It also tells how long the world took and how much is drawn. It takes about 10 seconds. (`PLAYWRIGHT=<path to playwright's index.js>` if it isn't installed here.)
4. Test it: `node --test src/Game/Space/made/made.test.js`. The test finds your file by itself.
5. **Touch only your own files in `worlds/`.** The list in `worlds.js` is filled by whoever joins the worlds, so nobody clashes there. Do you need a new shape, plant or house? Ask first, and add it in a change of its own: everybody shares those files.

## What a description says

| Row | What it is |
| --- | --- |
| `name`, `seed`, `base` | Its name, the number everything is thrown from, and how high the land lies before it is shaped (metres). |
| `sea` | Leave it out if there is none. `at` (height), `colour` (far water), `drink` (how quickly red, green and blue go lost in it: small is clear), `foam`. |
| `sky` | `top`, `rim`, `warm` (round the sun), `far` (how far one sees, metres), `deep` (how high the haze reaches), `light` (`colour`, `strong`, `from`: [height, compass] in degrees), `suns` (up to two), `shade` ([from above, from below, how strong]), `clouds` (leave out for none), `hangs` (a piece of shader for rings and moons). |
| `land` | Shapes laid over each other in this order: `rolling`, `dunes`, `ridges`, `islands`, `stacks`, `mesas`, `craters`, `canyons`. |
| `ground` | Colours laid over each other: two `colours`, and where they lie: `above`, `below` (height over the sea or over `base`), `steep`, `flat` (0 level, 1 upright), `patch` ([how wide, from, to]), `bands` (layers in rock), `much`. Each pair is [where there is none, where all of it is]. |
| `dyes` | Colours of plants, stone, houses and cloth. What you leave out gets a plain one. |
| `grows` | What stands about: `shape`, `every` (metres), `above`, `level` or `steep`, `patch`, `chance`, `size`, `sink`, `clear` (room to paths). `net` says how far it is drawn: `low` 62 m (grass), `mid` 200 m (bushes), `tall` 1,000 m (trees, rocks). |
| `city` | A huge city instead of towns, up to about 8 km out from 0,0: districts, squares and waters that stay free, great single buildings, ways, lanes for whatever flies, glides and swims, and what stands on the floor of the sea. `city.js` tells what each word means. It has no style of its own: the shapes come from the people's own kit, given to `createMade` as `shapes`. |
| `towns` | Leave it out if nobody lives there. A `plan` (so far only `rings`), how often one stands, what stands on its terraces, and its colours. |

Things that can grow: `palm`, `crown` and `spire` (trees, two kinds each), `cups`, `bush`, `fern`, `grass`, `reed`, `weed`, `flower`, `coral`, `brain`, `thorn`, `shard` (crystals), `rock` (two kinds).

## What a good one looks like

Look at the sheet as a stranger would, then ask:

- Does one know at once which world it is? Could it be mistaken for another one?
- Is there something large to walk to in every view on foot, and something small at his feet?
- Are there three distances: things near, land behind, shapes in the haze?
- Is the ground calm? From high up it must not look like camouflage: make `patch` wider (300 m and more) if it does.
- Are trees, stones and crystals on level enough ground? `level` keeps them off cliffs.
- Do shadows show? A sun 25 to 35 degrees high gives long ones.
- Are strong colours rare? If everything is strong, nothing is.

Limits: at most 2.5 million triangles and 330 pieces in any view, first picture under 6 seconds with `shoot.mjs`. If it is more, raise `every` of what stands densest.

**A world in the sky can be destroyed from the ground:** [Destroying worlds](destroying-worlds.md), and how to add another way for one to end.

## Measured

Without a graphics card (a software renderer, 1280 by 720), so compare the rows with each other and not with a player's computer. Not measured yet: a real graphics card, a phone, Windows' own shader compiler, the built game.

| | First picture | Longest stop | Programs | Drawn |
| --- | --- | --- | --- | --- |
| The tide city before (`walk/isles`) | 11.1 to 11.4 s | 8.1 to 8.2 s | 21 | 7.4 to 8.5 million triangles |
| `liss` | 3.7 to 4.5 s | 1.0 to 1.5 s | 7 | 1.0 to 2.6 million |
| `redland` | 1.8 to 2.1 s | 0.7 to 1.0 s | 6 | 0.2 to 1.4 million |

| A huge city (trial, `designs/big.js`) | 5.2 to 5.9 s | 1.6 to 3.9 s | 7 | 1.2 to 4.3 million |

The longest stop is mostly the software drawing its first pictures; the page's own work in it is under a second. `node scripts/space-age/made-worlds/weigh.mjs <kind> <world>` tells what stops the page and what a flight costs. For the huge city that is 1.4 ms for a usual picture and 7.5 ms for the worst, and no square within 3 km came late.

Programs are what a Windows computer spends most of its loading on. All made worlds share the same few, whatever they look like.

## How it works

`land.js` sums up height and colour for any place, `towns.js` lays out towns, `spread.js` says what stands where, `tile.js` cuts the land into squares. All of that is pure and runs in three workers (`landWorker.js`, `asked.js`). `kit.js` makes every shape once for a world, in three finenesses. `look.js` has the few materials. `scene.js` puts it together: small squares near him and large ones far off, which change into each other without a jump; things fade between their three nets. `stops.js` says what he bumps into. `scene.js` gives the same as `walk/scene.js`, so the game's walker and people can be used in it.

Everything that stands on a world is drawn out of one heap (`heap.js`), so a new shape costs no piece of its own: only its triangles count. A sheet of water may say `water: [x0, z0, x1, z1]`, the part of it that is really water; when none of that is in view, its mirror isn't drawn.

## A huge city

- Towers are thrown square by square of 512 m, in the workers. Their feet, their districts and the hills of the skyline are pure sums of a place, so nothing has to be stored.
- Give a tower's shape **four** distances in the kit (for example 260, 900, 2,600 and 30,000 m). The last net is as little as still makes a tower on the horizon; with it the same skyline took 2.1 instead of 18.7 million triangles.
- Storeys are drawn, not built: `OF.hull` puts windows in rows 4.4 m high on any wall, however tall it is, and lights them with `lamps`. `OF.light` is light itself.
- Lanes are a function of time alone: nothing is carried from one picture to the next. Things grow out of nothing at both ends of a lane, so let lanes begin and end far off or inside something.
- Under the sea: `under`, lanes below the water, and a low `drink`, so that one sees 40 m down.
- What stops whoever walks in it is said with each shape in the kit (its fourth value) and summed in `stops.js`; `places` in the description are where people sit, stand, talk or look out.
- What comes next, and what is only half done: [made-worlds-next.md](made-worlds-next.md).

## The Liss' city: the measure for all others

`worlds/liss-city.js` puts it up; the shapes are in `kitLiss.js` (skyline, squares, council), `kitCanal.js` (the canal street) and `kitSpires.js` (towers by the canal, their halls, lanterns, the council's gate).

**Day and night.** `createMade({ hour: "day" | "night" })`. The description's `night` says only what is otherwise at night. `lights` are lamps, `[x, height, z, colour, how strong, how long along z]`; `gleam.js` lays them into one picture of the ground, so a hundred more cost nothing while drawing. By day `mfDay` takes the blue out of the shade and lets glass mirror more.

**Three settings.** `made.graphics("low" | "medium" | "maximum")`. They change only the look, never people, places or what one can do. `made.effect(name, false)` leaves out one effect, to measure it. On an RTX 3070 maximum must stay above 90 pictures a second, also with the crowd, in shops and in the club.

**Surfaces.** `OF.hull` draws windows: its second skin value is 0 for a white wall with glass where it opens, 1 for glass all over, 2 for a closed wall, 3 for clear glass, 4 for floors that flow in waves. `OF.glass` with skin `[metres across, 12]` is falling water that moves. `OF.metal` stays gold under any sky. `OF.light` is a line or a ball of light: make each line one flat strip or bar, then it stays whole from any distance.

**What keeps a tower from looking like an office block:** floors that swell or flow, gardens open to the air between two parts, white ribs with a golden edge from the ground past the roof, a top of its own, and a hall with gates where it meets the street.

**No flicker.** Whatever is finer than a point of the screen must fade into its own mean: use `lines()` in `fine.js` for patterns, never let a glowing line get thinner than a point (it gets dimmer instead), and round any number that is drawn by lot after it came through a varying.

**Ships and trains.** `node scripts/space-age/made-worlds/lanes.mjs` follows every lane and lists what is run through. Run it whenever a building or a lane moves; it must say 0.

Traps:

- A picture can only hold one kind of world per page: the graphics part of the old one is given back.
- People keep their own materials and need the renderer's tone mapping; the world's materials have theirs built in.
- The look from high up ends at about 8 km in haze. The planet seen from space is still drawn by `fly/planet.js`; the two aren't joined yet.

## The time of day

`hours.js` turns the three hours a description knows (day, `dusk`, `night`) into light for every moment. Day (8.6 to 16.2), dusk (19 to 19.3), dawn (6.1 to 6.4) and the evening's night (21.3 to 23) look exactly as they are described; between them everything passes over smoothly, with a low golden sun at about 17.5. From 23 to 1 most windows go dark (`lateOf`, 0 to 1, in the shaders `mfLate`); lamps and signs burn on. The moon goes slowly, so that it stays where a place was made for it.

- `createMade({ time })` or `made.time = 17.5` (0 to 24) sets it, as often as one likes. `made.time` is null where the light stays: a world without a night, one whose sky holds real bodies (`sky.heavens`), the dusk street's own page (`street`).
- `createCityWalk({ moves: true, clock })` lets the light follow the city's clock. In the game that is the game's own clock (`Live/clock.js`, `hourExactly()`). There is one number for its speed, `DAY_MS.slow` in `Live/liveClock.js`: a day in 24 minutes, one second a minute. A page without the game uses `doings/ownClock.js`, which takes the same number.
- **One light.** The sun hands over to the moon at a moment when neither casts a shadow. Never let the light turn while its shadows are seen; `hours.test.js` finds that, and any number that jumps.
- **Lamps come on one by one.** `mfOn` holds how many burn (0 to 1) and how brightly each. A shader asks `mfWave(xz)` in the streets, so that a lamp and its light on the ground come together, or `mfTurn(n)` for a room or a thing. Never write `lamps > .5`: that is a jump.
- **Nothing is made on the way.** All skies stand ready over one another; shadows, far shade and mirrors are taken anew in steps too small to see.
- **Shadows in five parts** (`inPieces.js`). Thrown in one go they were one heavy picture four times a second, and one every ten metres of walking. Now each picture throws a fifth of what stands there into a second map behind the one that is seen, and then the two change places. After a jump they are still thrown whole. The second light, from straight above, has nothing to do with the hour and is thrown only when he has gone on. It costs memory: a second map of 4096 x 4096 on maximum. The shade of the far towers (`far.js`, `shadeOn`) goes the same way.
- **Moons and empty planets** in the game have their light from `land/` and `walk/scene.js`, not from here. Their sun follows the same clock: `land/inGame.js` moves it on about eight times a second (`goesOn`), and each step throws the shadows anew, on the empty Moon some 90 calls and 76,000 triangles. The trial pages of those worlds (`sky.heavens`) stand still.
- **Stones on the ground of the game** (`join/things.js`) are not in the heap: each shape is a net with its rows beside it (`thingLook(all, null, reach)`). Whoever changes how `look.js` reads its rows has to keep both ways; `join.test.js` watches it.
- A new number shared by the shaders needs its line in `hours.js`; the test names a forgotten one.
- `node scripts/space-age/made-worlds/day.mjs <folder> <view.json> <from> <to> <many>` draws a row or a film between two hours and says what it cost.

## Many worlds at once

The game's ordinary planets come in kinds (`open/ordinary.js`), and each planet's own name throws its details. So one description per kind is enough for all of them: the planet's name gives the `seed`. Only homes of peoples and themed worlds need a description of their own.

Sets that don't touch each other, one for each Claude:

| Set | Kinds |
| --- | --- |
| Dry | red desert, yellow sands, layered canyons, copper hills, salt flats, iron plains |
| Cold | blue glaciers, snowball, cracked shell, frozen plains, dirty ice, half melted |
| Dark | black basalt, grey-blue slate, cratered plains, rivers of fire, a black crust, sulphur |
| Living | sea worlds, green worlds, half dark and half bright |
| Homes | the peoples' home worlds. Each needs a town plan of its own, which is new code, so one Claude does these alone. |

What the system can't do yet: glowing lava, ice one sees into, rivers on slopes, a town that isn't on terraces.
