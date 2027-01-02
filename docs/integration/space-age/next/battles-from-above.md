# A space battle seen from above

**2 January 2027 · "Build 2D space battles" · `claude/project-thread-pylt2f`, on `5c39430c3` (battles and Fate powers). A TRIAL: nothing joins before the owner has played it and said yes.**

## For the owner
**Second version, 2 January 2027, 19:22: one battle that works in both views** (jj: battles should be changeable at any moment, and 3D has flaws with depth). V goes between above and 3D in the middle of the fight. Waits for jj's word.
- Large ships never leave the level. Small ships rise and dive up to 205 m, 290 m/s at most.
- What lies under the pointer is led and its height seen to, by the large guns, the sweeping beam (it tilts) and his small ship. The giant shell takes small ships along at any of those heights.
- In 3D: a grid with 500 m between lines, a line with a foot from each small ship to the level, and the distance to what he points at (or pointed at last).
- His own small ship, key 5, a Kestrel: 125 lengths (800 m) a second, twice the Kestrel's hull and shield (220 each), guns 2.2 times a fighter's. In 3D it goes up and down to where he points, from above by itself.

Not asked for, for jj to see: the small ship waits aboard until he takes it, and flies back aboard when he leaves it; at most two small ships start going for it while it has that many after it already; a gravity well drags it but doesn't stall it. Without these it was down within 20 seconds.

Built as `made/battle/depth.js` (grid and lines, for any view), `kit.pointed`, `createKit({ own: true })`. The 3D battles in the game are unchanged: two fights without a kit came out the same to the last digit.

It is the same fight as in 3D: same ships, shields, parts, engine and way of giving up. Height and long distances are solved like this: everything flies on one level, the sides start 4 km apart instead of up to 9.6, and large ships go and turn quicker. V changes between above and behind the ship in the same battle.

## Not asked for
- Your squad fights to its last ship. If the ship you fly is lost, you go over to the next one.
- The pirates have three of the eight heavy weapons too: their flagship the gravity well, warships the missile swarm, gunboats the mines.
- Pieces of old wrecks float about at the start, so the tractor beam has something to throw.
- Ships of different sides that ram each other hard are both hurt.
- Nobody can go further than 7 km from the middle.
- A small ship near the pointer is led by your main guns, so you can hit it.

## Every new rule and number
Distances in km, harm as the battle counts it. For size: a warship's hull holds 2,200, a cruiser's 3,000, a battleship's 4,600.

| Rule | Words |
|---|---|
| Speed | Large ships go 2.4 times as fast as in the 3D battle and turn 3.6 times as quickly. |
| Ordinary guns | Large ships' guns reach 15% further and shoot 15% quicker. Of their harm 13% gets through to a large ship's shield and 18% to its bare hull (3D: 22% and 30%), because from so near nearly every shot hits. |
| Pushing | A hit throws a ship aside: the harder the hit and the shorter the ship, the further. |
| Breaking | A part that is shot out flies off. A large ship with a quarter of its hull left loses its bow or a strip of its side, with the guns on it. One that is destroyed breaks in two. |
| Ramming | Two sides' ships that meet faster than 350 m a second hurt each other, the longer one less. |
| Giant cannon | Every 12 seconds, after warming for 1.4. Harm 1,100, half as much again on a bare hull. Goes through small ships, stops at a large one. |
| Sweeping beam | Every 10 seconds, burns for 2.8. Harm 330 a second to each ship in it. Reaches 4.1 km. Also destroys missiles, mines and drones. |
| Missile swarm | Every 9 seconds, 20 missiles, harm 26 each. Reaches 4.5 km. Small guns can shoot them down. |
| Gravity well | Every 16 seconds, lasts 4.5. Pulls enemies, wreckage and enemy shots from 2.4 km. Bursts at the end: harm up to 90 within 1 km. |
| Attack drones | Every 18 seconds, six for 20 seconds. Each shoots about 3 times a second, harm 5. |
| Chain lightning | Every 6 seconds, up to five ships, harm 90 to the first and a fifth less for each next one, twice as much to shields. For 3 seconds a large ship's guns shoot at about a third of their pace, and a small ship is stopped for 2. |
| Mines | Every 8 seconds, five behind the ship, for 45 seconds. Hunt from 830 m. Harm up to 50 each within 350 m. |
| Tractor beam | Takes hold of wreckage within 3.3 km. Thrown, a piece 130 m across does 240, a larger one more in proportion. Rests 1.5 seconds. |

Giving up is unchanged: the pirates run once 60% of their strength is lost.

## How it is built
- On the Fate Engine, `src/Game/Space/made/battle/`: how all of it looks, and the view from above. How to use it elsewhere, also in an ordinary 3D battle: `battles-on-the-fate-engine.md`, last section.
- The sums, `src/Game/Space/fly/battle/above/`: `numbers.js`, `kit.js` (the way in), `sail.js` (movement), `heavy.js` (the eight weapons), `junk.js` (wreckage).
- `battle.js` and `scene.js` take an optional `kit` and `view`. Without them a fight is exactly as before: two fights gave the same result to the last digit on `5c39430c3` and here.
- Weapons are rows of `WEAPONS`, their numbers `HEAVY_ARMS` in `weapons.js`. No normal ship carries one. Nothing is told to the AI.
- No new shaders: the hole, lines, lightning and beams are the ones there were.
- The page: `node scripts/space-age/battle-above/build.mjs [folder]`.

## Checked
- All tests of battles, weapons and space sums, and ten new ones for this.
- Ten test fights of four ships against 29 pirates, as the page has them: simply flown, 5 of 5 won in 2 to 3 minutes; left alone, 3 of 5 won, all in 2½ to 5 minutes.
- The page in Chromium with real keys and buttons; a whole fight to its end sheet and "Fight again". Drawn in software it is quicker from above than the 3D battle page, and slower from behind.

## Not checked
A real graphics card, sound by ear, the full test suite, whether the difficulty feels right to a person.

## Before it could join
The owner's yes to the rules above, the numbers on the Rules & AI page, a way into it from the game's own battles, a notice and pictures.
