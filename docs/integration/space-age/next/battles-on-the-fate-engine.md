# Space battles on the Fate Engine

Branch `claude/project-thread-1slwja`. Built on the engine's branch (`claude/project-thread-sd66se`) with the trial's seven commits. Trial code: not for joining before it is brought onto the new `try/editor`.

## Not asked for, first
- The Marksman of the duels holds 1.15 times what an ace does (was 1), and one shell of his does 42 (was 46). His duels were over in about 44 seconds.
- Large ships do less harm to one another: 0.22 of a shot gets through to the shield (was 0.4) and 0.3 to the bare hull (was 0.5). Equal fleets were done after about two minutes, and the brief asks for two to eight.
- Which of two sides begins its oval half a round behind the other is chance now. It was always the second, and of two equal fleets the first won 7 battles in 10.
- The guns on the Hurn's great ship: the owner's picture shows none. Two-barrelled plasma guns and small dust guns, in the ship's own iron. They only look so: they do what a warship's usual guns do.
- It fights as a warship does (weight 3). Its length, 420 metres, is the owner's.
- One more fight on the trial page: three great ships and twelve small ones of the Hurn against four Cruisers.
- Three lengths the design doesn't give, our pick: the Hurn's small fighting ship 22 metres, their cargo ship 130, their passenger ship 60. In a battle the small one is as strong as a raider.
- The same for the Liss: their small fighting ship 21 metres, cargo ship 121, passenger ship 36 (our pick). Lasers on the great ship, which the picture doesn't show; they look so only. One more fight on the trial page with their ships.
- The same for the green Liss (small fighting ship 24 metres, cargo ship 126, passenger ship 47) and the violet Liss (18, 115, 38): our lengths, our lasers on both great ships, and one fight each on the trial page. On the violet great ship the band lies on the side the picture shows, the tower on the other.
- The Liss's warp gate does nothing yet: what it can do in play hasn't been decided.

## Two old faults, looked at on 2 January
- The bar of a large ship hung as far below it as the ship is long. Mended: bar, name and frame now go by how high and wide the ship lies in the picture (`marks.js`, `sizeOf` in `scene.js`).
- A battle that never ends: fleets always came to an end, also two that have only fleet carriers and keep away from each other (24 of those by script, the longest 23 minutes, half of them under 14). It doesn't end while the player flies away from everybody and doesn't press Leave, and that is so without a fleet of their own too. How that should end would be a new rule: for the owner.
- Found beside it: the Hunter of the duels can't hit a ship that stands quite still, and circles it for ever. Not mended.

## What was made
- `src/Game/Space/made/battle/hulls.js`: one drawer for every ship of a battle. `kinds.js`: a kind of ship as one of the engine's own looks.
- `src/Game/Space/made/ships/`: a clay for ships (`clay.js`), one surface for all of them (`look.js`), the list (`index.js`), and the four ships of the Hurn (`hurn/`) of the Liss (`liss/`), the green Liss (`green-liss/`) and the violet Liss (`violet-liss/`), with the great ones' guns. The cargo and the passenger ship have no guns and are in no battle yet: they are there for the traffic.
- `src/Game/Space/fly/battle/settled.js`: a battle between any two parties that nobody flies, in the shape `bySum` gives.
- `scripts/space-age/battle-test/shots.mjs`: photographs a battle; with `ships-page.js` as its fourth argument, one ship by itself.

## What is on the engine, and what isn't
Since 2 January, 16:45: explosions, engine fire, shields, beams, sparks and shots are in `made/battle/` (moved as they were, the looks are the same), and torn plates, frames, lumps and missiles are shaped from the engine's clay (`made/ships/wreck.js`). What flies outside a battle takes the same ones: `fly/sparks.js`, `fly/shots.js` and `fly/battle/fire.js` only pass the names on.

Not on it, and why:
- Planets and sky of a battle are the flight's own, so that nothing jumps when a fight begins. The planets take their colours from the engine's ground already (`fly/places.js`).
- Human and pirate ships go through the engine's drawer but keep their own paint: they are made from the owner's files.
- The pirates' rock, its turrets, the containers and the special weapons of a ship still have their older shapes.

## Measured
- To draw, before and now: 35 calls and 1.208 million triangles in the Huge battle, both the same. In the Battle, 26 calls and 0.286 million, both the same.
- The great ship: 23,900, 15,300 or 3,350 triangles by its size on screen.
- The other three, near: 7,300 (small fighting ship), 16,200 (cargo), 11,800 (passenger).
- The Liss's four, near: 11,300 (great), 6,000 (small fighting ship), 8,800 (cargo), 11,200 (passenger).
- Green Liss, near: 22,500 (great), 7,400, 18,000 (cargo), about 19,000 (passenger). Violet Liss: 5,400, 3,300, 4,400, 2,600.
- Duels by script, 100 flights each, plain and good pilot: Hunter 80% and 81%, 99 and 98 s; Marksman 78% and 77%, 50 and 51 s; Ambusher 80% and 73%, 110 and 111 s.
- Equal fleets without a player, half of them shorter than: 218 s (3 warships and 12 small ones a side), 197 s (1 battleship, 4 Cruisers, 16), 184 s (with a fleet carrier, 48 small ones), 224 s (1 flagship and 10 more, 50 small ones), 268 s (the Huge battle's size). Before: 116 to 135 s. The shortest of 180 took 113 s, the longest 580.
- Who wins those: the first side 740 of 1,400 (3 warships and 12 small ones). But whose ships begin on the near end of their oval, which is chance, wins about two of three. A better mend would be to have both begin alike, and then the distance between the lines goes up and down and a battle takes nearly twice as long: tried, not done.
- A pilot by script in an equal fleet: 3 warships and 12 small ones a side, he wins 92% (plain) and 75% (good) against 50% without him; led by a flagship 83% and 79% against 54%. 24 battles each.

## Tested
The tests of `fly/battle`, `fly/arsenal`, `age/battles.test.js` (98), `settled.test.js` (3) and `made/ships/ships.test.js` (2) pass. The trial page ran in Chromium from a subfolder without an error.

## Not tested
A real graphics card (pictures a second), the page as it stands online, the full suite, and anything in the game itself.

## Heavy weapons, and a battle seen from above (2 January 2027, `claude/project-thread-pylt2f`, a trial)
In the engine, `src/Game/Space/made/battle/`, for any battle:
- `heavy.js`: how the giant cannon, sweeping beam, missile swarm, gravity well, drones, chain lightning, mines and tractor beam look, and torn-off pieces. `createHeavyLook(lent)` gives `heard` and `draw`; `HEAVY_VIEW` is the same for `scene.js`.
- `lines.js`, `holes.js`, `armShapes.js`: lines of light, black holes and balls of lightning, and the shapes of mines, torpedoes, darts and drones. The weapons of his own ship (`fly/arsenal/look.js`) draw with these too.
- `fromAbove.js` (`ABOVE_VIEW`: from above or behind the ship, one key) and `levelAt.js` (which way the level lies).

What they do is sums, `fly/battle/above/`, as with the Fate powers. To use them:
- From above: `createBattleScene(canvas, { …, kit: () => createKit({ arms }), view: ABOVE_VIEW })`.
- In an ordinary 3D battle: `kit: () => createKit({ arms, flat: false }), view: HEAVY_VIEW`. The weapons then reach 3 times as far and go 2.6 times as quickly, as large guns do there (`LINE`). Their harm is set for the fight from above and is strong in 3D: in one try the pirates had lost 57% after 48 seconds. Tune it before using it.
- `arms`: which ships have which. Nothing has any unless it is given there.
