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

## Third part: a peopled home world, through its station
Nobody flies down to a home world: he docks at its station, and the station's lift beams him down to the city. First one: the Liss.

- `join/AtStation.jsx` stands where `stations/StationWalk.jsx` stood (`SpaceMap.jsx`). It shows either the station or the city, never both, and the light of the beam hides the change. Something wrong in the city puts him back into the station (`OrBack`), the game goes on.
- `join/cities.js`: which people's city lies under which station, where he arrives (`from`), and what it loads. Another people's city is one more line there.
- `join/InCity.jsx` gives the city what the game has: his save, the clock, the hour, the keys to the map and the menus, the people as the game draws them. It gives `doings/CityWalk.jsx` four things that a page doesn't: `mode` ("in" while he plays, else all of it stands still and hears no keys), `clock` (the hour now), `onBusy` (time stands still at a counter), `children` (the three ways out).
- **For the save he is at the station all the time.** Nothing new is written, so old saves need nothing, and a game saved in the city goes on in the station.
- **A cell:** the days go by as those of a flight do (`passTime` in `Live/clock.js`), once he has read what it cost.
- Played in the built game, with the pretend AI: flying out, docking, lift, beam down, walking, buying a rifle (the credits and the rifle are in the save), food, market, job board, club, a teleporter, a train ride, the space port, back up at the lift, and flying off. A purchase taken back on the map of space is gone again, money and rifle. The law: the weapon is asked away, somebody is hurt, somebody is killed, he is caught; 5,000 credits and the rifle are gone from the save, 30 days go by. The game closed and opened again: he is at the station with everything as it was.
- **"Fly" near a home world** asks "Where do you want to land?", as over the Earth: "The city of the Liss, by their station" (`citiesAt` in `join/cities.js`, `fly/Flight.jsx`). The ship docks by itself, the lift does the rest. The shores nobody lands on any more are not named.
- **In and out six times** in one session: after every arrival 950 shapes, 247 pictures and 87 programs, graphics process 2.34 to 2.43 GB, page 3.4 to 3.5 GB; nothing piles up. Without a graphics card about 2 minutes down, 25 seconds up.
- **A day passes while he is in the city** (Timeline over the city), and **Undo of that day**: he stays in the city, the money of before is back, and a rifle bought and taken in hand that day is gone from the save and from his hand.
- **Three hours**: day from 6, dusk from 17, night from 20. When the clock passes one of them while he is there, light, sky, clouds, lamps and film go over into the next hour in 20 seconds (`made/hours.js`; the sky of the new hour is drawn over the old one until that is gone). `node scripts/space-age/made-worlds/hours.mjs <folder> liss-city high` photographs it and compares each end with a world opened at that hour: 0.01 to 0.06 of 255 apart, no new shaders. A number of light that an hour changes belongs in `EACH` or `ONE` there; `made/hours.test.js` finds one that is forgotten.

## Fourth part: the other islands, Ismere, and what hangs in the sky of the Liss
- **By boat to all eleven islands.** `join/InCity.jsx` shows `boat/Sea.jsx`, which stands in the place of `CityWalk.jsx`: he takes a boat at a landing in the city, drives through the ring of light at the end of the canal onto the sea, and picks an island on the map. `join/cities.js` `load()` tells it where he begins (`city`) and who lives on each island (`town(key, …)`; the wild ones have nobody). `options(key)` has to give the same thing each time for the same island, or it is made anew. "The landing" of an island takes him up to the station too, and for the save he is at the station all the while.
- **Ismere, from his ship.** Near Calal IV "Where do you want to land?" offers it, for whoever knows the Liss (`TOWNS`, `townOn` in `join/cities.js`). It opens as the cities of today's peoples do (`join/AtCity.jsx` in `SpaceMap.jsx`), and its landing takes him back up to his ship. For the save he is in his ship over that world. With a place of his own on that world the way down to it goes on beside the town (`land/inGame.js`).
- **The ring, the portal and the works** hang round the worlds of their star, in the flight and on the map (`planet/ring/`, `system/`). In the city each hour's sky has the ring as well.
- **Played in the built game** with the pretend AI: city, boat, ring of light, Seyara (ashore, menus, up at its landing), Oravel and back into the city while the day became night; the save's world was the same after it. Calal IV: Ismere picked, walked, back up to the ship. The ship stops at the ring. The portal opens. The mirrors, the yard and the towns on the ice were looked at from near, the gatherers of Calal V from afar only.
- **Calal IV is ice on its card as well** (behind the switch, for whoever knows the Liss: `card` in `TOWNS`). "The Liss live here, in Ismere under glass" stands where "Nobody lives here" stood; what it is: "Ice over one deep sea, with towns of the Liss under glass on it."; "Sea under ice"; "Ships land: Ismere". What is found on seas isn't listed there any more. Its regions, and what it is worth, stay as they are.
- **The old sea is no landing any more**, unless he has people of his own on that world: then he flies down to them as before, and that ground is still the old islands. A ship that an old save left standing there begins in space over that spot.
- **Told to the AI: nothing of it, before or now.** The words of a world are told only for the near stars (`galaxyAdvisor.js` `aboutNamed`), and this one is a far one. What the AI hears of him there stays "He is at Calal IV." No file under `src/runtime` was changed for this.
- **Houses on terraces** (Seyara, Velisse): `inside/seen.js` counts how far off he is from the height they stand at. The city and the islands had each changed those lines.

## From space it has to look like what one finds
`join/fromSpace.js` gives the globe the colours of the described land, air and sea. `scripts/space-age/made-worlds/agree.mjs <built test page> <out> <place>` photographs one place from space, on the way down and on the ground, side by side, and says how far the colours are apart (under 10 is the same, over 20 another). TRAPPIST-1 d and Groombridge 34 II agree. The red desert was 25 off and is 15: a world without a sea gives up most of its map's play of colours (`even`), where the air is thin its ground is darker and stronger, and there is no white pole where the ground knows no ice (`iced`).

## NEXT
0. **Read `liss-into-the-game.md` first**: what is ready, what is missing before `try/editor`, and what the switch does with only the Liss (`VITE_MADE_WORLDS=liss`). The owner has the third trial app since 31 December, 19:43; the numbers it shows after the way down come first.
1. A build: `VITE_MADE_WORLDS=1 npx vite build --outDir <folder> --minify false`, about 5 minutes; `VITE_MADE_GRAPHICS=low` as well where there is no graphics card.
2. Take the newest city from `claude/project-thread-qezx2r` again whenever its thread says so. In `made/look.js` keep `cloudy` in `sharedOf`; islands: `claude/project-thread-0bim5m`, portal, works and Ismere: `claude/project-thread-sttnyp`. Build in a second worktree (`git worktree add --detach`), then the files can be changed meanwhile.
3. A separate Windows app of this copy for the owner: `scripts/space-age/trial-app/build.mjs <built game> <unpacked Electron 44.1.1 win32-x64> <new folder> [first game]`. It takes over the game's own app under the name "Fate Worlds Trial 4" (`NAME` in it; a new number gives it a folder of its own), with its own folder and port, no updates, nothing carried over. Started once with Electron for Linux beside made-up folders of the real game, its test app, the older names and the beta: all of them unchanged, by checksum and date; it opened its own copy of the first game. The first game: `/mnt/project-files/new-moon/tools-city/liss-save.tgz` (never into this repository). For the owner's graphics card build the game without `VITE_MADE_GRAPHICS`. `pack.py` makes three zips of it (a file in the project's folder may have 500 MB); all three are unpacked into the same place, and `first.cjs` names a part that is missing. Made 2026-12-31 04:25 with the city of 03:55: `/mnt/project-files/new-moon/app/`. Never started on Windows.
4. Before anything of this joins: an update notice. (The city's words are in `public/lang/catalog-en.json`.)
5. The foam on a flat beach is a broad white sheet (TRAPPIST-1 d). The ground between 8 and 3 km up is blurred for a while without a graphics card.
6. The empty planets' kinds (`claude/project-thread-g08fmv`) are taken in up to ecb95c53b. Their finer lava on the globe is drawn without the switch too.
7. The Liss' prison is joined: whoever is held (`runtime/space/age/held.js`) is down there as soon as he goes on foot at their station (`join/AtStation.jsx`), also after loading; its guards come with `prisonCrowd` (`join/cities.js`); waiting in the cell presses the Timeline's own skip (`{ what: "wait", days }` in `spaceTimePress.js`), and with the Earth stopped only space moves on. See `city-law.md`.
8. No loading on the Liss' world: `liss-descent.md`.

Traps: the city needs `start`, or it stops at once. In the harbour his ship is nearer than the lift, so step close to the lift before pressing E. Without a graphics card the city's own time runs up to ten times slower than the clock. Press "Go aboard" for the station, "Walk aboard" is his own ship.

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
