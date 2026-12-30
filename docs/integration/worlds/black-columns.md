# The world of black columns (61 Cygni II)

Branch `worlds/black-columns`. It stands on `worlds/rose-lakes` (pull request 59), whose mirror it uses. The owner has approved the look: walkable pavements of six-sided columns, cliffs of columns with falls, a clear jade sea, pale lines of the tide, the twin world in the sky.

## Where things are
- **Its maps:** `scripts/space-age/basalt/bake.py` writes `public/space/worlds/basalt/` (about 12 seconds): `base`, `heights`, and `twin`, the picture of the other of the two worlds for the sky. Sea level is -1900.
- **How high the land lies and where each column stands:** `src/Game/Space/open/columns.js` (through `open/height.js`, `heights.columns`).
- **The shapes of the columns:** `open/columnShapes.js`, made in the worker with each piece of ground (`open/tiles.js`). The finest pieces are columns all over; the next ones only have the cliffs and what lies at their feet; from the third size on whole bundles stand for single ones.
- **Packed small for the graphics card:** `open/columnsPacked.js`, 24 bytes a corner in place of 39. Undone in the first lines of `openStuff` and in `stoneOf` (`open/scene.js`).
- **Their look, near and far:** `open/columnLook.js`. **The sea:** `walk/clearSea.js`, with the mirror of `walk/brine.js`. **Falls:** `walk/falls.js`.
- **Walking on the tops:** `walkedOver` in `columns.js`, used by `land/lie.js`.
- **Round a colony:** `walk/basaltLand.js` is a little globe of its own with only this coast on it, drawn by `open/scene.js` like the ground where a ship lands.
- **Places:** `BASALT_LANDS` in `runtime/space/age/basaltWorld.js`: the nine it had, same names, ids and uses; only where they lie is new.
- **Notice:** `2027-01-black-columns`.

## Traps
- `AGAIN` in `columns.js` must be `PERIOD` of `tiles.js` (it can't be imported: the two files need each other); a test looks after it.
- The water must be hidden while the mirror is drawn, or it is drawn from itself.
- **How heavy it is**, by the falls (its heaviest place), before and after it was made lighter, on 640 x 360 points and drawn without a graphics card: 4.7 to 9.4 s a picture, now 1.5 to 2.8 (an ordinary planet 2.7 to 3.7, the glass world 1.5). Triangles drawn, picture and mirror: 3.9 to 4.5 million, now 2.7 to 3.1 (1.5 and 1.5). Its ground in the graphics card's memory: 558 MB, now 323 (82 and 78); what the program itself still holds of it: 558, now 60. On the wide fields: 1.0 to 1.4 s, 1.4 million, 175 MB. On leaving all of it is cleared away.
- What decides it: `CLOSE`, `bundled`, `FEET` and `SLOPE` in `columnShapes.js`; `HEAVY` in `open/scene.js`. Most of the time went into sums for sand and gravel that are thrown away here (`columnLook.js` NO_SAND), not into triangles.
- Of the 323 MB, 104 are the plain ground and the water of all pieces (about what an ordinary planet has) and 219 the columns: 7.6 million corners, more than two thirds of them of sides, four each. To come much lower, every side would have to be drawn as one thing told in one line (instancing). That would save about 100 MB more, but many graphics cards draw such small things slowly, so it needs trying on real ones first.
- **The ground isn't held twice.** Once the graphics card has a piece, its numbers are let go (`letGo` in `open/scene.js`), so nothing may read `geometry.attributes.….array` of this world's ground afterwards. If the card loses its memory the pieces are made anew. An attribute that is empty from the start must not be watched, or all ground is thrown away again and again.
- The mesh of the columns is scaled (their places are parts of the piece's size): in the shader `turn_` turns without the size, `mat3(modelMatrix)` doesn't.
- The mirror is drawn from coarser pieces (`open/scene.js` asMirrored): half as far, each about a quarter of the triangles.
- Where the single columns end: they sink slowly from half of the way out (STONE_SINKS), and those that stand well over the others (`standsOut`) are drawn on for as far again. Without the feet of far cliffs (SLOPE too high) pale spots show there against the light.
- A column that makes room for a coarser piece sinks as a whole or not at all, its sides together with its top (`slides` in `columnShapes.js`). When single corners sank, or the foot of a side was pulled up to the ground, one saw through far cliffs in small holes. A test watches over it.
- Pictures of the ball: give it the world's own bars (42, 60, 92, 0). With less water its sea floor lies dry.
- `walk/basaltLand.js` makes its pieces in the picture's own thread: about 4 seconds in all before a colony is entered on a slow machine, then now and then one of 20 to 60 ms while walking.

## Next
- One thin sliver of light is left in a far cliff, looking south from the place `low` (about 540 m away, two points wide), where ground of two sizes meets. It was there before the lightening too.
- Nothing else is planned. What its card says and what the AI hears has not been changed.
