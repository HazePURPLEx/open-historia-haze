# Space battles: the rules of a fight

**1 January 2027 · the thread "Plan space combat and the opening battle" · `claude/project-thread-ilgm1s`.** Built on `try/editor` `8dfee8c20`. A trial: nothing of it is in the test version.

## For the owner
One strong pilot is now a real fight. A great battle lasts some minutes and no longer ends when one ship falls. You can shoot out a ship's engines, shield and guns. What you do in a battle changes who wins it. All rules and numbers stand in the plan "Space combat and the opening battle".

## What changed
- `src/runtime/space/battleKinds.js`: the kind `ace`; the numbers `PARTS`, `WILL`, `ROLES`, `ACES`; `FIGHT.line`.
- `src/Game/Space/fly/battle/parts.js`, `will.js`, `aces.js`: new, sums only.
- `battle.js`: uses them. All ships move first and then all shoot: before, the first side in the list won 57 of 60 equal fights of small ships. `leave` and `playOut`: he leaves, and the battle is fought to its end without a picture.
- `scene.js`, `marks.js`: a burst where a part goes, and the parts marked on the ship he has chosen.
- `BattleScreen.jsx`: "They have lost too many, and the rest are running" no longer names a lead ship that may still fly.
- `scripts/space-age/battle-test`: the page to fly it, and `sums.mjs`, which flies each fight many times by script.

## Tests
- `node --test` on the battle, flight, arsenal, space and age battle tests, no gradients and the interface catalog: 242 passed, 0 failed. The full suite was not run.
- `node scripts/space-age/battle-test/sums.mjs . 24`: duels won 71% to 100%, his shield down to 6% to 46% on average. Equal fleets, without him, with a plain pilot, with a good one: 46, 96, 100% (3 warships and 12 small a side); 56, 81, 94% (8 and 40, 16 battles); 42, 42, 83% (20 and 80).
- AI requests: nothing is told to the AI.

## Players see
Nothing yet. Before it joins: the numbers on the Rules & AI page, an update notice, and pictures.

## Open
- Not seen on a real graphics card, and not flown by a person. Whether it is fun, and the sound, only the owner can say.
- The sum behind "How would it go?" (`bySum`) still uses the old worth: raiders alone are weaker against a warship than it says. To be replaced by the real fight.
- The game's battle screen doesn't yet say when a part goes, or offer "Leave it to the fleet"; the test page does.
- Two aces at once beat the scripted pilots nearly always.
