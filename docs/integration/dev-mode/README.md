# Dev mode

The owner, 28 December 2026: "lets just create a quick cheat mode - allows me to use any weapons - so we can test", "the cheatmode should allow me to do anything", "call it dev mode actually".

One switch: ☰, Cheats, Dev mode. It is off in every game until it is switched on, is saved with the game (`world.devMode`), and while it is on a sign, "Dev mode", stands in the top row beside Exit Game, in Space too. Pressed, the sign opens the page. There is no key for it and nothing is hidden. It isn't offered in a shared game, like the rest of Cheats.

## What it does

| | While it is on |
| --- | --- |
| Superweapons | Any of them at any star, from the first day, for nothing, ready at once. Sent to another star, it is there the same day. What it is told to do (destroy, freeze, comets, a stone, a heart, a fold) is done that day |
| Great works | Cost nothing, need no regions and no other works first, stand the same day |
| Ships | Every kind, from the first day, for nothing: no metal, no fuel, no research, nothing to keep them. Up to 1,000 an order |
| Travel | Every road takes no time: fleets, missions, supplies, and he himself, who needs no ship. New bases need no research first |
| Building in Space | Districts, bases, gates: begun and finished with the same press. They cost what they cost: use Money |
| Worlds | A colony of 1,000 people on any world of any star he can see on the star map, on the best ground still free there |
| The galaxy | Any region, or all that are left: his, and full of people |
| Places on the Earth | A room, a warehouse, a tower or an island, for nothing, where he clicks the map (`placeProperty.js`). Any plot on the Atlas is free, and what he builds on it stands at once |
| People | Opens the People screen's own form for somebody new, with every check it has |
| Money | His own Fortune set to any sum, up to £1,000tn |
| The date | Any date from the year 1 to 9999. "Back to …" puts the old one back as long as no time has passed |
| Research | "Find everything": the Science page and the whole space tree |
| Finish everything now | What was begun before it was switched on, his designed units, his workshop |

"Place any army or weapon" and "Take any region" open the Force Manager and Annex Regions, which were in Cheats already.

Each change is in Record of changes (You, Settings) with its Undo, but for the date, which is kept in the game's own document and is put back on the page itself. Switched off, the usual rules are back and what was made stays.

## Rules and limits

On the Rules & AI page there is one line for it, the last of the numbers (`n-dev` in `src/runtime/rules/numbers.js`). Deleted there, Dev mode can't be switched on in that scenario.

These hold in Dev mode as well and are **not** on the Rules & AI page as limits of Dev mode:

1. The Earth can't be destroyed, frozen, struck, or have its heart taken; the Sun can't be folded.
2. Money is set to at most £1,000tn. The game counts in ordinary computer numbers: to the pound up to nine times that, and what he earns on top must fit too.
3. One Mirror Shore a star, and it stays where it was built. One Errant Moon a star.
4. Worlds without ground can't be struck by the Long Stone, or changed by the Comet Rain or the Core Thief.
5. The Falling Legion needs a war on the Earth it can fight in, and goes into it from the Sun.
6. A great work still needs its place: a region of his, a star where people of his live, or the middle of the galaxy. There is one of each.
7. "Find everything" opens all that the discoveries open. It doesn't raise the scores on the Science page.
8. What set off before it was switched on goes on as it was. While he is on such a journey himself, he can't set off again.
9. The days a changed date skips aren't played: nothing grows, happens or is paid in them. Back at an earlier date, what was made or found later isn't there yet. It can't be changed while he has the Earth stopped from space.
10. There is one flagship. A fleet still needs the right ship for its order (an Ark to carry people).
11. People sent to a colony from the Earth land the next day. A fleet that goes to and fro (people, trade) still stays a few days in port at each end.
12. A superweapon whose own rule was deleted on the Rules & AI page isn't offered.
13. Ordinary running costs go on, but for ships.
14. Undo is kept for the twelve newest changes, as everywhere.

Every other check in the game is as it was. The AI is told nothing of Dev mode. What it was told already (what ships cost, how long a road takes) is said as it now is.

## Code

- `src/runtime/devMode.js`: the switch. `src/runtime/devTools.js`: the presses, the date too (`withDate`). `src/runtime/space/age/allBuilt.js`: all that is being built in Space, finished.
- What it opens is asked where each rule stands: `space/age/weapons.js`, `space/age/works.js`, `space/age/fleets.js`, `space/age/roads.js`, `space/age/him.js`, `space/program.js` and `plots.js`. `Game/Space/useSpaceSaid.js` finishes what a press in Space began.
- `src/Game/GameUI/devMode.jsx`: the page and the sign. Tests: `src/runtime/devMode.test.js`.

## Tested

A new game in Chromium, 1 January 2016, with the pretend AI: two colonies on Mars, he himself there and home, one region and then all of them, £1,000tn, an island home, somebody new, an Ark to Pluto and people to Sirius the same day, a plot in London bought and built on. A month skipped in 2016, in 2090 and in 1950, and in 2016 with the whole galaxy. After Undo of the 2016 and 2090 skips, and the date put back, none of the 125 parts of the save differed. "Dev mode" stood in none of the requests to the AI.

Not tried: years of play after a changed date, other real AIs, the Windows client.
