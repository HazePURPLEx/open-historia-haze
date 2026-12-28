# Dev mode

The owner, 28 December 2026: "lets just create a quick cheat mode - allows me to use any weapons - so we can test", "the cheatmode should allow me to do anything", "call it dev mode actually".

One switch: ☰, Cheats, Dev mode. It is off in every game until it is switched on, is saved with the game (`world.devMode`), and while it is on a sign, "Dev mode", stands in the top row beside Exit Game, in Space too. Pressed, the sign opens the page. There is no key for it and nothing is hidden. It isn't offered in a shared game, like the rest of Cheats.

## What it does

| | While it is on |
| --- | --- |
| Superweapons | Any of them at any star, from the first day, for nothing, ready at once. Sent to another star, it is there the same day. What it is told to do (destroy, freeze, comets, a stone, a heart, a fold) is done that day |
| Great works | Cost nothing, need no regions and no other works first, stand the same day |
| Building in Space | Ships, districts, gates: begun and finished with the same press. They cost what they cost: use Money |
| Money | His own Fortune set to any sum, up to £50tn |
| Research | "Find everything": the Science page and the whole space tree |
| Finish everything now | What was begun before it was switched on, his designed units, his workshop, his plots on the Atlas |

"Place any army or weapon" and "Take any region" open the Force Manager and Annex Regions, which were in Cheats already.

Each change is in Record of changes (You, Settings) with its Undo. Switched off, the usual rules are back and what was made stays.

## Rules and limits

On the Rules & AI page there is one line for it, the last of the numbers (`n-dev` in `src/runtime/rules/numbers.js`). Deleted there, Dev mode can't be switched on in that scenario.

These hold in Dev mode as well and are **not** on the Rules & AI page as limits of Dev mode:

1. The Earth can't be destroyed, frozen, struck, or have its heart taken; the Sun can't be folded.
2. Money is set to at most £50tn at a time.
3. One Mirror Shore a star, and it stays where it was built. One Errant Moon a star.
4. Worlds without ground can't be struck by the Long Stone, or changed by the Comet Rain or the Core Thief.
5. The Falling Legion needs a war on the Earth it can fight in, and goes into it from the Sun.
6. A great work still needs its place: a region of his, a star where people of his live, or the middle of the galaxy. There is one of each.
7. "Find everything" opens all that the discoveries open. It doesn't raise the scores on the Science page.
8. Ships, bases and expeditions that are already flying go on flying.
9. A superweapon whose own rule was deleted on the Rules & AI page isn't offered.
10. Ordinary running costs go on.
11. Undo is kept for the twelve newest changes, as everywhere.

Every other check in the game is as it was. The AI is told nothing of Dev mode, and nothing it is sent has changed.

## Not in it yet

Travelling at once, owning any place, any ship for nothing, meeting anybody, changing the date. That is the second piece.

## Code

- `src/runtime/devMode.js`: the switch. `src/runtime/devTools.js`: the presses. `src/runtime/space/age/allBuilt.js`: all that is being built in Space, finished.
- What it opens is asked where each rule stands: `space/age/weapons.js`, `space/age/works.js`, `space/age/fleets.js`. `Game/Space/useSpaceSaid.js` finishes what a press in Space began.
- `src/Game/GameUI/devMode.jsx`: the page and the sign. Tests: `src/runtime/devMode.test.js`.
