# Two towns of the Liss' planet: Neritha and Oravel

Branch `claude/project-thread-3hplfe`, with `claude/project-thread-7gh6fi` (16719374b), `claude/project-thread-vqimf0` (the softer ring) `claude/project-thread-0bim5m` (the planet page) and `claude/project-thread-xm24rj` (the Liss trees, b57de21de) merged in. No pull request: all worlds change in one update.

| Town | What there is | Its files (`made/`) |
|---|---|---|
| Neritha | six salt fields with their dykes and sluices, three great wheels with sails of shell on ribs round a glowing stem of brine, gates of shell in the dams, a drying hall, heaps of salt, houses | `worlds/liss-neritha.js`, `kitSalt.js` (kit `salt`), `doings/liss/neritha.js` |
| Oravel (built anew) | a round harbour with quays on three heights; halls like whale ribs, open and lit from inside; cranes like herons bent over the ship; a Liss freighter half under water; pearls, shells and nets of glowing roe in curved racks; an isle in the middle with a lift of light up to the ring; a lane behind the halls | `worlds/liss-oravel.js`, `kitCargo.js` (kit `cargo`), `doings/liss/oravel.js` |

Both have a day, a dusk and a night, the ring of docks at its right place in their sky (`sky.docks`), and a line in `LOADS` of `made/planet/list.js`.

## How they are built

- Neritha's fields mirror the sky on their own level: `sheets` in its world names which water is mirrored where he stands. Only one at a time.
- Everything in Oravel stands by `P(r, a)`: distance from the middle of the harbour and angle in degrees. The three heights are `TERRACES` in `kitCargo.js`; the ship is `SHIP`, the cranes `CRANES`, and a crane's load must hang over the ship: move the two together.
- Neritha's jetty is its own (`pier`, `pierEnd` in `kitSalt.js`), under the isles' names `jetty0`, `jetty1`, `jettyend`: same width, height and landing, so boats need no change.
- Trees in both towns are the Liss' own (`treeShapes()` in `kitLissLight.js`): stair trees along the ways, small veil trees between them, dish trees on the green.
- Beds and plates of the quays must overlap and end behind a wall. Where they don't, the isle's raw ground shows through as teeth of rock.
- Barges and climbers are lanes (`city.lanes`), the same as ships over the capital.

## Checks

- All tests of the made worlds pass, run file by file after the trees were merged.
- Every way of both towns walked by script (four in Oravel, three in Neritha), none stops him.
- One picture at maximum while nothing moves, counted at 480 by 270: Oravel at most 2.3 million triangles and 147 pieces, Neritha 1.2 million and 175. The first picture, with all shadows drawn at once, is dearer: up to 6.9 million in Oravel, 3.0 in Neritha.
- Not tested: a real graphics card, Windows' shader compiler, a phone, the game itself, the full `npm test`.

## Second pass over the wild places

- Rose Spiral: new petals for the Rose, domes, corals lit from below. Vaelor's Heart: plates and ash on the fire, a rim of rounded, broken lumps of lava, more light under the trees. Twin Veils: a new inside of the cave. Ivory Teeth: slanting needles, an arch.
- For all worlds (`look.js`): the sun's mirror picture in the sea is a path of glitter, and steep walls lost their drawn-out streaks.
- He started on a small post at the Ivory Teeth and the Rose Spiral; he now starts beside it.

## Added without being asked

Neritha: the wheels, the drying hall, carts, rakes, sacks. Oravel: two high walks with round balconies, gardens with fountains, lamps like lilies, blossom on the cranes and halls, barges, the houses.

## For the owner to decide (nothing of it is built)

- Neritha: buying salts, their use and price; the workers' dispute.
- Oravel: cargo contracts; the smuggling.

## NEXT

1. People in both towns (the crowd isn't used there; both are empty).
2. Look at the planks and posts of the Ivory Teeth close up: streaky.
3. Houses can't be entered.

## What this changes

- Tells the AI: none.
- Blocks or limits: houses, cranes, racks of cargo and the ship are solid; he can't board the ship or ride the lift; doors are shut.
