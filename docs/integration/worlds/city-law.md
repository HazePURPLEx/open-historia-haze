# City law: what a people's city does when somebody uses a weapon

State: trial, on the walkable page of the Liss' city by night. Not in the game: all worlds change in one update. No pull request. Branch `claude/project-thread-o6qh1j`, which stands on `qezx2r` (places), `ih0guh` (crowd) and `7gh6fi` (city).

## What happens

| Step | What he did | Who comes | What it costs if they get him |
| --- | --- | --- | --- |
| 0 | A weapon in his hand where somebody sees it | One guard, who asks him to put it away. 10 seconds, then step 1 | Nothing |
| 1 | A shot | 2 guards. Shops, food, club, market and board are shut for him | 100 credits |
| 2 | Somebody hurt | 4 guards, 2 drones | 500 credits, his weapons |
| 3 | Somebody killed | 6 guards, 4 drones | 5,000 credits, his weapons, 30 days in a cell |
| 4 | A guard, or three people | 8 of their best guards, 6 drones. Trains and teleporters stop | 15,000 credits, his weapons, 90 days |
| 5 | A high person attacked | 12 of the best, 8 drones | 100,000 credits, his weapons, 365 days, wanted by everybody who keeps a law |

- The worst thing counts, not the sum. A crime nobody saw or heard counts only once the body is found (60 seconds). Whoever is hurt always tells.
- He gets away by being unseen for 90 seconds, or by a train, a teleporter or the space port. Then the fine is a price on his head, as in space (`wanted.js`); he pays it at any job board.
- `H`: he puts up his hands. Nobody shoots, a guard takes him, and it costs half.
- Their weapons stun. With no health left he is caught, not dead.
- What he can't pay becomes a price on his head.
- High people have a personal shield (3,000 harm, mends 800 a second after 1.5 seconds without a hit, one hit takes at most 150 of it). Attacked, they walk into a safe house near by (1.5 m a second); two of their four guards stay between him and them, the others close in. If they reach no house, a beam takes them after 30 seconds. If one dies, the next one has the place the same day (`highOnes.js`).

Every number is on the Rules & AI page ("Crimes in the cities of other peoples") and can be changed there, also so that something never happens.

## Files

- `src/runtime/space/age/crimes.js`: what it costs, written into the save in one go (`withCrime`). `highOnes.js`: high people and who follows them. `runtime/rules/numbers.js` `CITY_LAW`.
- `src/Game/Space/made/law/`: `watch.js` (pure: who saw it, how bad it is, who comes, how it ends), `gun.js` (his weapon: the game's own from `arms/`), `drones.js`, `shield.js`, `high.js`, `look.js` (drone, shield, beam), `law.js` (puts them together), `LawScreen.jsx`.
- `doings/cityWalk.js` takes `law` as an option, `doings/CityWalk.jsx` gives it when the city has `law` (`doings/liss/city.js`). Without it a city is as before.
- Checks: `crimes.test.js`, `law.test.js` (`LAW_PLAYS=60 node --test …/law.test.js` plays attacks on a high person). `scripts/space-age/city-life/hold.mjs` buys a weapon and holds it; `crime.mjs` plays every step and photographs it.

## Keys

`1` to `9` draw a weapon and put it away, the wheel changes it, left mouse shoots, right mouse aims, `R` loads, `I` opens his equipment, `H` gives up.

## Another people's city

`law` in its `city.js`: `{ people, free: [x, z, turn], high: [{ id, name, x, z, turn, tall, houses: [[x, z]], row }], dress: { shell, hull, metal, light } }` (`dress`: how their drones look), and its high people in `highOnes.js` `HIGH`. Whom nobody has named a follower for gets one only with the owner's yes.

## Traps

- Everything a fight needs is made before he can walk (`gun.readies`, `look.js`), and stands in the scene unseen.
- A high person has to stand where guards can walk to: ask `place.edgeAt`. On the strip by the water the way to him leads round over a bridge.
- `fitted()` on the weapon's material, else it is black by night.

## Not tested

A real graphics card, a phone, Windows' shader compiler, sound by ear.

## NEXT, for whoever goes on

State: the law works in the Liss' city and is handed to the page's thread (`claude/project-thread-qezx2r`). Begin nothing in the game itself: trial, no pull request.

Open:

1. How hard it is to kill a high person was measured only in fast-forward, with the rifle, guards first and then her: a man who hits 9 times in 10 kills her in 20 of 200 plays, 8 in 10 in 2 of 200, 65 in 100 never, and he is always caught. One who never misses doesn't manage it either (0 of 200): the simulated man always does the same thing, and with quicker kills the best guards are there sooner. A person at the keys will find other ways. Nobody has tried it by hand.
2. The next First Light is called Ondrielle for now (`highOnes.js`, `HIGH.liss`); the owner may still change it.
3. A real graphics card, sound by ear, a phone.
4. With the update for all worlds: the update notice, and a wanted person's city as part of the game (today only the trial page opens it).

Another people's law and guards, in this order:

1. Their city stands on `made/doings/` with places and a crowd (`city-life.md`, `crowd.md`). The crowd's description names who their guards are (`guard` in `crowd/peoples/<people>.js`) and what they carry; without that nobody comes.
2. `law` in their `city.js`, as above. Put a high person where guards can walk to, 20 to 40 m from two doors, and name those doors in `houses` (`crowd.place.by.door` lists all doors, `bx`, `bz`).
3. `dress` for their drones' colours. Another shape is another function in `law/look.js`.
4. Their high people in `highOnes.js` `HIGH`, with who follows whom. Ask the owner first where no follower is named.
5. The numbers on the Rules & AI page are shared by all peoples. Numbers of their own are a new rule: ask first.
6. Play it: `crime.mjs` and `hold.mjs` in `scripts/space-age/city-life/` with the coordinates changed, then look at every picture.

## After the owner's first recording (2026-12-31)

- For each person killed there, guards and high people as well, the sentence is 25 years (`city-sentence`). The owner's rule: 20 to 30 years each, and the only way out is to escape. Giving up doesn't shorten it. `withCrime` gives `years` (said on the last page) and `days` (that really go by). Until an escape exists only `days` pass, and the page says so. Don't let the years pass in anybody's save before that.
- Caught, two guards walk right up to him with raised weapons; only then the last page opens (`watch.taken`, at most 8 seconds). The page stops the city, so whatever shall be seen has to happen before "over". Those nobody saw die are counted once they have him.
- Whoever can't crouch (`upright`) runs. Whoever stands in the open while shots fall tries to run again every few seconds; else hands up or wary. Whoever comes along later hears of it too. When he comes nearer than the shots they fled from, they flee from him.
- Whole models near him cost about 0.38 million triangles each. The dead are light doubles, only one of them right at his feet is whole (`near.js`, `LIES`).
- A place where he is let go or has to stand must not lie in a bed of plants: `doings.test.js` checks it.
- Shots and eyes go by what is drawn (`made/shots.js`, `made.shots().first(from, to)`): `stops.js` is for feet, most of its walls are only 1.2 m high for whoever asks with a height, and points 1 m apart step over thin ones. Never ask `solid().clear` about a shot. Leaves, water and light stop nothing, glass does. Trains and ships that go by don't stop a shot. About 0.07 ms each without a graphics card.

## The prison (2026-12-31)

Whoever has killed goes to a prison under the capital's sea (`worlds/liss-prison.js`, shapes `kitPrison.js`, places `prisonPlan.js`). Its city object is `doings/liss/prison.js`; the live part `prison/keep.js` (pure, tested) and `prison/createKeep.js` stand where a city has its law; what is on screen is `prison/KeepScreen.jsx`. `boat/Sea.jsx` swaps the places: held people begin in the prison (`heldOn` in `runtime/space/age/crimes.js`), after the lift they stand at the docks.

- The quiet way: hatch beside the great door, pumps, covered way, store (his weapons), lift. A bell, the guards behind the hatch go off, about 26 seconds nobody is there. Seen: doors shut, back in the cell, twice the guards for 30 days.
- Years pass only when he says so in his cell. After an escape the price stays for good, and guards of that people know his face within 15 metres.
- Its guards are six of the game's own Liss in armour made on their bodies (`crowd/peoples/lissGuard.js`: `GUARDS` says who, `armoured` dresses them), and the found guard of the city, who only stands at the gate. Their light doubles are `public/space-age/made/crowd-liss-guard.bin`, a file of its own: `node scripts/space-age/crowd/bakeGuard.mjs`, then `pack.mjs <folder> public/space-age/made/crowd-liss-guard.bin liss sea-liss-city-guard`. Trap: the found models have a movement "walk", the game's own people don't (they have easy, proud, brisk, …). A movement that isn't there gives no number for the step, and that person is not drawn, only their shadow.
- Whoever has him holds the rifle at the cheek, its muzzle on his eyes: the movement "covers" (`crowd/moves.js`), which only the guards' own file holds; `crowd-liss.bin` gets it when it is baked anew, until then the city's guards aim as before. After that file is made anew, delete the old copy in the folder of a page built with `build.mjs`: it isn't replaced by itself.
- The quiet way takes about one to three minutes: 55 m to the hatch, at most 120 s until the guards change, up to 45 s until they are gone, 26 s for the 86 m to the lift with the store on the way.
- A page that shows it needs `prisonCrowd` for "liss-prison" and `onDays`. `scripts/space-age/city-life/try.jsx` with `?place=liss-prison` begins in the cell.
- Bent ways are given in short pieces, else the floor has holes. Guards who walk stay light doubles (`one.plain`): the found model can only stand.
- Pictures by script: a guard's fineness changes only in pictures that are drawn. Draw several before taking one of somebody near, else he looks coarse.

NEXT: 1. join it into the city page's branch; 2. in the real game: a held person must land here, waiting must run the game's own skip; 3. by force, then with help (the plan's second and third way); 4. an escape written as an Action is built (below); after it he still counts as being on that people's world until he travels. Not tested: a real graphics card, sound by ear, a phone. (The arrest after two real killings was played through into the cell: 50 years, weapons taken.)

## An escape he writes as an Action

The owner chose on 31 December 2026 that the AI is told of his prison, only while he is held, and saw the words first. `src/runtime/space/age/prisonTold.js` has them (`prisonLine`, listed on the Rules & AI page under Space); a skip's answer then has one more field, `prisonEscape` (`gameplaySchemas.js`, `withPlayerRecords`), and `gameplay.js` frees him from that day with `withEscape`, before what happens in space over the same days is worked out. A turn that is cut short keeps the escape only where its day still belongs to it. A skip with the Earth stopped asks the AI nothing, so an escape can't be written there. Nothing reads his words.

Proof (mock AI, `scripts/demo/nativeEvents.sh` before and after): without a prison both skips send exactly the same prompt, history and format. In prison there are those sentences and `"prisonEscape": { "type": "string" }` more, and nothing else; in the skip after the escape neither is there. No real AI has been asked.
