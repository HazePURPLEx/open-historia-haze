# Ships over the Liss' city

**State: a first round, waiting for the owner's yes to the look.** Nothing of it is in the players' game. Built on the made worlds' branch (`claude/project-thread-7gh6fi`), on a branch of its own.

## What there is

| Kind | What it is | How it flies |
| --- | --- | --- |
| `ray` | 10 m across, one or two people, clear skin in its wings | 37 to 60 m over the canal, up to four together, leans far into bends |
| `pearl` | 9 m long, a drop of glass in a hoop | both ways between the towers at 118 to 180 m, one lane across the port, one ship that lands on the empty pad and leaves again |
| `ferry` | 58 m, lit decks, a white hem in waves | 186 m and higher, from the ring to the south |
| `carrier` | 104 m, five globes of water | about 270 m, 11 m a second |
| `great` | 420 m, garden under glass, open harbour in its belly | one at a time, comes through the ring and over the street at 450 m, about every eleven minutes |

- `src/Game/Space/made/kitShips.js`: the shapes. `SHIPS` there says how much room each takes.
- `src/Game/Space/made/ships.js`: how they fly, and their trails of light (one draw for all). Lanes with `ship: true` in `worlds/liss-city.js`; the words are explained at the top of the file.
- `look.js`: a row whose last number is 2 or more is a ship. Then the three numbers before it are not a colour but how it leans. It also gets plates, gold that stays gold by night, and light from the city below. It is the same program as for everything else.
- `city.js` leaves lanes with `ship` to `ships.js`, but still builds no tower into them.

## Tools

- `node scripts/space-age/made-worlds/shootShips.mjs <folder> [ray|pearl|ferry|carrier|great]`: each kind near, day and night, in half a minute.
- `node scripts/space-age/made-worlds/lanes.mjs`: follows every ship at 400 moments; must say 0.

## Measured (without a graphics card, the same views at maximum)

Street: 758 things drawn against 741, 7.1 against 6.6 million triangles. Arrival square: 717 against 702, 6.9 against 6.4 million. Not measured: pictures a second on a real card.

## Next, after the yes

1. Measure on the owner's PC; it must stay over 90 at maximum. If it is too much: fewer triangles in the far nets of `ferry`, `carrier` and `great` (about 1,000 to 3,000 now), and leave out ships behind him.
2. Ships that dock at the ring.
3. Look at low and medium, and from the air.
4. The old `shuttle` and `liner` are still used under water and in the kit: take out what nobody uses.
5. Hand it to the thread that owns the shared builder.
