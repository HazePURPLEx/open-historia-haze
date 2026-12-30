# Animals of other worlds: going over all sixteen

**30 December 2026 · worlds team · `claude/project-thread-q5sbea`.** Built on `try/editor` `29c335abc`, with the newest of 30 December, 03:20 merged in.

## For the owner
All sixteen kinds were met on the world they live on, watched and measured. Their feet no longer slide, sink or vanish in drifts. In the sun each throws a shadow in its own shape. Herds don't stand inside each other, nobody walks through a stone, and none springs into view. The short stop when a kind first came into sight is gone. The Rimehorn has a creased hide. No design was changed, and no animal was added.

## What changed
- **Feet** (`life/wild/gait.js`): a foot keeps the spot and the way it was set down in, until it is lifted. Its sole stands on the ground of the land there. The body comes down only as far as a foot needs, and up again at once. The machines of the lost world use the same.
- **Shadows** (`stuff.js` `shadowStuff`, `scene.js` `casts`): what the dragon had in flight, all have. It is one flat shadow on the slope from the feet to its end, paler where the land breaks off, by a low sun, at night and beyond 110 m.
- **Herds** (`scene.js` `ringOf`, `slotOf`, `minds`): the ring is as wide as they need, each takes the place nearest to it, and they go round each other.
- **Stones** (`past`): the land passes `stones(x, z, r)` to `wild.from`.
- **Coming into sight** (`come`, `grows`, `evenBy`): on even ground, out of stones, growing to size within 1.5 seconds far off.
- **No stop at first sight** (`shown`, `land/scene.js`): one animal of each kind is drawn once while the land loads.
- **Drifts** (`walk/outdoors.js`, `groundLook.js` `driftStuff`): drawn right after the ground (`renderOrder` 5.5), the animals after them (6). A drift is higher than the ground that is walked on, and hid the feet.
- **Hide** (`hide` in `scene.js` BEASTS): the bark's bumps, laid crosswise.

## Measured
Sixty seconds of each kind on its own world, 14 m from the eye. How fast a standing foot moves, in metres a second (90th of 100, 99th of 100):

| | before | now |
| --- | --- | --- |
| Hoarwolf | 1.11, 4.48 | 0, 0.05 |
| Mossback tusker | 0.90, 0.95 | 0, 0.42 |
| Cinderhorn | 0.80, 1.44 | 0, 0 |
| Rimehorn | 0.68, 1.54 | 0, 0 |
| Rift spider | 0.60, 0.80 | 0, 0 |
| Redscythe | 0.13, 0.86 | 0, 0 |

- Times two of a herd stood inside each other: Rimehorn 382, Redscythe 462, Cinderhorn 638; now none.
- The pictures of the Redscythe and the Mesa dragon went to the graphics card at first sight, 138 and 206 ms (software drawing); now while loading.

## Open
- Not checked: a real graphics card, and the time all the shadows cost there (one more mesh of middling fineness for each animal within 140 m).
- A shadow is flat: over a narrow crack in the ice it lies across it.
- Stones that an animal passes are the ones that stop the player. Pebbles are walked over.
- The player's own feet still go into high drifts.

## For whoever goes on
- An animal's `renderOrder` must stay above the drifts'. The ground is 5, not 0.
- Give `createGait` `on`, the thing the animal walks over, or its feet are held in the wrong space.
