# Fate powers in battles in space

**2 January 2027 · "Use Fate powers in space" · `claude/project-thread-9mo049`.** Built on the space battles (`c8df67f89`, `claude/project-thread-1slwja`), which hold `try/editor` `0df7aec03` and the rivals. It joins right after them.

## For the owner
In a battle you fly yourself, three kinds of power work now. In Rise to Power they are Shield (Z), Lightning (G) and Slow Time (B). You tried them on the trial page and said yes on 2 January, 17:51. On the trial page Lightning was X and Slow Time V, but in the game X changes weapons and V is first person.

## Every limit, on the Rules & AI page under the powers in space
| Rule | Words | Usual |
|---|---|---|
| `h-bubble` | With a power that shields your ship, nothing can hurt the ship you fly for {n} seconds. | 10 |
| `h-bubble-rests` | Then that power rests for {n} seconds. | 60 |
| `h-leaps` | With a power that strikes ships in a row, it leaps through up to {n} enemy ships in front of you. | 5 |
| `h-leaps-rests` | Then that power rests for {n} seconds. | 20 |
| `h-leaps-reach`, `h-leaps-next` | It reaches {n} km to the first ship, and {n} km from each ship to the next. | 3.6, 2 |
| `h-leaps-beside` | The first ship has to be within {n} degrees of where your ship points. | 29 |
| `h-leaps-harm` | It does {n} harm to each small ship, and a raider can take 30. | 45 |
| `h-leaps-large` | It does {n} harm to each large ship, and a warship can take 3,100 with its shield. | 240 |
| `h-slows` | With a power that slows time in a battle, everything but you goes {n} times slower. | 5 |
| `h-slows-lasts`, `h-slows-rests` | It lasts {n} seconds. Then that power rests for {n} seconds. | 10, 30 |

A deleted one holds nothing back. What each deletion does stands in the rule's own words.

## What changed
- `src/runtime/powerSpace.js`: three more things a power can do in space: `bubble`, `leaps`, `slows`. Picked on the power's page or given by the scenario, never known by its name; one switched off does nothing. `battlePowers(world)` gives those he has.
- `src/Game/Space/fly/battle/powers.js`: the sums. `battle.js` calls it from a few lines; his own time (`own`) and everybody else's (`dt`) are two things there now. Without such a power a battle is the same (tested).
- `src/Game/Space/made/powers/`: the bubble and the lightning, on the Fate Engine. `strike` has the options `off` and `starts` of the first-person interface.
- `BattleScreen.jsx`, `battle.css`: the keys, and the list of his powers in his ship's panel.
- `arsenal/`: the second weapons aim rightly while time is slow.
- `age/battles.js`, `rules/numbers.js`: the rules above.
- Rise to Power: its three powers have their `space` field, in the scenario, its zip, the script that makes it, and both `community` files. **The address in them holds commit `046a7e90d`: join by a merge, not a squash, or run `node scripts/community/build-index.mjs` again.**

## Tests
- Battles, weapons and powers: 116 pass. Scenario, notices, catalogue, community: pass.
- Full suite in a copy without most of `public/`: 2,074 failures, nearly all for a missing file or a language pack. Every one outside the Scene Maker was looked at; 16 that didn't say why fail the same way without this work. **Please run the full suite in a whole copy.**
- On the game's own battle screen in Chromium (`node scripts/space-age/loot-looks/screen.mjs <folder> "powers&large"` opens one with the powers): all three work, no errors.
- The AI is told nothing new: the field `space` is in none of its texts (`hisPowers.test.js`).

## Players see
Notice `2027-01-powers-in-battle`. Pictures: `/mnt/project-files/space-age/fate-powers/in-the-game/`.

## Done without asking
- The keys Z, G and B. Lightning's reach, angle and harm. The paler picture while time is slow.
- Shield covers the ship on any of its settings but Off.

## Not checked
A battle reached from a whole game in the Windows client, a real graphics card, the sound by ear.

# Next piece, waits for the owner's yes: powers against a rival's demand
Everything after commit `5c39430c3`. Not to be joined before the owner has said yes to these two rules (`rules/numbers.js` `SPACE_POWERS`):
- `h-bluff`: With a power that brings luck, whoever comes for your land or names a price always believes your bluff. Deleted, they believe it as often as anybody's.
- `h-wins`: With a power that makes peoples like you, you can win over whoever comes for your land or names a price. They turn round, and whoever wanted land offers to buy it instead. Deleted, you can't.

Built in `owners/quarrels.js` (answer `win`, `luckyBluff`, `winsOver`) and `rivals/RivalCard.jsx`. The luck holds also while he is late with the Kessari. Nothing is told to the AI. Notice `2027-01-powers-against-rivals`. Not played in the built game.
