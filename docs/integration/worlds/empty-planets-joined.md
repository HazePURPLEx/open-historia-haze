# Worlds: the empty planets, the moons and the Sun's planets are connected to the game

**2 January 2027 · thread "Add the new planets and moons" · branch `claude/project-thread-w0timo`.** Built on `claude/project-thread-sd66se` `e0e0edb4f`. Rows 2.3, 2.4 and 2.5 of `SATURDAY.md`.

## For the owner
All 27 kinds of empty planets, the moons of the giants, and Mercury, Venus, Mars, Ceres and Pluto have their new land in the game, from space down to your feet. Players see nothing of it yet: it is switched off until your yes, and all new worlds come in one update. Colonies stand where they stood.

Not asked for, so it stands first: lava, acid and brine are ground you can walk on, and they don't hurt. Planets whose ground has no ice have lost the white caps they showed from space.

## What changed
- Which worlds are in: `made/join/kindsIn.js`. `which.js` asks it in place of the list `TRIED`.
- The land, colours and seas of a description on a real world: `made/join/heights.js`, `ground.js`, `things.js`.
- The globe in the colours of its ground: `made/join/fromSpace.js`.
- Tools: `agree.mjs` (now also says what a picture takes to draw), `rooms.mjs` (new), `land-test/build.mjs` (the pictures of the giants' moons and of Venus are copied too).
- More in `empty-planets.md`, "In the game".

## Tests
- All tests under `src/Game/Space` and `src/runtime/space`: 2,194 run, one failed on a busy machine (a time limit in `doings.test.js`) and passed when run again alone. `updateNotices`, `noGradients` and `i18nCatalog` pass. After joining `try/editor` `629b77459` the full `npm test` was run once: 26 of 20,853 fail, the 23 known ones and three (`rules.test.js`, `skipNights.test.js`) that fail the same way on `629b77459` without this work.
- Each kind, each look of a moon and each of the Sun's worlds was photographed from space, from 12 km, from 1.5 km and on the ground (44 worlds; some before the last small mends of the colours from high up). From space the colour lies 25 or less from the ground's on 36 of them. On the other eight the middle of the picture is sea (deep blue, turquoise), or he stands on a spot of another colour than most of the land (Ceres, Titan, Titania, amber moon, frozen plains, red soil).
- Landing: room at every named place, as today; on Mars all 32. Two moons have one named place each without room, and have none today either: "Its largest moon" at Kapteyn's Star (too rough), and the same name at Epsilon Indi (a lake; there is room there now).
- Weight on the ground, against today: deep blue 1.44 million triangles (1.33), dark shores 1.45 (1.12), dark water 0.83 (1.39); every other one measured is under 1.2. Pieces: deep blue 507 (393), dark shores 478 (254), dark water 353 (412). No more kinds of shaders than today (47 against 48 to 52). Low graphics; high graphics wasn't measured.
- Built game, pretend AI: two old saves open; walked into the old colonies on Ceres and at Barnard's Star, both on level ground.
- Closed (no `VITE_MADE_WORLDS`), against `629b77459`: two skips of a week in a new game (`scripts/demo/nativeEvents.sh`) send the AI the same. Both built and held side by side: apart from names the builder gives, only the code of `made/join`, what it alone uses, and the notice page behind `madeOpen` differ; no file is added to the download, and the rules page is the same.

## Players see
Nothing yet. Opened (`madeOpen`, `runtime/space/madeSwitch.js`): a page of its own in the notice `2027-01-the-liss` (`notesLiss.js`), "Ground worth landing on". Pictures: `/mnt/project-files/space-age/empty-planets-in-the-game/`.

## Open
- Not tried: a real graphics card, Windows, a flight all the way down in the built game, nights, saving after a landing.
- At 12 km the finer ground ends in an edge on some worlds until the rest is ready; on lava worlds the cracks glow only within it.
- The ship finds room right below it less often than today on rivers of fire, yellow sands, cratered plains, the furrowed moon and Pluto; it takes the nearest place, as always.
- A world whose air, warmth, water or life somebody has changed keeps today's look. In long games that is often Mars.
- Today's fault, left alone: lakes on the cold moon at Epsilon Indi are white ice from space and blue water on the ground.
- Some moons (struck, slate, patina) still show white patches from space that one doesn't find on the ground, and the furrowed moon is cream from space and browner below.
- The notice's page was looked at in the built game, wide and at phone width.
