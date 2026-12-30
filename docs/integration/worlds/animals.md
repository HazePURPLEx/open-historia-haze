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

# Second round: watched for longer

**30 December 2026 · worlds team · `worlds/animals-watched`.** The first round is in `try/editor`.

## For the owner
The Hoarwolf ran with many tiny steps. It now trots, with steps that grow with its speed. The knees of the animals no longer snap over, and their feet lift and land softly. Close by, a shadow has the full outline of its animal.

## What changed
- **Knees** (`gait.js` `bends`, `joint`): the way a knee points turns with the line from hip to ankle. Before, a leg that was nearly straight could flip its knee to the other side within one picture.
- **Feet** (`leg.high`): sine squared, so a foot leaves the ground and comes back to it without a jolt.
- **The wolf's run** (`trots`, `flies` in its gait): from a walk to a trot of opposite legs, by its speed over its step. Other kinds have neither and walk as before.
- **Shadows** (`scene.js`): the shadow uses the shape the animal is drawn with at that distance. It was always the middle one.

## Measured
Sixty seconds of each kind, up to 20 m from the eye. How often a bone turned faster than 25 radians a second, and the fastest turn:

| | before | now |
| --- | --- | --- |
| Hoarwolf | 3,817, 166 | 1,673, 86 |
| Rimehorn | 336 | 262 |
| Mossback tusker | 62 | 53 |
| Rootback | 23 | 4 |
| Glow crab | 3 | 12 |

- What is left is mostly fast legs. The feet still stand: a standing foot moves 0 metres a second (90th of 100) for every kind except the Capwalker (0.01).
- Shadows, before they took the finer shape close by: 17 animals in view made 17 more draws of about 300 and 49,000 more triangles of about 1.3 million, with no difference in time that could be measured (software drawing). An animal near enough for its finest shape now adds about 10,000 more; one far off adds less than before.
- Ten minutes round a colony, on the red sea world and in the swamp: no animal came into a house or its ground.

## Left as it is
- On a steep hump an animal's body comes down up to three tenths of its height, so that its feet reach. The Rimehorn is that low less than 1% of the time.
- Every kind turns on the spot for 2 to 8 seconds a minute, stepping as it does.

## Not checked
- The animals in the built game. The ship was flown down to the red sea world there, landed, and left on foot, without an error, but no animal stood near, and without a graphics card it is too slow to go and look for one. The films and numbers above are from the test page (`scripts/space-age/life/wild/meet/`), which runs the same land and the same animals.
- A real graphics card, the full test suite, and a picture of the lost world's machines, which walk with the same code.
