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

## Next
Land round a colony, how it looks from space, landing places, words, notice, tests, pull request.
