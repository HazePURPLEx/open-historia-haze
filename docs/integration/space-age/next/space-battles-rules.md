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

## After jj's first flight (1 January 2027)

jj's words: more and bigger ships, the scale seems off, many ships stand still, and add a fleet carrier. "It ran super smooth so far."

- **Standing still:** large ships crept at 39 to 60 m/s beside a fighter's 600. Now warship and cruiser about 240, gunboat 330, flagship 170, and none under 20 m/s. They come in, circle each other side on, pass close and turn (`flyLarge` in `battle.js`).
- **Scale:** lengths in `battleKinds.js`: gunboat 130 m, warship 430, cruiser 480, battleship 820 (new), fleet carrier 1,050 (new), flagship 1,400; a fighter is about 18. Guns are drawn larger with the ship, more slowly than its length. The giant planet is drawn 3 times as far and as large, so it looks the same and doesn't come nearer.
- **Fleet carrier:** hull 4,200, shield 2,400, two large guns, 14 small ones, a part "Hangar bays". A side has 24 small ships out at once, and 12 more for each carrier whose bays work. With a carrier, small ships launch only from carriers. Shot-out bays stop launching; what is still aboard goes down with it. It keeps behind the line; strikers hunt it first.
- **Between large ships** 40% of the harm gets through (was 30%), since they now pass each other instead of standing in range.
- **Numbers:** 24 equal fleets of 8 warships and 40 small: without a player 33%, a plain pilot 88%, a good one 75%; 158 to 233 seconds on average. Two equal sides without a player, 100 fights each: 54, 42 and 52 won by the first side.
- **The page** has a Carrier battle and a Huge battle (over 300 ships).

Not settled: these lengths hold in a battle only. Docks, stations and the map still use `SHIP_METRES`; if jj keeps the sizes that list must follow. Other places that draw the pirates' own looks have not been looked at with the larger shapes. Speed on a real card in the Huge battle is not known.

## Room, tactics and scale (1 January 2027, 03:10)

jj's words: bigger fights are "a massive clusterfuck"; big ships shouldn't go into each other, maybe fight at a distance with smaller dogfights between; "scale is a big issue"; some ships fly into the moon.

- **The line** (`battle/line.js`, numbers in `battleKinds.js` `LINE`): large ships stand in a wall, about 4 km beside and 3 km above one another, the two walls about 10 km apart, carriers 8 km behind. Each sails an oval round its place, both fleets in step, so nobody stands still and nobody crosses. Large guns reach three times as far at large ships, and no further than before at small ones or at the player.
- **Plans** (`PLANS`), for a line of four or more, by chance and said on the screen: hold the line; send a third round the other side; shoot at one ship after another; keep fighters round the carrier.
- **Squadrons** of six share a job and a target, and hunters keep away from large ships' guns.
- **The moon** was about 400 lengths in radius, so a flagship was a quarter of that. It is 14 times as large now (`where.js`), the battle lies 17 km over it, and Saturn stands in the sky as before. This holds for every battle on the trial, not for the Earth, which is drawn at its own size.
- **The picture:** the camera stands over twice as far behind the own ship. Frames only for the chosen target, whom one aims at, four who are after the player, the lead ship and the two nearest large ones; a small sign for other large ships, a dot for small ones within 7 km.
- **Measured** (no player, 3 fights each of Carrier, Great and Huge): least distance between the middles of two large ships of a side 156 to 519 lengths (before: 9); between foes 161 and more (before: 15); nobody under 1,262 lengths over the moon; 0 to 5 of up to 30 large ships overlap in the picture at 10 seconds, 0 at 60; first hit on a small ship after 4 to 5 seconds; 89 to 229 seconds a battle. 16 equal fleets of 8 warships and 40 small: 63% won without a player, 100% by both scripted pilots.

**Not on the Fate Engine.** jj's rule says everything is. This trial grew out of the game's own flight and battle drawing. It moves before any more looks are added and before anything joins.

## Weapons, shields by side and strength (third flight, 1 January)

The owner asked for many kinds of weapons, heavy damage once a shield is down, shields that restore slowly, and strength that really matters ("swatted like a bug"). Trial code and the test page only.

- **Weapons** are rows of `src/runtime/space/weapons.js`, each with a job. A ship's `mix` says which stand on its large guns. On ships now: pulse cannon (strips shields), rail gun (waits for a broken shield, then breaks the hull), torpedo (far), point defence gun, ion cannon (slows the guns of whom it hits), great beam.
- **Shields** of large ships have four sides, twice as much in all as before. A broken side begins again 16 seconds after its last hit and grows 1% a second. A ship whose side is broken falls back once to mend.
- **Stages**: below 55% a large ship burns and pieces tear off; below 25% it is slow and shoots half as often; then it breaks up.
- **Strength**: by weight (small ship 1 to flagship 5) and by the `age` of a side. One age ahead: 4 times the harm given, a tenth taken. Two: 16 times and 0.3%. A side facing five times its strength runs after 9 seconds, except the player's own while they are there.
- **The sky**: with twice the others' small ships flying, hunters take torpedoes and go for the large ships. Before, they stayed at weak guns and the side that won the sky often lost.

Measured (scripts beside `sums.mjs`, seeds 1 and up): 50 warships against 1 warship two ages ahead lost 4 of 4, its hull untouched; 8 against 1 one age ahead lost 3 of 4; 14 against 1 one age ahead won 4 of 4. Fleets of 8 warships each: mixed weapons won 6 of 12 against the same, pulse only 0, torpedoes only 0, rail only 2, no point defence 2. From the first broken side to the end of a large ship: 8, 15 and 26 seconds (10, 50, 90 of 100). A plain Kestrel flying straight at a warship lived 14 to 19 seconds, at a battleship 12 to 14.

Page battles with nobody flying: Great 58% won of 12, Huge 88% of 8, so a little in the player's favour. Leaving gives about the same as watching; the one difference is that the player's fleet may give up at 60% lost once they have left.

For the move to the Fate Engine: the rules are sums only and move as they are. The looks here (shield flash, torn plates, shot colours) are simple ones and are made again there.

Not built: the rest of the weapons list (plan), ships that repair themselves, ages in the real game, and the real game's own screen for any of this.
