# The boats of the Liss: driving them, in the city and across the sea

Branch `claude/project-thread-7aoq9a`, on top of the city (`claude/project-thread-qezx2r`) and the islands (`claude/project-thread-0bim5m`).

**Tells the AI:** none. **Blocks or limits:** a boat stops at whatever it runs into. Nothing else.

## What a player can do

- Take a boat with E at one of the five landings on the canal, or at the landing of any island. It costs nothing.
- Drive with W A S D, faster with Shift, look round with the mouse. Get out with E wherever there is dry ground beside the boat: a landing, a quay, a beach. The boat stays there.
- Sail into the ring of light at the north end of the canal: it comes out of its twin on the open sea, 38 metres lower, south of the city. The same way back up.
- Out on the sea the map (C) lists the other islands with how far they are. "Sail there": the boat rushes across, and he comes to that island at the wheel.

## Where everything is

| File (`src/Game/Space/boat/`) | What it does |
| --- | --- |
| `../made/kitBoats.js` | the shapes: boat, its two fins, its wheel, the landing, the stairs, the ring |
| `looks.js` | draws boats, wherever they are and however they lie |
| `hull.js` | how one moves: weight, turning, rising on its blades, what a blow does |
| `waters.js` | where there is water and how it moves; `harbourOf`: where a boat lies at an island that says nothing of it |
| `waterline.js` | what stands in the sea, cut through at the height of a boat: these are its walls |
| `wake.js` | wake, spray, the light under it |
| `lane.js` | the other boats on the canal; they stop for whatever is ahead of them |
| `gates.js` | the two rings of light |
| `hum.js` | its sound |
| `boats.js` | puts all of it together for one place |
| `crossing.js`, `crossingWorker.js`, `../made/worlds/liss-sea.js` | the open sea between two islands |
| `Sea.jsx` | stands in place of `CityWalk.jsx` and swaps the places |

`scripts/space-age/liss-boats/`: `shoot.mjs` (single pictures), `play.mjs` (plays the page by a list of steps), `sea.mjs` (pictures of the crossing), `riders.mjs` (makes `boat-riders.bin`, the people in the boats).

## Why islands are crossed and not driven to all the way

They lie 3,000 to 19,000 km apart, and only the place one is in is ever made. So one drives freely round each place, and a crossing lies between two of them. It is a small world of its own, drawn beside the page (a worker with a canvas of its own), so the place being made on the page can't stop it. It lasts until the other place is ready, at least nine seconds. It is made ready while he reads the map.

## A new island

Nothing has to be done. If it has a sea, a kit (made/kit.js; all of the Liss have the boat in them) and a `door`, a boat lies in the nearest deep water by its landing and shows on its map, and whoever comes over the sea comes in where the water is widest. To say it oneself: `boats: { berths: [{ at, turn }], port: { at, turn } }` in its `doings/liss/<key>.js`; each of the two may be left out. A kit of its own needs `...boatShapes()`. It is on the list once `made/planet/list.js` has it.

In the game: use `boat/Sea.jsx` where `CityWalk.jsx` was, with `first` (the key of the place) instead of `city`, and `options(key)`, which must give the same object each time it is asked for the same key.

## Traps

- `sheet`s of a net are culled from behind. The deck once looked like water because one saw through it.
- What walks has rounds and boxes to stop it (`made/stops.js`), but those say nothing about a tower's foot in the sea. `waterline.js` cuts the drawn shape instead. It measures every shape as the place is made (`ready`), so nothing is left for the way.
- Everything the boats draw stands in the scene before `made.prepare`. Whatever is added later must too, or it stops the picture when first seen.
- Under a script without a graphics card the crossing runs at a few pictures a second; `ends()` therefore gives up on the last ring after five seconds.

## Still to do before a pull request

The update notice, the new words in `public/lang/catalog-en.json`, and pictures in the pull request.
