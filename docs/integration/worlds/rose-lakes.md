# The world of rose salt lakes (Ross 154 III)

Branch `worlds/rose-lakes`. It stands on `worlds/sulphur-moon` (pull request 46). The owner has approved the look: still rose brine as a mirror, white rims of salt, white towers, a low red star.

## Where things are
- **Its maps:** `scripts/space-age/rose/bake.py` writes `public/space/worlds/rose/` (about 10 seconds). Sea level is -1900; brine wherever the land lies lower.
- **The brine, the rims and where the towers stand:** `src/Game/Space/open/brine.js` (heights, and the look of the ground through `open/ownGround.js`).
- **Its skin and its mirror:** `walk/brine.js`. The mirror is a second, smaller picture from under the brine, up to 2.2 km high.
- **Towers:** `walk/saltTowers.js`. **Cubes of salt:** `walk/saltCubes.js`.
- **The warm horizon under a low sun:** `glow` in a theme's sky (`walk/air.js`, `walk/heavensOn.js`). Nothing changes for a world without it.

## Traps
- `rim_`, `near_` and other short names are taken in `walk/groundLook.js`; a function of the same name doesn't compile.
- All scales of the grain in the ground's sums must be whole ten thousandths, and the squares of rims and cubes must go evenly into 10 km (`open/tiles.js` PERIOD).
- A veined or blotched floor under the brine looks like flesh. Straight edges (cubes) don't.
- Pictures: put the colony of the test page close to where the ship stands, or it is night there.

## Done besides
- **Round a town:** `walk/roseLand.js` lays the same brine, rims and towers into the town's own land, with the same mirror. It lies at one fixed place of the globe (`FROM`), picked so that a tower stands some hundred metres from the houses.
- **Places:** `ROSE_LANDS` in `runtime/space/age/roseWorld.js`. They are the eight it had before, with the same names, ids and uses; only where they lie is new.
- **Notice:** `2027-01-rose-lakes`, an entry of its own.

## Next
- What its card says and what the AI hears is still "One sea from pole to pole, with a few islands in it." New words are with the owner. After the yes: a `ROSE_SAID` beside `ROSE_LANDS`, and its row in `stars.js` (as `SPRINGS_SAID`).
- The hills of old salt far from the brine are plain; no landing place lies there.

## Traps, more of them
- The heights of its map must run evenly through the level of the brine. With a step there every shore seen from a ship shows the squares of the map.
- `paint` and `soil` must agree (`ground/ground.test.js`): the second colour of `paint` is the dust, the third the sand.
- A colony on foot needs its sky (`painted`) in the test page too, or the horizon is grey.
- From space a sea ends in a hard line. For brine (`brine` in `fly/planet.js` and `world/globeGl.js`) the shore fades over the first metres of depth instead; every other world is drawn as before.
