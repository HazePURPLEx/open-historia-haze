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
- At some homes (Hurn, Kessari) the Maw gathers its cloud over the station about 14 s after he arrives and hides it. That was so before.

## Measured
Moving all ships: 0.1 to 0.2 ms a picture in the middle, 1 to 2.3 ms in the slowest of a hundred (Liss and Thrum, without a graphics card). The whole picture on arrival takes 60 to 80 draw calls and 0.3 to 1.1 million triangles. Finding times for all ships takes up to 0.3 s, in small pieces between two pictures.

## Not tried
A real graphics card, a Windows PC, a phone, and the finished built game.

## Next
- The Liss' portal, once its place is written down on that thread's branch.
- Colonies, once the plan for them is agreed.
