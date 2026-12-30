# Ship looks: the pirates' ships built plate by plate

**2026-12-30 · Worlds team (Claude) · branch `worlds/ship-looks`.** Built on `try/editor` `163672cf0`.

## For the owner
The pirates' raider, gunboat, warship and flagship have a new look: real plates, flaked paint, rust, open pipes, lit windows and glowing engines. You see them in every fight and in the pirates' hideout. Size, speed, guns and hit areas are as they were. The owner approved the look on 2026-12-30.

## How it was chosen
All 38 ships of the game were photographed from the side, from behind and close up in the same light. The pirates' four were the weakest by far: code-drawn boxes with one even grid on them. Next weakest: the dark ships of aliens whose shape is lost against black space.

## What changed
- `scripts/space-age/ship-looks/pirates.py` builds the four over their old outlines: `python pirates.py <out folder> <ship>`. `build.py save` has `whole` for ships that are not the same on both sides (how open each corner lies is worked out for all of them, not mirrored).
- `public/space-age/fleet-ships/pirate-*.bin`: 5.0 MB together, each fetched only when it is to be seen.
- `ships/fleetShips.js` `PIRATES`: which file is which kind. The kinds keep their names, so nothing else asks for them differently.
- `fly/battle/models.js`: a pirate's kind is drawn from its file where that is there, else as before. `weathered` in the paint of built ships: flaked paint, rust and dirt, only where a ship is `worn`. It is the same program for all built ships, so there is nothing more to compile. The noise there is now `LOOPED` (works/real/kit.js): Windows' own compiler took 9.7 s for this program before, 12.7 s with the wear, 4.2 s with that.
- `fly/battle/BattleScreen.jsx` fetches the kinds that take part; `hideout/ships.js` those that hang there, and lights their windows.
- Two guns under the flagship hung in the air; they have a foot now.

## What it costs
One drawing call for each kind, as before.

| | near, before | near, now | far, before | far, now |
|---|---|---|---|---|
| Raider | 2,810 | 11,372 | 1,370 | 780 |
| Gunboat | 5,448 | 20,936 | 2,208 | 1,354 |
| Warship | 13,732 | 31,916 | 3,580 | 1,764 |
| Flagship | 33,176 | 54,284 | 8,192 | 3,802 |

For comparison, the navy's fighter has 22,976 near and its cruiser 123,972.

## Tells the AI
None.

## Blocks or limits
None.
