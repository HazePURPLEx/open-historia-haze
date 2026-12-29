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
- The update notice: `updates/themes/ThreeWorlds.jsx`, its pictures in `public/space-age/three-worlds/`.
- Nurse, guard and keepers stop somebody who walks into them.
- Seen in the test pages: all three from 20, 8 and 2 km up, on foot by day and at dusk, and the cities on all three.

- **Mends after the first look** (branch `worlds/world-themes-mends`):
  - Woods are seen from the air: `life/wild/scene.js` `beyond`, `afar` of a plant in `PLANTS`, and a light shape for it in `glade.js` and `reef.js`. They thin out, so no edge shows.
  - The coral land's ground has its colour from space from 900 m off on (`soon` in its row), in patches with bare sand between.
  - Tufts of grass spread from a narrow foot (`walk/green.js`, only where a theme has `roots`).
  - Its first land is "The coral shore". The id is still `the-green-shore`, for older saves.

## Next
Pull request 16 has joined on the main team's branch. The mends have a pull request of their own. Nothing else is planned.

## Traps
- The robots' files have many loose parts: `light.py` needs its last number, 0.0028, or they don't get lighter.
- Arms that hang beside the thighs pull at them: `rig.py` has `thigh` and the keeper's belt bones for that.
- In `ground.js`, whatever is smaller than a dot of the picture has to fade out (`off_`, `far_`), or it shows as spots in rows from high up.
- The blue of a `-slopes.webp` is how rough the thing is, so its height has to be worked out again.
- The test page puts a city wherever `base` says, on Tau Ceti III also into the sea: 21.03, 12.93 is land.
- The test page draws before its ground is there: wait until `landing.open.wanted` is 0, or lakes are missing and everything lies too smooth. The Kestrel's file comes too late there, and on foot the picture stays black: take the Anvil.

## Not tested
- Speed on a real graphics card. All pictures come from a renderer without one.
- Landing a ship right beside a heap on the lost works.
