# The criminal path (S-2)

**25 December 2026 · Claude B · `feature/turf`.** Built on `fix/his-map` (B-125), which stands on `try/editor` (`bc5a52b40`).

## For the owner

**Steps 1 and 2 can be played: turf on the map, and the gangs.**

- **Turf** is a button on the Political map once the United Kingdom is open. London is cut into its 33 boroughs, each in the colour of whoever holds it. Yours are gold.
- **Seven made-up gangs** hold it, each with a boss, men and streets.
- **Press a borough** to fight for it or buy it. You see the days or the price before you say yes.
- **Underworld**, a new page in Power, has every gang. Take one over, buy it out, or join with it.
- It's open whichever life you live, and it all goes on the Warlord's Ledger.

![](turf.jpg)

**The rules, all of them. None is hidden:**

1. A fight you start is always won. It takes twice their men divided by yours, in days, and at least one. One fight follows another.
2. You fight as five men. The men of every borough you hold, and of every gang that stands with you, are added.
3. A borough costs a year of what it brings. Your cash goes first, then your bank.
4. A borough pays you in cash from the day it's yours.
5. A gang you join with keeps its streets and pays you nothing.
6. Gangs never take streets back by a rule of the game. Only the story can, as with turf today.
7. An Action of yours that takes a borough happens as you wrote it. It doesn't wait for any of this.

## What changed

- `src/runtime/turf/areas.js`: the boroughs, the gangs and their figures. `ground.js`: who holds what, and what he does about it.
- What he holds is still `character.turf`; a piece that is a whole borough has an `area`. Beside it only `world.gangs` is new: how gangs stand with him, and his fights. It is empty till he does something, so old saves need nothing.
- `gameplay.js`: fights won are settled just before turf pays. `warlordsLedger.js`: a borough pays from the day it became his, boroughs that are simply his share one line, and a skip can add a borough (and nothing else) to his ledger.
- `PoliticalMap/turfOver.js`: the drawing. A borough is the ground nearest its middle, inside London's own outline, so its borders are close but not exact.

## Tests

- 80 tests around it pass, 8 of them new, and the ledger's own. Two seven-day skips with the pretend AI: the fight was won on its day and paid from that day. Built, and looked at in the game at 1366 by 768. Not the full suite.
- **AI requests:** none new. **What a skip sends:** nothing more till he has turf or a gang at war or with him. One borough: 714 characters, where one piece of turf was 651 before. A first fight with nothing else on the ledger: 985. Twelve boroughs and a war: 1,110; an ally with it, 1,217. The Advisor: 309 to 813.
- **Saves:** nothing in a save is changed or taken away.

## Players see

The notice `2026-12-turf-and-gangs`. It is a small one for now: when the whole path is in, it should be a big one with a look of its own.

## Open

- **London only.** Another city is a list like London's in `areas.js`.
- The gangs' names and bosses, and every figure, are mine, for the owner to change.
- He can't yet meet a boss as a person on his cards.
