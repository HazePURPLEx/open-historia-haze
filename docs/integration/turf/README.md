# The criminal path (S-2)

**25 December 2026 · Claude B · `feature/turf`.** Built on `fix/his-map` (B-125), which stands on `try/editor` (`bc5a52b40`).

## For the owner

**All five steps can be played: turf on the map, the gangs, dealers, rackets and the girls.**

- **Turf** is a button on the Political map once the United Kingdom is open. London is cut into its 33 boroughs, each in the colour of whoever holds it. Yours are gold.
- **Seven made-up gangs** hold it, each with a boss, men and streets.
- **Press a borough** to fight for it or buy it. You see the days or the price before you say yes.
- **Underworld**, a new page in Power, has every gang. Take one over, buy it out, or join with it.
- **In a borough you hold,** opened on that page, you hire dealers, set up rackets and open an escort house.
- It's open whichever life you live. The streets and the wars go on the Warlord's Ledger.

![](turf.jpg)

![On a phone](phone.jpg)

**The rules, all of them. None is hidden:**

1. A fight you start is always won. It takes twice their men divided by yours, in days, and at least one. One fight follows another.
2. You fight as five men. The men of every borough you hold, and of every gang that stands with you, are added.
3. A borough costs a year of what it brings. Your cash goes first, then your bank.
4. A borough pays you in cash from the day it's yours.
5. A gang you join with keeps its streets and pays you nothing.
6. Gangs never take streets back by a rule of the game. Only the story can, as with turf today.
7. One dealer of each drug to a borough. He costs a month of what he brings, once: his first drugs. Drugs and prices are the black market's.
8. One racket of each kind to a borough: protection, card rooms, loans, smuggling, stolen cars. Each brings a quarter to two fifths of what the borough does, and costs three months of that.
9. One house to a borough, £20,000, room for six women. Each earns £12,000 a month and keeps £7,200; £4,800 is yours. They're 21 or over and asked to work there. Each has a day she means to stop, shown before you take her on, and on that day she goes.
10. What runs in a borough pays only while you hold it. No police, no other downsides.
11. An Action of yours that takes a borough happens as you wrote it. It doesn't wait for any of this.

## What changed

- `src/runtime/turf/areas.js`: the boroughs, the gangs and their figures. `ground.js`: who holds what, and what he does about it.
- `src/runtime/turf/trade.js`: dealers, rackets, the house. `StreetPart.jsx`: their part of the page.
- What he holds is still `character.turf`; a piece that is a whole borough has an `area`. Beside it only `world.gangs` is new: how gangs stand with him, his fights, and what he runs. It is empty till he does something, so old saves need nothing.
- `gameplay.js`: fights won are settled just before turf pays. `warlordsLedger.js`: a borough pays from the day it became his, boroughs that are simply his share one line, and a skip can add a borough (and nothing else) to his ledger.
- `PoliticalMap/turfOver.js`: the drawing. A borough is the ground nearest its middle, inside London's own outline, so its borders are close but not exact.

## Tests

- 128 tests around it pass, 12 of them new. Two seven-day skips with the pretend AI, with a borough, a dealer, a racket, a house and a fight: the fight was won on its day and everything paid. Built, and played in the game at 1366 by 768 and at 390 by 844. Not the full suite.
- **AI requests:** none new. **What a skip sends:** nothing more till he has turf or a gang at war or with him. The first skip with everything above running: 97,717 characters, where it was 96,535 without: 1,182 more. The next: 1,118 more. Twelve boroughs, a war and an ally: about 1,220. What he runs is one line of about 150 at first.
- **Saves:** nothing in a save is changed or taken away.

## Players see

The notice `2026-12-turf-and-gangs`, a big one with a look of its own (`TheStreets.jsx`): London's boroughs turning to brass.

![](notice.jpg)

## Open

- **London only.** Another city is a list like London's in `areas.js`.
- The gangs' names and bosses, and every figure, are mine, for the owner to change.
- He can't yet meet a boss, a dealer or a woman from the house as a person on his cards.
- The Advisor can take a borough for him, but can't hire dealers or open a house: those are on the page.
