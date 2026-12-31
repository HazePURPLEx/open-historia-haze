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
- A large flat face covered at its corners is drawn dark all over: how open it lies is only known at its corners. Cut it into pieces (`clad` in `hullwork.py`).
- `sheet.mjs` draws its first picture with the shape for far off: give it one to throw away.

## Ships put together out of the owner's models (31 December, evening)
The owner turned down the ships built by hand. Thrum, Ordin, Velune and Naiun are now cut, stretched and joined out of the models the game already has (`grown`, `dreadwing`, `exotic`, `patrol`, `glasswing`, `leviathan`), docks too.
- `scripts/space-age/traffic/ships/found.py` is the kit (cut, bend, mirror, shut a hole, join, one sheet of pictures, a dock); `thrum_found.py`, `ordin_found.py`, `velune_found.py` and `naiun_found.py` use it: `python3 <file> [name ...]`.
- Every ship made this way is named in `JOINED` in `src/Game/Space/ships/fleetShips.js`, or it is drawn without its pictures.
- After a change of size: its row in `REACH`, then the traffic tests, then look at a ship lying at each berth.
- Still built by hand: Liss, green Liss, Hurn, Ouranth, Kessari. The old makers of the four (`*_fleet.py`) are no longer used and go when the rest is done.
- The line about each people's ships in the update notice still describes the old ones.

## The dark cloud over some stations
It is the Maw, one of the wonders (`fly/wonder/index.js`, `maw`; `docs/integration/space-age/next/wonders.md`). Looked up, nothing changed.
- Meant: that it comes at all. A cloud gathers about 2,500 lengths ahead of him 6 s after he arrives and stays about 95 s, then again after 70 s.
- Not thought of, as far as the code and its notes show: that somebody lives there. Which star has one is fixed by dice (`livesAt`, 22 in 100 stars). Neither the dice nor the place of the cloud ask for a home world or a station, and no note or test speaks of it.
- It falls on four of the nine peoples' homes: Hurn, Kessari, Velune and Naiun. There the way he looks on arrival is the way to the station, so the cloud lies over it from about 8 to 14 s after he arrives. That was so before there were ships.
- Ways to mend it, for the owner to choose: none at home worlds of peoples, or the cloud gathers to the side of station and quay.

## Measured
Moving all ships: 0.1 to 0.2 ms a picture in the middle, 1 to 2.3 ms in the slowest of a hundred (Liss and Thrum, without a graphics card). What the ships cost to draw is at the end of this page. Finding times for all ships takes up to 0.3 s, in small pieces between two pictures.

## Not tried
A real graphics card, a Windows PC, a phone, and the finished built game.

## Next
- The Liss' portal, once its place is written down on that thread's branch.
- Colonies, once the plan for them is agreed.

## The second look at the ships (31 December)

The ships had to get better before the traffic goes into the main game. The owner said yes to the direction with the Liss and the Hurn; the other seven peoples were made anew after them.

- One file for each people in `scripts/space-age/traffic/ships/`: `liss_fleet.py`, `hurn_fleet.py`, `velune_fleet.py`, `ouranth_fleet.py`, `thrum_fleet.py`, `kessari_fleet.py`, `ordin_fleet.py`, `naiun_fleet.py`, `green_fleet.py`. All in metres; `python3 <file> public/space-age/fleet-ships <which>`. The table at the end of each says how long a ship is, where its engines burn and which lights it has. The Hurn's quay still comes from `hurn.py`.
- Each people has a shape of its own. Velune: wings of coloured glass over a dark keel. Ouranth: tall carved stone round a small sun. Thrum: plates, claws and what they carry in them. Kessari: turbine wheels, copper hoods, windows like bent blades (no domes, towers or crescents: they looked like a building from Earth). Ordin: arrow slabs, an abacus, twisted floors. Naiun: a shell in chambers, arms ahead. Green Liss: a bell in tiers, a woven basket with pearls, a ribbed shell, a round body full of lances. Liss: long white plates, ribbed shells for cargo, a lobed hem behind the hoop.
- A ship must also be right from 50 metres: `shoot.mjs` with a job `beside` a ship. What helps there: small windows in rows with a frame, thin seams and sills, dull and uneven colours, small lights. What spoils it: large glowing dots, strong plain colours, large smooth faces.
- A new ship needs three things: its row in the table, its name in `TRAVELLERS` (`ships/fleetShips.js`), and how far it reaches in `REACH` (`fly/traffic/peoples.js`). The traffic test holds the last against the file.
- On arrival a ship of 400 m passes about 135 to 155 lengths off (`far` in plan.js), with two of the watch above it and nearer (`along`). Whoever would come too near another is left out without a word (lanes.js `fitted`), so the test looks whether all that greet are there. Nearer it looks like a toy. At a small world the ring of the station's guards is close: 10 lengths higher than he is and no more, or it cuts through it. Taller and wider great ships let the watch come nearer to them.
- `seams` in a ship's table (battle/models.js): how deep its painted seams are. Below .2 there is also less dirt, for a clean hull: 0 looks like plastic, .3 like stone.
- Traps in the kit: a face whose corners run the wrong way round is black; a sheet seen from both sides flickers when it is thinner than about a tenth of what holds it (`hullwork.THIN`); a function made in a loop must take the loop's numbers as its own defaults.
- Triangles from close by: great ships 116,000 to 290,000 (one or two at a time), traders 60,000 to 90,000, passengers 14,000 to 87,000, watch 34,000 to 52,000, small ones 5,000 to 57,000, quays 56,000 to 262,000; from afar 1,000 to 14,000. The whole picture on arrival: 0.5 to 1.8 million triangles, 63 to 81 draw calls; close to a quay up to 2.0 million and 108. Not measured on a real graphics card.
- `shoot.mjs` takes each picture twice: the first is still drawn in the shape of a smaller one, and windows run together.
- At the quays every triangle was held against the outline of each ship that ties up there: none touches. The narrowest gap is 0.2 to 0.7 m (the Ordin's trader), then about 1 m (the Kessari's trader, the green Liss' shell); all others have more.
