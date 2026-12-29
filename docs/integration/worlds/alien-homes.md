# Homes for the other alien peoples

Branch `worlds/alien-homes`, from `claude/project-thread-5carwt` at `94a85194b`.

## Done
- **The green Liss's town, first version, for a picture only.** `src/Game/Space/walk/bough/` (`plan.js`, `look.js`, `parts.js`, `light.js`, `scene.js`), test page `scripts/space-age/walk-test/green.js`. Trees as thick as houses are long; the town lies on their boughs, 70 m above the ground. A court round the eldest tree, one bough as broad as a street with ten hollow houses, two bridges to two more trees, galleries with windows in the trunks. Nothing in the game opens it.

- **The Hurn's station, its outside, for a picture only.** `src/Game/Space/stations/iron.js`, in `LOOKS` as `iron`. A ring wall shared by five houses, each with its colour, a gate and two great horns; the Great Hold in the middle on red rock; molten iron runs from five mouths into a crucible in chains. Built on the wheel, so its street, lifts and harbours are where they always are. No station in the game has this look yet.

## Next
1. Wait for the owner's yes to the look. Then: `plan.test.js` as the other cities have it (ways free, doors reachable, rails hold), a walk through it, places for people.
2. The Hurn's station, after a yes: its street and its harbour from inside (`street`, `hall`, `cart`, `seen`, `mouth` in `IRONS`), `inside.test.js`, fewer triangles.
3. A picture of a station for the Ouranth, the Ordin and the Thrum.

## Known faults
- Bright specks along sharp folds of a house where the sun only just touches it.
- The back of a house's porch has a torn edge seen from the side.
- About 2.4 million triangles in a view. The Velune's town has 1.1 million. It has to get lighter.
- The Hurn's station: 641,000 triangles from near, 78,000 from far (the Velune's: 775,000 and 121,000). Inside its harbour one still sees the plain one.

## Not tested
Walking in it, solid walls, speed on a real graphics card, the built game.

## Traps
- Material numbers 195, 196, 197 and 199 are used here, beside the station's 41 to 47 and 98.
- Leaves need the size of their card in `luck` (whole quarters of a metre) and cast their own shadow (`customDepthMaterial` in `scene.js`). Without it every card throws a square.
- Smooth leaves showed white far off. Rough 1, and a normal that leans to whoever looks, mends it.
- `finish.js` has one new setting, `fades`: from where to where the shade in corners goes away. Left out, it is as it was.
- The bark is the scan of the wild trees (`public/space-age/wild/bark.webp`, Bark007 by ambientCG, CC0).
