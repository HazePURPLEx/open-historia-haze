# The glass world, and the planets after it

Not begun. This page is all one needs to build it. How the planets before it were made, file by file: [exotic.md](exotic.md).

## What it is meant to be

A small world of glass, in one palette and nothing outside it: blue `#3b4bb8`, dark blue `#123a8c`, violet `#8a45d0`, with pale edges where the light catches. The owner's own glass orb, laid flat, is [glass-orb-flat.webp](glass-orb-flat.webp). **Take its colours and its bands from it, not its picture:** the orb is torn into patches when laid flat, and its plain blue areas are gaps.

- **From space:** a ball that light goes into. Layers under the surface that shift against each other as it turns, a sharp glint of its sun, bright cracks along broken plates.
- **On foot:** real glass underfoot. It shines, one sees some way down into it, and layers and cracks lie at different depths. Plates and blades of glass stand up from it. Blue sand or blue dust is not it: that is why it was left out before.
- **One idea for all of it:** ground, sky, stones and light all belong to glass. Nothing from other worlds: no grass, no sand ripples, no grey boulders.

## Where to build it

- **A real place first.** Pick a small world without air at a star near enough to be reached early, one that has no look of its own yet (`OWN` and `kept` in `src/Game/Space/world/worldTypes.js`; places taken are listed in exotic.md).
- **From space:** its own maps through `finished` in `world/moltenMaps.js` (as `redsea` does), or a shader of its own in `world/globeGl.js`. The view from a ship is another shader, `fly/planet.js`: both must agree.
- **On the ground:** a row in `src/runtime/space/age/worldThemes.js` (`themeOf`): sky, soil, stones, table mountains. The glass itself goes where the lava is drawn, point by point: `walk/lava.js` and `open/lines.js`. Do the same for depth: offset the pattern along the line of sight for two or three layers, and add the sky's reflection (`skyBare`).
- **Texts:** what is said of it, as in `redSea.js`; an update notice with a new id; new strings in `public/lang/catalog-en.json`.

## How to look at it

- Map and ground from landing: `scripts/space-age/land-test/build.mjs <folder>`, then `stand.mjs` (under a minute a world).
- Ship: `scripts/space-age/fly-test/build.mjs <folder>`.
- In the game: `scripts/space-age/play/open.sh <save>`, then `play.sh`. Chromium only.
- Show it in the built game before it joins: usual view, close-up, ten seconds of film. Judge pieces at full size, and ask first whether everything in the picture belongs together.

## Traps

- A landing on the test page needs a real, dry, level spot. A made-up one stands on a tower of rock, or under the sea.
- `walk/scene.js` and `walk/heavensOn.js` both set how a moon shows by day. `open/scene.js` changes lines of `walk/groundLook.js` by their exact text: `open/scene.test.js` catches a changed line.
- Ground paint must equal the soil, or the ground test fails.
- `fwidth` gives blocks two points wide in a pattern of thin lines. Measure the slope in the noise itself (`bolts` in `world/windsGl.js`).
- Fade fine patterns out towards the rim of the ball, or it gets a row of bright dots.
- No backticks in a comment inside a shader.
- A moon without air has no glow round it and a black sky, from up high too.
- Steep ground: no frost where it isn't cold (`ice`).
- `notes.js`: after a merge the entry before the seam often lacks its closing lines.

## After it, in this order

1. **A fault:** from a ship at Calal (`r165-3`) the two touching stars stand before a plain white disc. Likely `fly/scene.js`.
2. Clouds over Alpha Centauri IV look like lumps from 1 km up (`land/clouds.js`, shared by every world with clouds).
3. The thunder world has two or three very thick bolts left (`world/windsGl.js`).
4. More planets in the same way: one idea and one palette each, giants with whirls in mixed colours of their own (`globes.js` GIANTS), and moons to land on that have something to see.

Mends to the planets that are already in stay with whoever made them.
