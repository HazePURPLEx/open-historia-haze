# Exotic planets: the glass world and later ones

Branch `worlds/exotic-planets`, from `claude/project-thread-smw9wf` (`5f685fa24`) with `claude/project-thread-3d7i1j` (`a02378575`) merged in. What the world is meant to be: [glass-world.md](../space-age/next/glass-world.md).

## Done
- **The glass world is in the game:** Barnard's Star e (`p:barnards-star:4`), 29 December 2026. The owner said yes to its three pictures.
- **Where it is:** its row is in `worldThemes.js` (`glass: true`), its words and places in `runtime/space/age/glassWorld.js`. The ball, on the map and from a ship, is `world/glassGl.js`.
- **The floor** is `walk/glass.js`. `glazed()` goes round the ground's own material, so land that has turned green keeps its grass and has glass only where nothing grows. Its breaks are painted once, on the graphics card, into small pictures.
- **The blades** are `walk/blades.js`. `withBlades()` goes round `createOutdoors` and answers the same questions. They keep off cities and leave the ship its landing ground.
- **Before each picture** two of half size are drawn: the blades from below the floor (its mirror), and what lies behind a near blade. The second is left out when no near blade is in view.
- **Also of glass:** the colony's plan (`ground/scene.js`), and the low hills round a city (`soils.js` `LEVEL`).
- **Trial pages:** `scripts/space-age/glass-look/shoot.mjs <folder> [foot,space,down]` drew the first three pictures. The game doesn't use it.

## How the trial draws it
It uses three.js with shapes and shaders, as the game does, so that it can be carried over.
- **One glass for all of it** (`glass.glsl.js`): `bands.png` is one line across the stripes of the owner's orb (`bands.py` makes it), and `layer` says where on that line a place lies. Blue, dark blue, violet and pale edges, nothing else.
- **Floor:** flat plates cut to the lines between them, a hair aslant, thrown up along lines where the ground broke. Four veils of bands lie at 5 cm to 5 m; the eye's line is bent into the glass. `struck` makes the cracks that run out from a blow, with walls that go down.
- **Blades:** thin pieces cut by at most 14 flat breaks. The light is followed through each from break to break (four times), so what is behind shows through it, bent. They are drawn from far to near in lots, each over a copy of what lies behind it.
- **Mirror in the floor:** the blades drawn once more from below.
- **From space:** great breaks go straight through the ball and shift its bands; light that goes in is gathered on the far side.

## Next
**First: the pull request into `try/editor`.** Built, played in Chromium, `try/editor` merged in up to `51b2c9fbb`, its notice written, all 1,069 space tests passed (before that merge, which brought only heads for the Editor). Still running on 29 December, 14:40: the rest of `npm test`. Then the pull request is opened, not merged, and the Main team told in `TO-MAIN.md`.

The list "After it" in [glass-world.md](../space-age/next/glass-world.md): Calal's white disc, the clouds over Alpha Centauri IV, the thunder world's bolts, then more planets, each with a picture first.

## Not known
- How fast it is on a real graphics card. Without one, the dearest view (large blades right before him) takes about 1.7 times as long as bare ground at the same star.
- The mirror in the floor shows the blades, the sky and the star, but no ships and no buildings.

## Traps
- The ball's cracks must be planes through it. Cells side by side look like a football.
- Long waves in the floor's mirror make it look like water: keep them very small, and let the mirror break from plate to plate.
- `heavens.js` `bare`: a world found without air gets a black sky for good, unless its theme gives it air. A new airless world with a theme needs nothing more.
- The colour of the dust on a town's concrete comes from the soil. On glass it is a pale powder (`walk/scene.js`).
- The names of its places are fixed in `GLASS_LANDS`: the usual list would put ice on it.
- `open/scene.js` and `walk/glass.js` change the text of `walk/groundLook.js` by exact words. Whoever changes that file should run a landing on this world.
- To look at a landing with `land-test`, copy `public/space/worlds` into the built folder's `space/`, or it stops with "cannot be decoded".
