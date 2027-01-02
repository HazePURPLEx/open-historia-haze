# Space battles on the Fate Engine

Branch `claude/project-thread-1slwja`. Built on the engine's branch (`claude/project-thread-sd66se`) with the trial's seven commits. Trial code: not for joining before it is brought onto the new `try/editor`.

## Not asked for, first
- The Marksman of the duels holds 1.15 times what an ace does (was 1), and one shell of his does 42 (was 46). His duels were over in about 44 seconds.
- Which of two sides begins its oval half a round behind the other is chance now. It was always the second, and of two equal fleets the first won 7 battles in 10.
- The guns on the Hurn's great ship: the owner's picture shows none. Two-barrelled plasma guns and small dust guns, in the ship's own iron. They only look so: they do what a warship's usual guns do.
- It fights as a warship does (weight 3). Its length, 420 metres, is the owner's.
- One more fight on the trial page: three great ships against four Cruisers.

## What was made
- `src/Game/Space/made/battle/hulls.js`: one drawer for every ship of a battle. `kinds.js`: a kind of ship as one of the engine's own looks.
- `src/Game/Space/made/ships/`: a clay for ships (`clay.js`), one surface for all of them (`look.js`), the list (`index.js`), and the Hurn's great ship with its guns (`hurn/`).
- `src/Game/Space/fly/battle/settled.js`: a battle between any two parties that nobody flies, in the shape `bySum` gives.
- `scripts/space-age/battle-test/shots.mjs`: photographs a battle.

## What is still the trial's own code
Human and pirate ships go through the engine's drawer but keep their own paint. Explosions, shots, shields, sky and planet are drawn as before.

## Measured
- To draw, before and now: 35 calls and 1.208 million triangles in the Huge battle, both the same. In the Battle, 26 calls and 0.286 million, both the same.
- The great ship: 23,900, 15,300 or 3,350 triangles by its size on screen.
- Duels by script, 100 flights each, plain and good pilot: Hunter 80% and 81%, 99 and 98 s; Marksman 78% and 77%, 50 and 51 s; Ambusher 80% and 73%, 110 and 111 s.
- Equal fleets without a player: the first side won 43 and 44 of 100 (it was 75 and 66).

## Tested
The tests of `fly/battle`, `fly/arsenal`, `age/battles.test.js` (98) and `settled.test.js` (3) pass. The trial page ran in Chromium from a subfolder without an error.

## Not tested
A real graphics card (pictures a second), the page as it stands online, the full suite, and anything in the game itself.
