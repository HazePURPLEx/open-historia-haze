# Three worlds of their own, and woods in groups

Branch `worlds/world-themes`, started from the frozen world's branch and joined with `try/editor` since. Keep this page true after every step.

## Done
- **Tau Ceti III, a coral land.** Row `reef` in `worldThemes.js`. Its corals are made in code (`life/wild/reef.js`); two plants are files (`ember`, `inferno`). Nothing there shines but those two.
- **Eta Cassiopeiae IV, living light.** Row `glade`. Plants in `life/wild/glade.js`, two as files (`lily`, `quantum`), threads in the ground in `open/veins.js`, a cratered moon over it (`walk/heavens.js`, `public/space/moons`). From space it keeps the look and the gift of its exotic kind.
- **Lalande 21185 III, a lost works.** Row `machine`, `lost: true`. Robots still work and nobody runs them. All of it is in `open/lost/`:
  - `machines.js`: the forms. `scene.js`: where each stands and how it moves; one yard to each square of 470 m, some squares left open.
  - `rounds.js`: who goes on foot. Nurses go from bed to bed, a guard goes round an empty pen, keepers wait in docks while one looks them over.
  - `ground.js`: plates, ruts and oil on foot; from high up the roads and rings only.
- **Woods in groups** on green worlds: `ground/land.js` `treeNow`.
- Seen in the test pages: all three from 20, 8 and 2 km up, on foot by day and at dusk, and the cities on all three.

## Next
1. The update notice: one page for each world, a theme of its own (`updates/themes/`), pictures by day and by night in `public/space-age/three-worlds/`.
2. New strings into `public/lang/catalog-en.json`: names and lines of the plants, "a coral land", "a lost works", the notice.
3. `scripts/space-age/life/wild/README.md`: how the new files were made, and their licence.
4. Walking into the machines and landing beside heaps.
5. The whole test suite (23 failures are known), then a pull request into `try/editor`, which nobody but its keeper merges.

## Traps
- The robots' files have many loose parts: `light.py` needs its last number, 0.0028, or they don't get lighter.
- Arms that hang beside the thighs pull at them: `rig.py` has `thigh` and the keeper's belt bones for that.
- In `ground.js`, whatever is smaller than a dot of the picture has to fade out (`off_`, `far_`), or it shows as spots in rows from high up.
- The blue of a `-slopes.webp` is how rough the thing is, so its height has to be worked out again.
- The test page puts a city wherever `base` says, on Tau Ceti III also into the sea: 21.03, 12.93 is land.

## Not tested
- Speed on a real graphics card. All pictures come from a renderer without one.
