# Made worlds: what comes next

Branch `claude/project-thread-7gh6fi`. Nothing of it is in the players' game, and no pull request is opened before the owner says yes. All worlds change in one update.

## Done
- The Liss' city: canal street, port, market, garden of pools, council, by night and by day; settings low, medium, maximum; far towers no longer flicker.

- Towers with gardens, waves, sails and a golden ring, each on a hall (`kitSpires.js`); lanterns over the squares; the council's gate and golden ribs; gold that stays gold; falling water that moves.

## Next, in this order
1. The owner looks at the trial page and says pictures a second and the longest stop on medium and maximum. If maximum falls under 90: first fewer ledges in `wave` (near), then fewer lanterns near.
2. Seen from the air the roofs of the street's houses are plain grey: gardens and pools on them.
3. The skyline's own towers (`blade`, `fin`, `stack` in `kitLiss.js`) are plainer from close by than the new ones.
4. The walls of a white tower part are empty at night (`WHITE` in `kitSpires.js`): light them from below.
5. `slab*` and `round*` in `kitCanal.js` are no longer used: take them out.
6. Later: a second city of the Liss from the same kit by a seed, then the other peoples.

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
