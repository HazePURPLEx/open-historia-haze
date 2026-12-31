# Empty planets as made worlds: where it stands

All 27 ordinary kinds are made (`src/Game/Space/made/kinds/`). Nothing of it is in the game yet: all worlds change in one update.

- Look at some: `GRAPHICS=high node scripts/space-age/made-worlds/kinds.mjs <folder> start,near,right,hill p:trappist-1:1`. Page to walk on: `wildBuild.mjs`. Tests: `kinds.test.js`.
- `kinds/parts.js` `settled`: `with` (smaller things round a mark), `over` (he looks down over a drop), `water` (he looks at a shore), `facing` (how far off the sun he looks as he arrives), `broad` and `foot` of a mark. He starts where the sun reaches the ground.
- `skyOf`: `seen` is how bright the picture is; worlds of black stone need more.

## What gives a bare world its mood
1. A low sun, 7 to 15 degrees, in the picture as he arrives.
2. Haze in layers: `far` 3000 to 5000, `deep` 150 to 300.
3. A sky and shade in a cool colour against warm ground, or the other way round.
4. Something high on the horizon (`mesas`, `cones`, `stacks`).
5. Something that moves: `plumes`, with `spin` they are whirls of dust that wander.

## Changed in the shared builder
- `look.js` (high graphics): the ground near him has depth and throws small shadows by the height of its surface (`sunk`); under a low sun its grain is softer.
- `far.js`, `scene.js`: hills throw their shade over the plain where there is no city (`hillDepth`).
- `heavens.js`: a sun that stands large is a glowing disc, darker to its rim.
- `weather.js`: more puffs in a column.
- Before: softer cloud edges, wider nets softened where there are no towns, `ember` and `ice` in `net.js` are 12 and 13.

## How wide the shapes of `landWild.js` are, for joining them to real worlds
cones, blisters: `wide[1]`. flows, pieces, downs, crevasses: `wide`. blades, yardangs: `wide` across, times `long` along. veins: `half` times 5. coast: always wide.

## Measured without a graphics card
0.8 to 2.9 million triangles in the first view, 17 to 23 programs, up to 350 pieces. The first picture takes 2 to 6 s (frozen plains up to 9 s with three browsers at once).

## Weak, to be mended
Copper hills of Epsilon Indi I (an empty plain), dirty ice of YZ Ceti d and dark shores of r150-9 (too dark), canyons that are not grand.
Mild, deep blue, dark shores and lava worlds go over the limits of 2.5 million triangles or 330 pieces in some views with high graphics.

## Next
The giants' moons, the Sun's own worlds, and those with a kind of their own and no theme.

Not tested: a real graphics card, Windows' compiler, a phone, long walks.
