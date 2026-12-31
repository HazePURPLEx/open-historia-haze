# Animals of the made worlds: fish, jellyfish and gliders

Branch `claude/project-thread-cfuqai`, with `claude/project-thread-0bim5m` (fbf3ce701) and `claude/project-thread-qezx2r` (0c4a789e8) merged in. No pull request: all made worlds change in one update.

**Tells the AI:** none. **Blocks or limits:** none. The animals are only there to be seen: nobody can hunt, catch or harm them, and they are in no save.

## What there is

| Kind | What it is | Where |
|---|---|---|
| `runner` | A slim fish as long as a hand to a forearm, with rippling hems instead of fins and a line of light along its back. In shoals of 40 to 240. In the open sea under the city the same kind grows as long as a person. | canal, sea under the city, Auralis, Drowned Council |
| `veil` | Long as an arm, coral bars on cream, four veils that trail behind it. In families of four or five. | canal, Auralis, Drowned Council |
| `lantern` | A jellyfish, clear as glass by day. From dusk on every beat runs as light from its heart to its hem. | everywhere there is water |
| `sailer` | A glider, kin to the fish: a slim body between two pairs of see-through sails, a ribbon for a tail, two feelers. No feathers, beak or legs. From dusk on light runs along its hems. At rest it lies across a rail with its sails furled upright. | rails, lamps, masts and arches of the city and the air over the canal; ridges, lamps, buoys and lighthouse of Auralis; columns and cliffs of the Drowned Council |

How they behave: a shoal streams round whoever or whatever comes near (the player, and the underwater craft `shuttle`, `minnow`, `turtle`, `whale`) and closes again behind. Gliders rest in companies, take off when somebody comes within about three and a half metres, take their neighbours with them, and come down somewhere else. A slow wave runs through their sails as they rise; else they glide.

## The canal's water by day

By day one looks down into the canal: slabs, sand and the net of light on its floor, greener the longer the way through the water. Flat looks still mirror the city. Dusk and night are untouched. It is in `FINE_THINGS` in `fine.js` (`clear_`), only for water whose skin says how deep it is (`skin: () => [0, 3.2]` on `canal` in `kitCanal.js`). Nothing more is drawn for it; each point of the water reads a few more pictures. Not measured on a real graphics card.

## Giving another world its animals

`src/Game/Space/made/wildlife/`:

- `liss.js` holds which animals live where on the Liss' world, as plain rows. A place takes its own with one line in its description: `wildlife: AURALIS`.
- `kinds.js` holds how each kind is built and coloured. A new kind for another world is a new row.
- `wildlife.js` explains every field at its top; `perches.js` explains how gliders find where to rest (`rails`, `on`, `tops`, `cliffs`, or places said one by one).
- `shoals.js` and `flocks.js` move them, `fish.js`, `bells.js`, `sails.js` build and paint them, `light.js` is what all share.

For a new place: give `shoals` a ring or a way through water that is deep enough, `drifts` a middle and how wide, `gliders` a round to fly and somewhere to rest. Then photograph it.

## Joining it into another branch

`src/Game/Space/made/scene.js` has four small hooks; the rest are new files. If git reports a conflict, take the other side and put these back:

1. the import of `createWildlife`;
2. the line `const wild = …`, **after** the loop that fills `rows` (it looks up shapes there);
3. in `drive()`: `goes[name] = [list, many];` for every lane (and `goes` declared before it), so that shoals part before the underwater craft;
4. in `moment()`, after `drive()`: `if (wild) wild.step(…)`; and `wildlife: wild` in what is handed back.

Each world has one import and one line `wildlife: …`.

## What it costs

Counted at maximum, without and with the animals:

| Where | Things drawn | Triangles |
|---|---|---|
| Canal, looking down at two shoals (newest city) | 85 → 95 | 2.33 → 2.48 million |
| Walk along the canal (newest city) | 91 → 96 | about 0.1 million more |
| Auralis, pier | 287 → 293 | 1.13 → 1.21 million |
| Drowned Council | 384 → 389 | 2.48 → 2.57 million |

(The last two were counted before the gliders took the place of the birds; a glider has about as many triangles as the bird had.)

Moving them takes the processor about 0.6 to 0.9 ms a picture on the canal (667 animals near), in a test machine without a graphics card. What is far away rests. Everything is made before one walks.

## Tools

- `node scripts/space-age/wildlife/shoot.mjs <folder> <shots.json> [names]` photographs a place. With `frames` it makes a film, with `cost: true` it says what the animals cost, with `where: [x, z, r]` it says where gliders and shoals are, `animals: false` leaves them out, `world: "studio"` shows one kind alone over plain water.
- `node scripts/space-age/wildlife/tops.mjs <liss|isles> <shape>` finds places on a shape where a glider could rest.
- `node --test src/Game/Space/made/wildlife/*.test.js`

## Traps

- The canal and the sea at dusk can't be seen into: they are drawn solid. What swims there is laid onto the face of the water along the look (`seen_` in `light.js`, `closed: true` in the data).
- The glider's flying and resting shape are one net with two poses. A new part needs both.
- Film at 960 x 540: without a graphics card a picture of the canal takes seconds.

## Not tested

A real graphics card and how smooth it is, Windows, a phone, the built game.

## Next

- The other places of the planet (the wild islands, the four towns) have no animals yet: one row set each in `liss.js`.
