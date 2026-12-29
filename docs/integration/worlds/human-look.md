# A look of their own for humans

Branches: `worlds/human-vehicles` (the vehicles, pull request 26), `claude/project-thread-f8mgzk` (what is being made now: rooms, the owner's throne and crown). The suits have joined. The guide is `docs/integration/space-age/next/human-look.md`.

## Done
- **Suits: approved by the owner on 29 December and built into the game.** One shape for everybody, worn by worker, pilot and guard (`src/Game/Space/human/suits.js`; what it is made of, `shaped.js`). Who wears one: `talk/town.js` (`suit` on a row): whoever works where there is neither dome nor air, and three of the strangers when there are domes (landing field, garrison, mine first). `walk/afoot.js` dresses them, `arms/people.js` lets them stand outside a dome and changes to the light shape from 13 metres. The same suits hang in the racks by the doors (`human/abroad.js` says where, `furnish.js` and `things.js` pass it on, `hanging` in `suits.js` draws them).
- Seen in the built game (a game of 2041 on the Moon): pilot and guard outside, talking to one, the racks in the test page.
- **Vehicles that stand about: approved on 29 December and built in.** An open runabout, a closed rover with six wheels (`cruiser`) and a loader with a case on its forks. Shape and paint in `scripts/space-age/vehicles/`, files in `public/space-age/vehicles/`, drawn by `src/Game/Space/human/vehicles.js` (`things.js` asks for them: the set is `VEHICLES`, the name is the kind). Where they stand: `quarters.js` (first camp, mine, works, garrison, building site, lab) and `pad.js`. `furnish.js` puts the closed rover in the widest place of every street plot. The plain one of `rover.js` is gone. Pictures: `both-*`, `load-*`, `ride-*`, `cruiser-*`, `loader-*`.
- **Rooms behind the windows of homes: the living room was approved on 29 December, and more were asked for.** Kitchen, bedroom, study and an office, drawn and built the same way. Blender draws the room from three eyes (`scripts/space-age/rooms/`: `python3 draw.py living /tmp/r 1024 40`, then `lay.py /tmp/r <whole path>/public/space-age/rooms living`); `src/Game/Space/human/homeRooms.js` holds the pictures and the piece of shader that looks into the depth of each, so that it is right from the side too. `walk/stuff.js` has one hook for it; the Main team wants to be asked before more is changed there. Pictures `rooms-day`, `rooms-night`, `rooms-row`. Known: a slightly jagged edge at the ceiling lamps by day; offices at the works show the same living room.

## Next
1. Suits: the pull request into `try/editor` is open. Not tried: a real graphics card; the phone.
2. Vehicles: pull request 26. Not tried: a real graphics card; the phone. Next to them the grey barrier of the building site and the foot of the white mast at the first camp look poor: the same treatment, a picture first.
3. Rooms, the owner's models. Each a picture first.

## To make the suit again
`node scripts/space-age/suits/body.mjs /tmp/w`, then `python3 suit.py /tmp/w/him.json /tmp/w/p`, then `python3 bake.py /tmp/w/him.json /tmp/w/p <whole path>/public/space-age/suits/suit.glb 2048`. About three minutes in all. For a vehicle: `runabout.py` in place of `suit.py`, and `python3 ../suits/bake.py - <folder of shapes> <out.glb> 2048 runabout.py`.

## To see it in the game
`docs/integration/space-age/next/playing.md`. The one who plays has to be on that world: `hisSpace.age.him` in the game's `world.json` (`at` the colony, `left` and `due` before today, `with: []`), then "Walk here" on the world's card.

## Traps
- A vehicle needs the ground under it darkened (`-under.webp`, made when `STANDS = True`), or it seems to float.
- A place lights its things by `onBeforeCompile`. Setting that again throws out what `stuffOf` does: use `lit()` of `shaped.js`, which keeps both.
- Small parts that lie flat in a big smooth one (lamps, slots) get black or red spots in the light shape: let them stand out 5 cm, or give that part more triangles.
- WebP throws colours away where alpha is 0: dust and glow lie in the blue of the bumps, never in alpha.
- Shade is evened out over places that look the same way only. Without that, thin straps take the shade of their own backs and get spots.
- `fast_simplification` tears holes; `lighter.mjs` (meshoptimizer) does not. It has to be in `node_modules` and is not in `package.json`.
- Caps and leg plates cast no baked shade on what lies under them: the cap slides when the arm hangs, and the pilot has no leg plates.
- The glb holds two shapes, near and far (`_LOOK`: colour and dust at each point). Its points lie on edges, where all is worn and dark: `bake.py` takes the colour from round about.
- The glass throws no shadow: `userData.clear` on it, which `arms/people.js` and the test page read.
