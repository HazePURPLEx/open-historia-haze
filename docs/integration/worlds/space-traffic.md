# Ships that travel about the peoples' home worlds

**2026-12-31 · Worlds team (Claude) · branch `claude/project-thread-vi8kii`, from `try/editor`.**

## What it is
Freighters that dock and leave, ferries to the ground, liners, small private craft, guards on their rounds and police that come over to look at a stranger, at the homes of the nine great peoples the player has met. Dead worlds have none. It is only there to be seen: nothing is saved, nothing is told to the AI, nobody trades, and shots go through these ships.

## How it is made
One system in `src/Game/Space/fly/traffic/`; a people is a block of data.

| File | What |
| --- | --- |
| `peoples.js` | The data: `PEOPLES` (which ship does what, how many, how fast, colours), `REACH` (each ship's half size), `CALLINGS` (how busy a kind of place is), `travelAt(rows, place)` |
| `lanes.js` | The paths, and `fitted`: picks starting times so that no two ships come near each other. Everything repeats after 720 s |
| `plan.js` | Turns the data into ships at one place: `planOf`, `shipsOf`. Knows the station, its berths, the ground and a door |
| `police.js` | The one ship that leaves its round and comes over. Worked out live |
| `index.js` | Draws it: `createTravels` |
| `here.js` | Whether anything travels at the place he comes to |

Ships are files in `public/space-age/fleet-ships/`, made by `scripts/space-age/traffic/ships/*.py`. A people's files are only loaded at its home.

**A colony:** add rows `{ place, owner: "other:liss", calling, folk }` to the list in `here.js`. **A portal:** give its row a `door` (`{ at, forward }`, `at` in halves of the world's width); ships that call then come out of it and go into it, and `doorAt(seconds)` of what `createTravels` made gives `{ open: 0..1, way: 1 out / -1 in }` for its doors.

**What a flight does** (`does` in `peoples.js`): `call` (a freighter docks), `hop` (a ferry to the ground), `errand` and `visit` (small craft to the quay and the station), `giant`, `roam` and `beat` (rounds; the police come out of `beat`), `road` (a stream of lights both ways, from beyond one bend of the world to beyond the other; `every`: how far apart) and `greet` (those that come by him in his first ten seconds, and every three minutes after: `broad` across his bow, `under` his keel, `beside` him). `greet` begins at a fixed second and is never moved by `fitted`.

**Dark peoples:** `fill` in a people's data is light from where he looks, as if their ships were lit by lamps. The others have none.

## Tools
- `PLAYWRIGHT=<path> node scripts/space-age/traffic/shoot.mjs <out> <list.json> [pattern]`: pictures and films of an arrival. `sheet.mjs`: one ship by itself.
- `node --test src/Game/Space/fly/traffic/traffic.test.js`: no ship meets another, the ground, the station or the guards' rounds, for every people.

## Traps
- A ship longer than its row in `REACH` can touch others: the test compares the files with the rows.
- A new flight in a people's data must leave room for the rest: when `fitted` finds no free time, the test fails.
- The Ouranth have no quay, on purpose: nothing docks there.
- A sheet that is seen from both sides needs a thickness (`THIN` in `hullwork.py`), in the lengths of its own ship, or its two sides flicker through each other.
- A large flat face covered at its corners is drawn dark all over: how open it lies is only known at its corners. Cut it into pieces (`beam`, `crate` in `plain.py`).
- `sheet.mjs` draws its first picture with the shape for far off: give it one to throw away.

## The dark cloud over some stations
It is the Maw, one of the wonders (`fly/wonder/index.js`, `maw`; `docs/integration/space-age/next/wonders.md`). Looked up, nothing changed.
- Meant: that it comes at all. A cloud gathers about 2,500 lengths ahead of him 6 s after he arrives and stays about 95 s, then again after 70 s.
- Not thought of, as far as the code and its notes show: that somebody lives there. Which star has one is fixed by dice (`livesAt`, 22 in 100 stars). Neither the dice nor the place of the cloud ask for a home world or a station, and no note or test speaks of it.
- It falls on four of the nine peoples' homes: Hurn, Kessari, Velune and Naiun. There the way he looks on arrival is the way to the station, so the cloud lies over it from about 8 to 14 s after he arrives. That was so before there were ships.
- Ways to mend it, for the owner to choose: none at home worlds of peoples, or the cloud gathers to the side of station and quay.

## Measured
The three freighters that were made again for close up have 87,000 (Ordin), 97,000 (Liss) and 98,000 (green Liss) triangles from close by, before 17,000, 16,000 and 53,000; under 200 points on the screen the game draws its own lighter shape, far off 2,600 to 6,000. The whole picture on arrival stays at 65 to 100 draw calls, with 0.5 to 1.25 million triangles there.
Moving all ships: 0.1 to 0.2 ms a picture in the middle, 1 to 2.3 ms in the slowest of a hundred (Liss and Thrum, without a graphics card). The whole picture on arrival takes 60 to 80 draw calls and 0.3 to 1.1 million triangles. Finding times for all ships takes up to 0.3 s, in small pieces between two pictures.

## Not tried
A real graphics card, a Windows PC, a phone, and the finished built game.

## Next
- The Liss' portal, once its place is written down on that thread's branch.
- Colonies, once the plan for them is agreed.

## The second look at the ships (31 December, Liss and Hurn first)

The ships had to get better before the traffic goes into the main game. Waits for the owner's yes to the direction; the other seven peoples follow after it.

- Made by `scripts/space-age/traffic/ships/liss_fleet.py` (great, carrier, watch, ferry, ray, pearl, quay) and `hurn_fleet.py` (great, hauler, warden, hall, spark), in metres. `python3 <file> public/space-age/fleet-ships <which>`. The Hurn's quay still comes from `hurn.py`; what that one, `liss.py`, `liss.mjs` and `liss_carrier.py` have of the ships is no longer used.
- Parts to build another people with: `petal` (a plate bent round a body, with a strip let into it, windows and hatches), `core` and `bits` (machines within), `rows_of_windows`, `turbine`, `lens`, `jump_ring`, `capsule`; in iron `strakes`, `spike`, `banner`, `crucible`, `keep`, `crown`. The Hurn use the Liss' parts in other materials.
- `seams` in a ship's table (battle/models.js): how deep its painted seams are. Below .2 there is also less dirt, for a clean hull: 0 looks like plastic, .3 like stone.
- On arrival a ship of 400 m passes about 135 to 155 lengths off (`far` in plan.js), with two of the watch above it and nearer (`along`). Whoever would come too near another is left out without a word (lanes.js `fitted`), so the test looks whether all that greet are there. Nearer it looks like a toy. At a small world the ring of the station's guards is close: 10 lengths higher than he is and no more, or it cuts through it.
- Triangles from close by: great freighters 123,000 (Liss) and 116,000 (Hurn), traders about 60,000, watch and ferries 36,000 to 40,000, small ones 17,000 to 25,000, the Liss' quay 117,000. The whole picture on arrival: 0.9 to 1.5 million, 75 to 81 draw calls; close to the Hurn's quay 2.0 million. Not measured on a real graphics card.
- shoot.mjs takes each picture twice: the first is still drawn in the shape of a smaller one, and windows run together.
- The Liss' quay: at each berth a ship slides into a hoop. The narrowest gap beside a trader is 4.7 m, a ferry 7.8 m (every triangle of the quay held against the outline of the ship); a wider ship needs a wider hoop.
