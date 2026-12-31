# The settled system of the Liss, and their great portals

State: looks only. Nothing in the game reads any of it yet, and nothing goes to players before the owner's yes to the plan.

Tells the AI: none.
Blocks or limits: none.

## What is there

- `src/Game/Space/made/portal/`: the great portal. `shapes.js` (ring, seven great shells, seven smaller ones, crystals, towers, gardens, piers), `look.js` (what all is drawn with, the door, the beams), `portal.js` (`createPortal`; `set({ open, seconds })`, `open` from 0 to 1).
- `src/Game/Space/made/system/works.js`: mirror, lens, berth and spine of the shipyard, gatherer of gas, dome, its glass, the town in it, covered way, watch post.
- `src/Game/Space/made/system/plan.js`: the four settled worlds as rows, in the shape the plan for colonies asks for. A proposal.
- `scripts/space-age/liss-system/`: the test page. `node scripts/space-age/liss-system/shoot.mjs <folder> <shots.json> [names]`. Scenes: `portal`, `mirrors`, `yard`, `bells`, `towns`, `whole`, `balls`.

## Sizes

All in kilometres of the flight's own scale, where the home world is 7.1 to its ground. Portal: `size` 0.4, so the way through is 2.4 across and the whole, open, about 5.8. It has to stand beyond 3 radii of the home world: the ring, its fleets and watch posts keep everything nearer.

## What it costs (counted, not measured on a graphics card)

| Triangles | near | 0.5 | 0.25 | 0.12 |
| --- | --- | --- | --- | --- |
| Portal | 866,000 | 268,000 | 107,000 | 51,000 |
| 90 mirrors | 2,251,000 | 690,000 | 395,000 | 316,000 |
| Shipyard | 555,000 | 160,000 | 64,000 | 34,000 |
| One gatherer | 72,000 | 23,000 | 10,000 | 6,000 |
| One dome with its town | 86,000 | 31,000 | 17,000 | 12,000 |

A portal is about 15 draws, and as many again for its shadow. The mirrors need a flat, far simpler shape for the distance.

## Next, once there is a yes

1. The shells are made anew on the processor for every step of opening (about 280 ms in full detail). In the game: two poses as morph targets, or the pose worked out in the vertex shader.
2. Shapes in four finenesses by distance, as the ring does (`planet/ring/many.js`).
3. The colours are copied from `planet/ring/clay.js`; fetch them from there.
4. Show it in flight through a row of `fly/wonder/index.js`; the door leads by the rule the player's own Star Gates have (`starMap.js`).
5. `plan.js` into the shared table of colonies.
6. The ground of Ismere: in the picture it is one shader, not land one can walk on.

## Not tested

A real graphics card, a phone, Windows, the running game. The pictures are from the test page, drawn without a graphics card.
