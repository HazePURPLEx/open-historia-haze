# Homes for the other alien peoples

Branch `worlds/alien-homes`, from `claude/project-thread-5carwt` at `94a85194b`; that branch is merged in up to `73fc39179`, and `try/editor` up to `74c325d17` (0.0.30). The town and the Hurn's station are pull request 7. The Ouranth's station stands on top of them, on `claude/project-thread-o7180m`, as pull request 9. The Ordin's station stands on top of that one, and the Thrum's on top of the Ordin's.

## Done
- **The green Liss's town: finished, the owner said yes to the look.** `src/Game/Space/walk/bough/` (`plan.js`, `look.js`, `parts.js`, `light.js`, `scene.js`, `plan.test.js`), test page `scripts/space-age/walk-test/green.js`. Trees as thick as houses are long; the town lies on their boughs, 70 m above the ground. A court round the eldest tree, one bough as broad as a street with ten hollow houses, two bridges to two more trees, galleries with windows in the trunks. Every way can be walked, rails hold all round, no way is blocked (a test walks out from the court and must reach everything without a place to fall). Nothing in the game opens it yet: that is a line in `homes.js`, which the Main team adds.
- **The Hurn's station: finished, the owner said yes to the look.** In `LOOKS` as `iron`; no station in the game has it yet (that is said by its row in `runtime/space/age/stations.js`, which the Main team keeps). Built on the wheel, so its street, lifts, counters and harbours are where they always are.
  - Outside, `src/Game/Space/stations/iron.js`: a ring wall shared by five houses, each with its colour, a gate and two great horns; the Great Hold in the middle on red rock; molten iron runs from five mouths into a crucible in chains.
  - Street, `ironStreet.js`: holds of black stone in five plans, troughs of molten iron down the middle with a pouring crucible over every second one, market, bar, workshop and rooms, seats, lamps, the wall of the homes between two horns.
  - Harbour, `ironHall.js`: the vault, its furnace, goods, the cart, and the same seen from outside.
  - Inside made more theirs after the owner saw it: black stone with fire in its cracks as in their skin, great black horns (`great`), masks of iron with their horns over every gate (`mask`), banners of the five houses and hanging chains (`slack`) in the street and the harbour.
- **The Ouranth's station: finished, the owner said yes to the look, outside and inside.** In `LOOKS` as `dream`; no station in the game has it yet, as with the Hurn's. The same skeleton, the wheel.
  - Outside, `src/Game/Space/stations/shell.js`: a halo of pearl feathers, long ones hanging from its rim, sleepers in violet glass under it, a crown of ribs, and in the middle a dim star in a shell of slate that nobody finished.
  - Street, `shellStreet.js`: houses like buds under feathers, sleepers, small stars between horns, slate laid in triangles with lines of gold, market, bar, workshop and rooms, at both ends a wing round a star.
  - Harbour, `shellHall.js`: the inside of a wing, with the star over the lift; its goods, the cart, its mouth, and the same seen from outside.
- **The Ordin's station: finished, the owner said yes to the look, outside and inside.** In `LOOKS` as `sum`; no station in the game has it yet, as with the others. The same skeleton, the wheel.
  - Outside, `src/Game/Space/stations/sum.js`: a black mirrored core with its lights in rows between six split towers, six great towers through an eight-sided ring, thirty shut shrines with one line of light each, a stepped tower that hangs below.
  - Street, `sumStreet.js`: black towers split by a line of cold light, cores between blades, shut shrines, a floor in which the lines lie a second time, market, bar, workshop and rooms, at both ends a wall of blocks with a core over the way to the homes.
  - Harbour, `sumHall.js`: a sleeve of black sheets and blades, lines of light from its mouth to its end, a core between two towers over the lift; its goods, the cart, its mouth, and the same seen from outside.
  - Two small settings for it in shared files, both without effect where they are left out: `air` in `tones.js` (the colour of the dust under the harbour's lamps) and `hue` in `shaftsOf` of `human/lamplight.js`. `grown.js` hands out `skin`, which it had inside.
- **The Thrum's station: finished, the owner said yes to the look, outside and inside.** In `LOOKS` as `maw`; no station in the game has it yet. The same skeleton, the wheel.
  - Outside, `src/Game/Space/stations/maw.js` (plates out of `carapace.js`): a body grown into a ring, bone on its back, dark flesh with red light below, eight legs in black shell round a small moon that is eaten hollow and glows, eggs under it, harbours with fangs.
  - Street, `mawStreet.js`: the inside of that body. Ribs and a backbone carry the roof; houses in five plans are breasts and cages of bone over flesh, with their comb glowing in it and black plates on top; pieces of the moon in claws, eggs, horns with a drop of light, market, bar, workshop and rooms; the floor is black scutes with light in some seams.
  - Harbour, `mawHall.js`: a throat with ribs, comb at both sides, a breast of bone over the lift; its goods, the cart, its mouth, and the same seen from outside.

## Next
1. Nothing is left of this job but what the Main team finds.

## Known faults
- The town: 1.4 to 1.7 million triangles in a view (it was 2.5; the Velune's town has 1.1).
- The Hurn's station: about 640,000 triangles from near, 78,000 from far (the Velune's: 775,000 and 121,000). Its street has about 439,000 (the test allows 470,000), so there is little room for more in it.
- The Ouranth's station: about 283,000 triangles from near, 26,000 from far, its street 405,000, its harbour 60,000. The street is drawn about three times over in a view (its bent copy and its shadows), as with the others: 1.2 million.
- The Ordin's station: about 60,000 triangles from near, 24,000 from far, its street 104,000, its harbour 13,000: the lightest of them.
- The Thrum's station: about 344,000 triangles from near, 20,000 from far, its street 453,000 (the test allows 470,000, so there is little room for more), its harbour 38,000.
- Whoever walks about in the Ouranth's street looks like a human still: no awake one of them exists as somebody who passes by.

## Tested
The full `npm test` at `3c37c3257`, the commit before the street: 17,548 pass, 27 fail. 23 of them are the known ones (language packs, institution translations). The other 4 fail on `try/editor` at `0bb280f19` in the same way: `foundPeople.test.js` (1), `rules.test.js` (2) and `skipNights.test.js` (1). After the street and the harbour: the tests of the stations, of the town and `noGradients.test.js`, 20 of 20 pass. The full suite again at `764c23598`, with both finished and 0.0.30 merged in: 17,683 pass, and the same 27 fail.

The Ouranth's station: all tests of the stations, and `noGradients.test.js`, pass; street and harbour are in `inside.test.js`, which checks that no way in them is blocked. Looked at in Chromium, on test pages only.

The Ordin's station: the same tests, 18 of 18 pass, with its street and harbour in `inside.test.js`. The full suite did not run with it.

## Not tested
Speed on a real graphics card, and all five places in the built game, since nothing opens them there.

## Traps
- `mawStreet.js` uses the material numbers 230 to 238. A plate (`leaf`) says in its luck how large it is (`sized`), so its edge can be told; whoever reads that luck has to take what is behind the point.
- `sumStreet.js` uses the material numbers 225 to 229, out of those kept for the Ordin's city (220 to 229). Whoever builds that city takes 220 to 224, or means the same by them.
- Its floor and its walls mirror the lines of light by working out where those are (`22.55` high, 5.6 to each side; the towers' lines every 30 m). Whoever moves these lines moves them there too.
- Material numbers 195, 196, 197 and 199 are used here, beside the station's 41 to 47 and 98.
- Leaves need the size of their card in `luck` (whole quarters of a metre) and cast their own shadow (`customDepthMaterial` in `scene.js`). Without it every card throws a square.
- Smooth leaves showed white far off. Rough 1, and a normal that leans to whoever looks, mends it.
- `finish.js` has one new setting, `fades`: from where to where the shade in corners goes away. Left out, it is as it was.
- The bark is the scan of the wild trees (`public/space-age/wild/bark.webp`, Bark007 by ambientCG, CC0).
- The town's trees throw their shadow from the side that faces the sun (`shadowSide` in `scene.js`). From the back, light came through along sharp folds as bright specks.
- In `ironStreet.js` a point's kind also carries how much firelight it sees, as the part after the point (`heated`). Whoever reads a kind has to round it (`Math.floor(kind + 0.5)`). Material numbers 200 to 209 mean there what they mean in the Hurn's city (as it first was). `shellStreet.js` does the same, with 210 to 215 as in the Ouranth's city, and 218 (feather) and 219 (star) of its own.
- `plume` with `laid` draws only the front of a feather. It saves half of them wherever nobody can see the back.
- `iron.js` leaves out the rock where the harbours lie (`hollow`); without that it stands in the hall when one looks in from space.
