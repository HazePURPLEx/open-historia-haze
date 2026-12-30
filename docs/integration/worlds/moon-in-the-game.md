# New worlds inside the game: report and guide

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

## Second part: whole planets, with air and with water
Tried on three planets of other stars, each made from its kind's description (`made/ofPlace.js`): the red desert TRAPPIST-1 b, the dark water of TRAPPIST-1 d, the green water of Groombridge 34 II.

- **All of the land is the description's** (`whole` in `join/which.js`). The game's map of such a planet has a point every twenty kilometres and says nothing in between, so everything narrower than 1800 m comes from the description: table mountains, towers, dunes, volcanoes. One sees them on the way down and from above a colony too.
- **A world with a sea** keeps the coasts of its map. Its land lies low, as the description has it, with wide bays added, so that a shore is never far. The description's colour of the sea is used on foot, from space and on the map.
- **The page's own spot is in the game.** The flat land of a page is the first of the 1536 charts, so the place a page shows lies at 42.2 west, 33.9 south on every planet (only where the map has land there). So page and game can be held side by side from the same eyes.
- **Air** (`join/airs.js`): the description's two colours of the sky, the glow far round its sun, a large sun as a glowing disc, haze that lies low and so in layers, stars through thin air, and its light, which is as strong by a low sun as by a high one. The clock still says where the sun stands and when it is night. A world without air, and the Moon, keep the game's sky.
- **What the wind carries** (`join/blown.js`): the description's `weather` round him, and `plumes` with `spin` as whirls of dust that wander over the plain. Two calls to the graphics card.
- **Low sun on arrival** (`join/arrive.js`): where nobody lives, the open ground he is led to is the nearest dry, even place where the sun stands as high as the description wants, at that very hour. The clock isn't touched. It takes 4 to 18 ms. It is another place at another hour, up to some thousand kilometres from the one named on the map, so it goes by the planet's name then. Where something of his stands, or he has parked, or a giant hangs in the sky, nothing changes.
- **From above and "Walk here"** (`join/fromAbove.js`, `join/afield.js`): both show the described ground, on the Moon as well. Round a colony small shapes keep 30 to 260 m off, towers 700 to 1200 m, hills 2300 to 4300 m.

Two faults that were found on the way, both only in the new ground: stones on wide planets lay up to 16 m off their place (numbers were rounded), and over worlds with a sea his height was counted from the old land (a thin line on the horizon, haze without layers).

## Not done, in the order it matters
1. **The other kinds**, each to be looked at in the game. Only the three planets above are switched on (`TRIED` in `join/which.js`).
2. **Seas of lava, acid and salt pools, ice one sees into:** not joined. Of `own`, only what blows over the ground is used.
3. **`finds`, `trails`, steam and smoke over a mouth, the start of a page:** not used. A page's one great landmark is therefore not in the game; the same rocks stand about as `grows` puts them.
4. **Moons of giants** keep the place where he arrives today, whatever the sun does.
5. **The small plan of a past event** (`GroundFlat`) still has the old colours of the soil.
6. Not tried: a real graphics card, Windows, a phone, a colony of six people on foot, fighting there, walking for kilometres, the poles.

## Guide: what a world needs to fit into the game at once
- **Its kind's description, and its place in `TRIED`** (`join/which.js`). A planet whose air, warmth, water or life somebody has changed isn't drawn from it any more: that needs a second description.
- **Shapes of land:** each says how wide it is. On a planet up to 1800 m, on the Moon up to 120 m. A new shape needs its width in `NARROW` (`join/heights.js`), or it is left out, and so is any colour laid `within` it. In it by now: rolling, mesas, ridges, dunes, craters, stacks, cones, blisters, flows, pieces, downs, blades, yardangs, crevasses, veins. Towers also belong in `TALL`, so that none stands over a colony.
- **Colours:** on a planet mostly the description's own; from very far off the map's. The two shouldn't be of different kinds (a red description on a grey map changes colour on the way down).
- **Sky:** `rim`, `top`, `warm`, `far`, `deep`, `space`, `through`, `light` (its colour, how strong, and how high: that is where he arrives) and `film.bright` are used. `shade` and `clouds` are not: the game has its own.
- **What stands there** (`grows`): at most about 1000 m far, in the nets low, mid and tall. A `block` higher than 0.45 m stops him; the landing place is kept clear.
- **A kind is ready when:** the page's spot looks the same in the game; it looks good from 300 m as well, and by a high sun and by night; it gives no fewer places to land than today; an old save with a ship and a colony opens rightly; Windows' compiler takes no longer than today. The tools lie in the project's files under `new-moon/tools`.

## For the builder's owner
- `made/look.js` exports `LAID`, and `made/spread.js` `wildIn` can be given `Float64Array` for places far out on the flat land. Nothing else in shared files was changed.
- `made/heavens.js` softens a large sun by changing a line of `walk/heavensOn.js`. That line is another one in the game of today, so after joining it changes nothing, and says nothing. `join/airs.js` has the line of today, and stops with an error if it changes again. The newest builder and the branch for moons join into this one without a conflict, and the Moon still draws.
- Two lines are taken out or changed by their text (`join/things.js`: the last line of light, and where a shape fades). A name for each would be safer.

## Not asked for
Sand that a description says nothing of is rippled and mottled; wide bays on worlds with a sea; the sky of them is less pale in the water. On the Moon: rocks no longer dotted, and the gravel at his feet: both to keep the new Moon from looking worse than today's.
Tells the AI: none.
Blocks or limits: rocks higher than 0.45 m stop him (today's boulders do as well, but there are more rocks now). To be decided by the owner before it is joined.

No update notice: nothing reaches players yet.
