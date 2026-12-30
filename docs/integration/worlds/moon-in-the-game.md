# One new moon inside the game: progress (paused, not finished)

A trial on this branch only. The Moon is drawn by the made-worlds builder when the game is built with `VITE_MADE_WORLDS=1`; without it the Moon is as before. Code: `src/Game/Space/made/join/`.

## Works in the built game (Chromium, no graphics card)
- A save written by the game without the switch opens with it: the parked ship stands on the ground.
- Getting out, walking, cutting ore on foot, lifting off, landing again; the new place is in the save.
- The same mountains and craters as today from 16 km down to the ground; colours match; no speckle between 10 km and 600 m.

## Measured so far (one run each)
| | today | new |
|---|---|---|
| Triangles at 800 m / 250 m | 764,641 / 840,673 | 434,291 / 523,763 |
| Making the ground on the test page, longest step | 1493 ms, 203 ms | 1153 ms, 163 ms |
| "Fly" to standing in the built game | 62.8 s | 49.7 s (57.3 s at the colony) |

The last row is without a graphics card: only the comparison counts.

## Seen, still to be looked at
- Small stones at the edge of their distance are drawn as a black and white check while they fade.
- The ground looks darker on foot than today's.
- Blocks higher than 0.45 m stop him (a limit, to be shown to the owner).
- Spikes in wild areas come from the game's own ridges, in both.

## Rules for a world's description
- Shapes wider than about 120 m come from the world's own map; only narrower ones of a description are added.
- Sky, light, finds and trails of a description don't count in the game. A world made green needs a second description.
- Worlds with air: the stones need the game's haze (`seenFar`) first. Not done.

## Next step
1. See the colony on the new ground: in the game with the switch, his ship at lng 26.413, lat 1.902, turn 260, colony at 26.4, 1.9 (607 m to its east at 26.42 the ship stood well, the colony was behind it and not seen yet).
2. Load again, Undo; the base at Serenitatis; the way down for jumps; share of level landing places, old against new.
3. First picture, longest stop, programs and their time in Windows' compiler, memory after several landings.
4. Tests of open/, land/, made/ and walk/ (only `join.test.js` was run: 7 pass).
5. Still on today's ground, to be checked: "Walk here" from a colony's menu (`walk/Walk.jsx`), windows of `aboard/ground.js`.
6. Report and the guide for the other worlds.
