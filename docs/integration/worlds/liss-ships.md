# Ships over the Liss' city

**State: finished, the owner said yes to the look on 2026-12-31.** Ready to be joined into the city. Nothing of it is in the players' game. Built on the made worlds' branch (`claude/project-thread-7gh6fi`), on a branch of its own.

## What there is

| Kind | What it is | How it flies |
| --- | --- | --- |
| `ray` | 10 m across, one or two people, clear skin in its wings | 37 to 60 m over the canal, up to four together, leans far into bends |
| `pearl` | 9 m long, a drop of glass in a hoop | both ways between the towers at 118 to 180 m, one lane across the port, one ship that lands on the empty pad and leaves again |
| `ferry` | 58 m, lit decks, a white hem in waves | 186 m and higher, from the ring to the south |
| `carrier` | 104 m, five globes of water | about 270 m, 11 m a second |
| `great` | 420 m, garden under glass, open harbour in its belly | one at a time, comes through the ring and over the street at 450 m, about every eleven minutes |

Two ferries and a carrier at a time also call at the ring: each slides in beside a mooring (`mooring` in `kitShips.js`) at its top, stays 80 to 140 seconds and goes on.

- `src/Game/Space/made/kitShips.js`: the shapes. `SHIPS` there says how much room each takes.
- `src/Game/Space/made/ships.js`: how they fly, and their trails of light (one draw for all). Lanes with `ship: true` in `worlds/liss-city.js`; the words are explained at the top of the file.
- `look.js`: a row whose last number is 2 or more is a ship. Then the three numbers before it are not a colour but how it leans. It also gets plates, gold that stays gold by night, and light from the city below. It is the same program as for everything else.
- `city.js` leaves lanes with `ship` to `ships.js`, but still builds no tower into them.

## Tools

- `node scripts/space-age/made-worlds/shootShips.mjs <folder> [ray|pearl|ferry|carrier|great]`: each kind near, day and night, in half a minute.
- `node scripts/space-age/made-worlds/lanes.mjs`: follows every ship at 400 moments; must say 0.
- `node scripts/space-age/made-worlds/meets.mjs`: does any ship fly through another? 6,000 seconds in about 20 s of work; must say 0.

## Measured (without a graphics card, the same views at maximum, against the city at 289f0a1cd)

| View by night | Things drawn | Million triangles |
| --- | --- | --- |
| Street | 772, was 758 | 6.96, was 7.27 |
| Arrival square | 733, was 715 | 6.75, was 7.05 |

- Only ships that he sees, or that the water shows him, are sent to the card (`seen` in `scene.js`).
- The old lanes kept a wide strip of the city free of towers. Without them some 400 more towers stood there, and those cost far more than the ships. `free` in `worlds/liss-city.js` keeps the strip open now; it holds slightly fewer towers than before.
- Low, medium and maximum looked at in pictures. Every ship's path was measured for jerks: a line of `lineOf` is straight for 8 metres at a time, so `ships.js` makes a true curve of it.
- Not measured: pictures a second on a real card. Not looked at: Windows, a phone, the city from the air.

## Next

1. Measure on the owner's PC; it must stay over 90 at maximum.
2. The old `shuttle` still swims under water; `liner` still lies in the harbour. Everything else of the old ships can go.
