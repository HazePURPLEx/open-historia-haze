# A look of their own for humans

Branch `worlds/human-look` (the suits, pull request 18), started from `a0467d505`. What comes after the suits is on `claude/project-thread-f8mgzk`, so that the pull request stays as it is. The guide is `docs/integration/space-age/next/human-look.md`.

## Done
- **Suits: approved by the owner on 29 December and built into the game.** One shape for everybody, worn by worker, pilot and guard (`src/Game/Space/human/suits.js`; what it is made of, `shaped.js`). Who wears one: `talk/town.js` (`suit` on a row): whoever works where there is neither dome nor air, and three of the strangers when there are domes (landing field, garrison, mine first). `walk/afoot.js` dresses them, `arms/people.js` lets them stand outside a dome and changes to the light shape from 13 metres. The same suits hang in the racks by the doors (`human/abroad.js` says where, `furnish.js` and `things.js` pass it on, `hanging` in `suits.js` draws them).
- Seen in the built game (a game of 2041 on the Moon): pilot and guard outside, talking to one, the racks in the test page.
- **First vehicle, an open runabout with two seats:** files made (`scripts/space-age/vehicles/`, `public/space-age/vehicles/`), drawn by `src/Game/Space/human/vehicles.js`, which nothing in the game uses yet. Shown to the owner; waits for a yes. Pictures `car-front`, `car-close`, `car-back`, `car-side`.

## Next
1. Suits: the pull request into `try/editor` is open. Not tried: a real graphics card; the phone.
2. The runabout, after the owner's yes: standing at the first camp, the mine, landing fields and garrisons (`human/cargo.js` and `yards.js` are the Main team's: ask first). Then more vehicles.
3. Rooms, the owner's models. Each a picture first.

## To make the suit again
`node scripts/space-age/suits/body.mjs /tmp/w`, then `python3 suit.py /tmp/w/him.json /tmp/w/p`, then `python3 bake.py /tmp/w/him.json /tmp/w/p <whole path>/public/space-age/suits/suit.glb 2048`. About three minutes in all. For a vehicle: `runabout.py` in place of `suit.py`, and `python3 ../suits/bake.py - <folder of shapes> <out.glb> 2048 runabout.py`.

## To see it in the game
`docs/integration/space-age/next/playing.md`. The one who plays has to be on that world: `hisSpace.age.him` in the game's `world.json` (`at` the colony, `left` and `due` before today, `with: []`), then "Walk here" on the world's card.

## Traps
- WebP throws colours away where alpha is 0: dust and glow lie in the blue of the bumps, never in alpha.
- Shade is evened out over places that look the same way only. Without that, thin straps take the shade of their own backs and get spots.
- `fast_simplification` tears holes; `lighter.mjs` (meshoptimizer) does not. It has to be in `node_modules` and is not in `package.json`.
- Caps and leg plates cast no baked shade on what lies under them: the cap slides when the arm hangs, and the pilot has no leg plates.
- The glb holds two shapes, near and far (`_LOOK`: colour and dust at each point). Its points lie on edges, where all is worn and dark: `bake.py` takes the colour from round about.
- The glass throws no shadow: `userData.clear` on it, which `arms/people.js` and the test page read.
