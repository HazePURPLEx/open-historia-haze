# Two towns of the Liss' planet: Neritha and Oravel

Branch `claude/project-thread-3hplfe`, with `claude/project-thread-7gh6fi` (b80a61b23) merged in. No pull request: all worlds change in one update.

| Town | What there is | Its files (`made/`) |
|---|---|---|
| Neritha | six salt fields with their dykes and sluices, three great wheels with sails of shell, a drying hall, heaps of salt, houses, palms | `worlds/liss-neritha.js`, `kitSalt.js` (kit `salt`), `doings/liss/neritha.js` |
| Oravel | a paved yard with rails, three golden cranes, five shell warehouses (two open to look into), stacks of containers, a freighter, the harbour tower, a lane of houses behind | `worlds/liss-oravel.js`, `kitCargo.js` (kit `cargo`), `doings/liss/oravel.js` |

Both have a day, a dusk and a night, the ring of docks at its right place in their sky (`sky.docks`), and a line in `LOADS` of `made/planet/list.js`.

## How they are built

- A container has no colour of its own (`OF.own`): the world gives each a `tint`.
- Neritha's fields mirror the sky on their own level: `sheets` in its world names which water is mirrored where he stands. Only one at a time.
- The crane's arm reaches 15 m (`CRANE.reach`), its load hangs over the freighter: move the two together.

## Checks

- All tests of the made worlds pass: 293 in 15 files.
- Every way of both towns and of the four wild places walked by script, none stops him.
- In one picture at maximum: Oravel 1.8 to 2.2 million triangles and at most 302 pieces; Neritha 1.8 million and 248.
- Not tested: a real graphics card, Windows' shader compiler, a phone, the game itself, the full `npm test`.

## Second pass over the wild places

- Rose Spiral: new petals for the Rose, domes, corals lit from below. Vaelor's Heart: plates and ash on the fire, a rim of broken rock. Twin Veils: a new inside of the cave. Ivory Teeth: slanting needles, an arch.
- For all worlds (`look.js`): the sun's mirror picture in the sea is a path of glitter, and steep walls lost their drawn-out streaks.
- He started on a small post at the Ivory Teeth and the Rose Spiral; he now starts beside it.

## Added without being asked

Neritha: the wheels, the drying hall, carts, rakes, sacks. Oravel: the harbour tower, the rails, the lamps, the small boats, the second freighter, the houses.

## For the owner to decide (nothing of it is built)

- Neritha: buying salts, their use and price; the workers' dispute.
- Oravel: cargo contracts; the smuggling.

## NEXT

1. People in both towns (the crowd isn't used there; both are empty).
2. Look at the planks and posts of the Ivory Teeth close up: streaky.
3. Houses and warehouses can't be entered.

## What this changes

- Tells the AI: none.
- Blocks or limits: houses, cranes, containers and the ship are solid; doors are shut.
