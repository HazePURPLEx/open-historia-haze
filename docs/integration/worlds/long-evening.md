# A long evening of play

Branch `worlds/long-evening-clean` (the same work as `worlds/long-evening`, without the built test page that got into that one by mistake). Question: does the memory come back down when one flies from world to world, and does a landing get slower the longer one plays?

## What was found and mended
1. **The shadow of the sun over a landing was never let go of** (`walk/scene.js` `dispose`). three.js draws it into two pictures of 4096 by 4096, 128 MB, and drops them only with the light itself. Every ground that was made held them for as long as he sat in his ship, also a ground he only flew over.
2. **The pictures of the glass world's floor** (`walk/glass.js` `glassy`), 23 MB a landing: their `dispose` was there, but nobody called it.
3. **The moons and planets in a sky were painted in one go, on every arrival** (`walk/heavensOn.js`): half a million points of noise each, while nothing else went on. `walk/skySkins.js` now works them out a few rows at a time while the world is made ready, and keeps the last twelve. The skins are the same to the last number (a test looks after it).

## Measured
In the test page `scripts/space-age/evening/`, one ship, three rounds of six worlds (glass world, ordinary planet, colony on Mars, storm giant, home of the Liss, station):

| on the graphics card | before | after |
|---|---|---|
| at the glass world, round 1, 2, 3 | 246, 1310, 1891 MB | 246, 773, 816 MB |
| at the ordinary planet | 388, 1429, 2010 MB | 234, 738, 781 MB |
| at the colony | 1771, 2308, 2888 MB | 1489, 1489, 1531 MB |

What is left there after a colony (about 500 MB) are the pictures its things share. They are kept on purpose and grow no further. The 43 MB between round 2 and 3 are two pictures of a station's stands, put there once.

The game standing still as he arrives (in the test page, which is about two to three times slower than a PC): the Moon 4.2 s before and 0.2 s after, a moon of Jupiter 1.7 and 0.1, Triton 2.2 and 0.1, the world of living light 1.8 and 0.1, the rose lakes 1.1 and 0.2. The first time that work is done during the way there; after that not at all.

No landing got slower from round to round, before or after.

## Looked at and left as it is
- The star map, 15 stars one after another: about 65 MB on the card all the time.
- Seventeen worlds, the special ones among them, three rounds each: nothing else grows.
- The maps of the worlds he has seen (`world/worldMaps.js`) stay in the program: about 270 MB when he has been at every world of the Sun and at the giants, and no more after that. They make the next visit quick.
- About 25 KB a landing of small shapes in `open/scene.js`.

## How to do it again
`PLAYWRIGHT=<playwright/index.js> node scripts/space-age/evening/run.mjs 3 one`. `GROWS=1` lists what was held more of in the last round and who made it, `KINDS=25` the largest that are held, `PROFILE=30` where the time goes, `ONLY="glass world,station"` picks worlds of `worlds.json`.

## Traps
- `dispose()` of a scene's meshes doesn't touch its lights: a light that throws a shadow needs `light.dispose()`, wherever its renderer lives on.
- The page doesn't draw (it only counts), so it says nothing about the look or about pictures a second.
- Never tried on a real graphics card or in the Windows program.

## Next (stopped 2026-12-30, 04:00)
1. Pictures before and after with a stopped clock were begun: the Moon, a station with the ship docked, the glass world, an ordinary planet, a storm giant and a colony, on a first and a second visit. No error in the console in any of them. From space, landed, and docked at the station, all of them are the same in every dot, on both visits.
2. Still open: the Moon, the glass world and the ordinary planet seen on foot differ between before and after. It isn't known yet whether that is this change or only the order in which the ground gets ready; run the version from before twice and compare those two first. The colony wasn't walked in yet (nobody got out there in the test).
3. Until that is answered, the pull request shouldn't be joined.
4. Then the same hunt for alien cities, the Editor, and rooms and people on Earth: in and out twenty times.
