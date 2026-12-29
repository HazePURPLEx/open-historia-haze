# Three worlds of their own, and woods in groups

Branch `worlds/world-themes`. Newest state on top; keep it true after every step.

## Done
- First look of three worlds, on the ground only, waiting for the owner's yes:
  - Tau Ceti III: a coral land. Row `reef` in `worldThemes.js`, plants in `life/wild/reef.js`. Nothing there shines (`unlit`).
  - Eta Cassiopeiae IV: calm by day, shines by night. Row `glade`, plants in `life/wild/glade.js`, threads in the ground in `open/veins.js`.
  - Lalande 21185 III: the grey machine world. Row `machine`, blocks in `open/slabs.js`, what stands on them seen from afar in `open/ranks.js`.

## Next
1. After a yes, each world in full: its globe from space, city there, dusk, walking and bumping into things, a way out of the deep trenches, cards in the book of life, interface strings, an update notice.
2. Woods in groups: `ground/land.js` `treeNow`.

## Tests that fail until step 1 is done
- "he comes down on the world he saw": the globes from space do not have the new colours yet.
- "they live only on worlds with a theme": it still expects no wild life on Tau Ceti III, and counts the worlds.
- "all of them stand in the book of life first": the eight new plants have no card and no model file (they are grown in code).

## Traps
- `open/scene.js` `openStuff` swaps exact lines of `walk/groundLook.js`; `open/scene.test.js` tells when one is gone.
- Blocks lie on the net of the ground tiles. Ground points wider apart than one step make hills of towers, so from there on `ranks.js` draws them alone.
- Not tested: speed on a real graphics card.
