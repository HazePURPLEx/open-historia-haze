# One new moon inside the game: report and guide

A trial on the branch `claude/project-thread-sd66se`. No pull request: nothing of it reaches players before all worlds are ready. The Moon is drawn by the made-worlds builder when the game is built with `VITE_MADE_WORLDS=1`; without that it is the Moon of today. Code: `src/Game/Space/made/join/`.

## What works in the built game
Played in Chromium without a graphics card, with the pretend AI.

- A save written by today's game opens with it. The parked ship stands on the ground, the colony stands on its paving with pad, dome and streets.
- Getting out, walking, cutting ore on foot (five rocks lie where they lay before), climbing in, lifting off, landing.
- Saving, loading, and Undo: after a day had passed and the ship had moved, Undo put it back where it had stood.
- The same mountains and craters as today from 16 km down to the ground, in the same colours. Nothing jumps as finer ground takes the place of coarser.
- Room to land: 88 of 100 places against 89 today (1500 places all over the Moon). The new ground lies 1.6 m higher or lower than today's on the average, 18 m at the most; ships are put on the ground as it is.

## Measured, today's Moon against the new one
One browser, no graphics card, so only the comparison counts. The hill beside the colony, three landings in one session.

| | today | new |
|---|---|---|
| "Fly" until he stands there, 1st / 2nd / 3rd time | 51.2 / 40.5 / 42.1 s | 56.3 / 38.7 / 37.5 s |
| Longest stop on the way | 6.3 / 6.0 / 7.1 s | 5.2 / 4.7 / 4.7 s |
| Triangles standing there | 1.2 to 1.4 million | 0.8 to 1.05 million |
| Programs, all of the landing | 145 | 146 |
| Windows' own compiler, for the programs that differ | 0.9 s | 0.35 s |
| Graphics memory after the 1st / 2nd / 3rd landing | 1.69 / 1.83 / 1.75 GB | 1.70 / 1.85 / 1.85 GB |
| Making one piece of ground, in a worker | 16 ms | 25 ms |

The first landing of a session differs from run to run by some seconds: before the gravel was added the new one took 47.8 s. Memory stays level after the second landing in both. (Most of it, about 1.5 GB, is there with today's Moon too.)

## What was hard
1. **The land is seen from space first.** A description makes its own endless flat land; the game's worlds are balls with maps, saved places and landing spots. So the wide shapes come from the world's map, and only what is narrower than 120 m comes from the description. This is why old saves are safe.
2. **A flat land on a ball.** The ball is laid out in 1536 charts that run into each other over 3 km (`charts.js`).
3. **Light and colour.** The game makes its picture of the light itself. A made material must give plain light, without haze and without the film of the builder.
4. **Close up the builder's ground is softer than the game's.** The game's photographs of gravel now lie over it near his feet, and near by it is a third lighter, as today's is.
5. **Stones changing shape stood dotted.** That is now kept to the last twentieth of the way.

## Not done, in the order it matters
1. **Two more places show the ground of a colony, and both still have the old look:** the view from above (districts, building) and "Walk here" from its card. For one look everywhere both must change with the rest. "Walk here" could use the ground of the landing.
2. **Wide shapes of a description** (volcanoes, lava tongues, mesas, canyons, coasts) aren't in the game's maps. Each kind of world that lives from them needs them in its map (`zoom/madeMaps.js`, `open/height.js`), or its picture from space and its ground don't fit. Then old ships and colonies of that kind have to be looked at again.
3. **Worlds with air:** stones and plants need the game's haze (`seenFar`), and their share of the sky's light.
4. **Water, lava and ice** of a description aren't joined. The game's own can stay.
5. Not tried: a real graphics card, Windows, a phone, a base of six people on foot, fighting on the new ground, walking for kilometres, the far side and the poles in the built game.

## Guide: what a world needs to fit into the game at once
- **One row in `join/which.js`**, found by the place's key. With `made/ofPlace.js` from the branch for moons and empty planets this can be `madeOf(place)`: `madeOn` is the one place that decides, and it says no for worlds with air or life until 3 above is done.
- **Shapes of land:** say how wide. Up to 120 m: it lies on the real world by itself. Wider: it is left out, and so is any colour that is laid `within` or along the rays of a shape left out. A new shape needs its width in `NARROW` (`join/heights.js`), or it is left out: `cones`, `flows`, `blades`, `yardangs`, `crevasses`, `veins`, `pieces`, `downs`, `coast`, `blisters` aren't in it yet.
- **Colours:** write them as the ground looks beside its own average. From space the colour is the map's; the description only says what is lighter or darker, and gets a quarter of its own colour near by. A description in another colour than the map looks patched.
- **What stands there** (`grows`): at most about 1000 m far, in the nets low, mid and tall. A `block` higher than 0.45 m stops him; the landing place is kept clear.
- **Not used in the game:** `sky`, `light`, `finds`, `trails`, `towns`, `sea`, and where he starts. The game has its own.
- **A world that can be made green** needs a second description for then.
- **Ordinary worlds** have scrub and forms of their own today (`open/ordinary.js`). A made one must not have both.
- **A kind is ready when:** it looks the same from 16 km to 2 km as its globe; `room.mjs` gives no fewer places to land than today; `jump.mjs` gives 0; an old save with a ship and a colony opens rightly; Windows' compiler takes no longer than today. The tools lie in the project's files under `new-moon/tools`.

## For the builder's owner
- `made/look.js` exports `LAID`: nothing else in shared files was changed. The newest builder and the branch for moons join into this one without a conflict, and the Moon still draws.
- Two lines are taken out or changed by their text (`join/things.js`: the last line of light, and where a shape fades). A name for each would be safer.

## Not asked for
Rocks no longer dotted, and the gravel at his feet: both to keep the new Moon from looking worse than today's.
Tells the AI: none.
Blocks or limits: rocks higher than 0.45 m stop him (today's boulders do as well, but there are more rocks now). To be decided by the owner before it is joined.

No update notice: nothing reaches players yet.
