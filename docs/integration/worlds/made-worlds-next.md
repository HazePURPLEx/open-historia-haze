# Made worlds: what comes next

Branch `claude/project-thread-7gh6fi`. Nothing of it is in the players' game, and no pull request is opened before the owner says yes. All worlds change in one update.

## Done
- The Liss' city: canal street, port, market, garden of pools, council, by night and by day; settings low, medium, maximum; far towers no longer flicker.

## Being made: less bland, in this order
1. **Towers** (`kitSpires.js`): `sail0/1`, `wave0/1`, `flower0`, `eye0`, and `hall0`, the hall a tower stands on (metres for a tower 25 wide to each side, scaled evenly). They take the place of `slab*` and `round*` in the row "The towers behind the houses" of `worlds/liss-city.js`. `OF.hull` with skin 4 draws floors in waves.
2. **Squares by night**: warm pools of light, darker parts, richer inlays, something to cross the square for.
3. **Gold by night** turns dark green and speckled (`OF.metal` in `fine.js`, `sheen`).
4. **The council hall's front** (`council` in `kitLiss.js`) is a bare wall from close by.
Then: update the trial page, look at it by day and by night, on all three settings.

## How to look
- `node scripts/space-age/made-worlds/shoot.mjs <folder> <shots.json>` makes pictures. One shot: `{"kind":"made","name":"a","world":"liss-city","hour":"night","graphics":"maximum","w":820,"h":490,"seconds":29,"fov":65,"eye":[30,1.7,-480],"to":[8,34,-700]}`. The size of the first shot holds for all. `NODE_PATH` and `PLAYWRIGHT` point to an installed Playwright.
- `lanes.mjs` finds ships and trains that run through things: run it after moving a building.
- `tryBuild.mjs <file.html> <picture>` makes the trial page.
- Tests: `node --test src/Game/Space/made/*.test.js src/Game/Space/made/crowd/*.test.js src/Game/Space/made/doings/*.test.js`.

## Traps
- No backticks in comments inside shader text.
- Reflections show the towers only a moment after arriving; before that only the sky.
- Patterns are worked out for the size of a point of the screen (`lines()` in `fine.js`), else far towers flicker.
- A target with samples and a stencil needs `resolveStencilBuffer: false`; a clear, two-sided material needs `forceSinglePass: true`.
- `block` entries in `kitCanal.js` and `kitLiss.js` and `made/stops.js` are being changed on another branch (the city's purpose).
