# The world of black columns (61 Cygni II)

Branch `worlds/black-columns`. It stands on `worlds/rose-lakes` (pull request 59), whose mirror it uses. The owner has approved the look: walkable pavements of six-sided columns, cliffs of columns with falls, a clear jade sea, pale lines of the tide, the twin world in the sky.

## Where things are
- **Its maps:** `scripts/space-age/basalt/bake.py` writes `public/space/worlds/basalt/` (about 12 seconds): `base`, `heights`, and `twin`, the picture of the other of the two worlds for the sky. Sea level is -1900.
- **How high the land lies and where each column stands:** `src/Game/Space/open/columns.js` (through `open/height.js`, `heights.columns`).
- **The shapes of the columns:** `open/columnShapes.js`, made in the worker with each piece of ground (`open/tiles.js`). The finest pieces are columns all over; the next ones only have the cliffs and what lies at their feet; from the third size on whole bundles stand for single ones.
- **Their look, near and far:** `open/columnLook.js`. **The sea:** `walk/clearSea.js`, with the mirror of `walk/brine.js`. **Falls:** `walk/falls.js`.
- **Walking on the tops:** `walkedOver` in `columns.js`, used by `land/lie.js`.
- **Round a colony:** `walk/basaltLand.js` is a little globe of its own with only this coast on it, drawn by `open/scene.js` like the ground where a ship lands.
- **Places:** `BASALT_LANDS` in `runtime/space/age/basaltWorld.js`: the nine it had, same names, ids and uses; only where they lie is new.
- **Notice:** `2027-01-black-columns`.

## Traps
- `AGAIN` in `columns.js` must be `PERIOD` of `tiles.js` (it can't be imported: the two files need each other); a test looks after it.
- The water must be hidden while the mirror is drawn, or it is drawn from itself.
- Triangles: one place shows about 4.6 million all round, a quarter to a third of them in the picture. `CLOSE` and `bundled` in `columnShapes.js` decide it. With single columns one size further it was 11.6 million.
- Pictures of the ball: give it the world's own bars (42, 60, 92, 0). With less water its sea floor lies dry.
- `walk/basaltLand.js` makes its pieces in the picture's own thread: about 4 seconds in all before a colony is entered on a slow machine, then now and then one of 20 to 60 ms while walking.

## Next
- Nothing is planned. What its card says and what the AI hears has not been changed.
