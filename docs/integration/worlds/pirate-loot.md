# Pirates leave loot behind

Branch `worlds/pirate-loot`. It stands on the weapons (`claude/project-thread-1mcyg8`: `gear.js`, `fly/arsenal/`) and the goods in credits (`worlds/space-trade`: `goods.js`, `credits.js`). It has to go in together with both.

## What it does

- A pirate ship that breaks up in a battle he flies in may leave containers. They drift near the wreck with a small light, and come aboard when he flies close.
- What a ship leaves is in `DROPS` (`src/runtime/space/age/loot.js`):

| Ship | Containers | Goods | Credits | Weapon or armor |
|---|---|---|---|---|
| Raider | 1 in 35 of 100 | 1 to 3 loads | 100 to 400 | 5 of 100 |
| Gunboat | 1 | 2 to 4 loads | 500 to 1,500 | 12 of 100 |
| Warship | 2 | 3 to 6 loads | 1,500 to 4,000 | 22 of 100 each |
| Flagship | 3 | 4 to 8 loads | 5,000 to 12,000 | one always |
| Their base | 6 | 4 of them, 5 to 8 loads each | 6,000 to 15,000 | one always |

- After a won fight he flies on among them for as long as he likes (stage "gather" in `BattleScreen.jsx`). Nobody shoots. What he leaves is gone when he goes on.
- A full hold: the fight and the flight stand still, and he chooses what stays (`Loot.jsx` HoldChoice).
- A found weapon or armor is shown beside what the ship carries (`gearBeside.js`). If its place is empty, it is fitted.
- Fleets that win without him bring half of it home as credits, with at most three weapons or armors (`withShare`), and only if he has a ship of his own.
- What a won fight paid before (what was left of their ships, the stores of their base) is as it was.
- Two numbers on the Rules & AI page: `b-loot`, `b-share`. The AI is told nothing.

## How to look at it

- `node scripts/space-age/loot-looks/make.mjs <folder> <moment> "" <width>`: staged pictures (close, after, pull). One moment for each run.
- `node scripts/space-age/loot-looks/screen.mjs <folder> "full&base&large" 1600 900`: a whole battle with its real screen, won and gathered, and what the save holds after it.

## Traps

- `src/runtime/rules/catalog.js` was out of date before this; it isn't built again here.
- `scene.js`, `BattleScreen.jsx` and `battle.css` are changed by `worlds/battle-looks` and `worlds/space-combat` too. Clashes are small: both sides stay.
- The time a container is asked about again after "leave" is `AGAIN` (60 s) in `crates.js`.
