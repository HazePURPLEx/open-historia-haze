# The space age: the record, the money, ships and fleets (jobs 140 and 142)

**27 December 2026 · Helper One · `claude/project-thread-dikidj`.** Built on `space/age`, with the tree (`0458d10b0`) merged in.

## For the owner
With the Orbital Dock found, the Space screen has **Your fleets**. You buy ships there (six kinds, one of them a flagship of your own), put them into fleets with a name, a colour and somebody you know to lead them, and give each fleet one order: go somewhere, trade, carry people, make a world green, fight, guard a country, stand over one, or come home. It goes on with that by itself. Before you press, the page says the day it gets there, how long there and back takes and what it brings; an order it can't take says why on its button.

![The fleets](page-fleets.webp)
![The yard](page-yard.webp)
![At 1366 by 768](page-fleet-1366.webp)

## What changed
- `age/record.js`, `age/settle.js`, `age/money.js`, `age/parts.js`: the one record, worked out day by day, its money in whole pence. A game with nothing in it has no such record.
- `age/carry.js`: a base of today becomes a colony without paying less the day after. **Nothing calls it yet: that is 144's.**
- `age/fleets.js`, `age/roads.js`, `age/people.js`, `orbits.js`: ships, orders, how long a road takes with each engine, and who can lead.
- `Game/Space/Fleets.jsx`, `fleets.css`, `SpaceScreen.jsx`, `OverviewCard.jsx`: the page, its button (shown only once he has a dock, a ship or a fleet), and its rows under "What you have" and "What has happened". A ship not found yet opens the tree at its technology.
- The notice `2026-12-space-age`: a second page, "Ships and fleets".

## For the jobs that come next
- **144:** call `readyToCarry` and `withCarried`; take in the people a fleet brings (`coming`); its laboratories and shipyard and port plots are what `yardsOf` and trade look for.
- **145:** `shipsAt` with the order green says how many Builders are at a world.
- **146:** `fleetsOver(world, country, date)`. Fighting and guarding only put the fleet there today; what follows from it is 146.
- **143:** `fleetAt(world, id, date)` gives from, to and how far. The fleets aren't drawn in the sky yet.
- **149:** `lightYears` in `roads.js` is a stand-in to be filled from the checked stars.
- In `parts.js` the tree stands before the fleets, so an engine found that day counts that day. A test holds it.

## Picks he may want otherwise
- Prices, loads and what a trip earns are first guesses. **Trade grows big:** 1,200 Freighters with a Torch Engine bring about £900bn a year. Nothing holds it back.
- A fleet with a better engine found on the way is fetched on faster, never slower.
- If he can't pay, new ships wait. Nothing he has stops or is lost.

## Tests
- `age.test.js`, `fleets.test.js` and the tests near them (space, the page, Science, notices, strings): 229 pass, none fail. The full suite was not run on this merged branch.
- A year in one skip, in 365 and in odd pieces gives the same record and the same money.
- Forty fleets over ten years: 1.2 to 2 seconds. A very big game adds about 163 KB to the save; the plan said 110.
- Played with a pretend AI: three Freighters bought, an order given, a skip of three months. The fleet had been to Mars and was on its way back, the money had moved, and the events card said so.
- **What the AI is sent:** nothing new. The requests of that skip hold no ship, fleet or colony of his.
- Looked at at 1920 by 1080 and 1366 by 768, and the notice at phone width too.

![The notice](notice-fleets.webp)

## Open
- An order to carry help to a country has no button yet.
- Not tried on a real AI, nor on a real PC's speed.
