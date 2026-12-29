# A look of their own for humans

Branches: `worlds/human-rooms` (the rooms, pull request 29), `worlds/human-finery` (throne, crown, barrier, mast, jump drive and bare ground; built on top of the rooms). The suits and the vehicles have joined. The guide is `docs/integration/space-age/next/human-look.md`.

## Done
- **Suits: approved by the owner on 29 December and built into the game.** One shape for everybody, worn by worker, pilot and guard (`src/Game/Space/human/suits.js`; what it is made of, `shaped.js`). Who wears one: `talk/town.js` (`suit` on a row): whoever works where there is neither dome nor air, and three of the strangers when there are domes (landing field, garrison, mine first). `walk/afoot.js` dresses them, `arms/people.js` lets them stand outside a dome and changes to the light shape from 13 metres. The same suits hang in the racks by the doors (`human/abroad.js` says where, `furnish.js` and `things.js` pass it on, `hanging` in `suits.js` draws them).
- Seen in the built game (a game of 2041 on the Moon): pilot and guard outside, talking to one, the racks in the test page.
- **Vehicles that stand about: approved on 29 December and built in.** An open runabout, a closed rover with six wheels (`cruiser`) and a loader with a case on its forks. Shape and paint in `scripts/space-age/vehicles/`, files in `public/space-age/vehicles/`, drawn by `src/Game/Space/human/vehicles.js` (`things.js` asks for them: the set is `VEHICLES`, the name is the kind). Where they stand: `quarters.js` (first camp, mine, works, garrison, building site, lab) and `pad.js`. `furnish.js` puts the closed rover in the widest place of every street plot. The plain one of `rover.js` is gone. Pictures: `both-*`, `load-*`, `ride-*`, `cruiser-*`, `loader-*`.
- **Rooms behind the windows: the living room was approved on 29 December, and more like it were asked for, also for the government building.** Homes (`KIND.wall`): living room, kitchen, bedroom, study. Behind the glass of human towers and of the government's wings (`KIND.office`, `KIND.darkOffice` in `walk/shapes.js`, used by `walk/towers.js` alone): an office and a meeting room. `KIND.glass` and `KIND.blue` are as they were, so no other people's windows change. Blender draws each room from three eyes (`scripts/space-age/rooms/`: `python3 draw.py kitchen /tmp/r 1024 40`, five to seven minutes a room, then `lay.py /tmp/r <whole path>/public/space-age/rooms kitchen`); `src/Game/Space/human/homeRooms.js` holds the pictures (`ROOMS`: an office's name begins with `office`) and the piece of shader that looks into the depth of each, so that it is right from the side too. Pictures `rooms-*` and `offices-*`. Known: a slightly jagged edge at the ceiling lamps by day; the six rooms take about 110 MB on the graphics card; shops, halls and the glass tower with its garden keep the rooms they had.
- **The owner's throne and crown in the hall of the government: approved on 29 December and built in.** `src/Game/Space/human/regalia.js` draws them, `src/Game/Space/walk/seatInside.js` sets them into the hall (black marble and brass under the throne, a pillar with a cushion and a glass case for the crown). Made light by `scripts/space-age/regalia/light.py`; files and credit in `public/space-age/regalia/`. Pictures `throne-*`, `crown-near`.
- **A new barrier and mast in place of the blurred ones: approved and built in.** `VEHICLES` kinds `barrier` and `aerial` in `quarters.js` (garrison, power, first camp) and `pad.js`. The hideout (`hideout/yard.js`) keeps the old barrier. Pictures `barrier-*`, `mast-*`, `camp-mast`.
- **The owner's jump drive in the engine room of the Anvil: approved for that ship alone, and built in.** `scripts/space-age/aboard/jump.py` and `lighter.mjs`; `aboard/things.js` (`jump`), `aboard/plan.js` (`coreAt(z, what)`), `aboard/hull.js`.
- **Bare ground of mine, building site and first camp: approved and built in** (`src/Game/Space/walk/bare.js`). The plot's floor is the world's own ground (`groundStuff` with `trodden`), with small stones, boot prints and tyre tracks along the `paths` that `quarters.js` gives; a cable drum, a barrel, a gas bottle and small flags stand there. The glass world keeps the old floor. Seen on the test page on Mars, the Moon, Venus, the frozen sea, the molten world, the lost machine world and the drowned wood. The camp has 0.32 million triangles more to draw (18 in a hundred, shadows counted). Pictures `camp-wide`, `camp-steps`, `camp-wheels`, `quarter-mine`, `quarter-site`.

## Next
1. The command room of the government, with the owner's data centre as a guide only. A picture first.
2. Hills behind cities that don't all show the same stripes: settle it with `worlds/world-themes` first.
3. In the built game only the ground of the mine and the mast were seen (a colony on the Moon). The hall, the barrier close by, the first camp and the jump drive were seen on the test pages.
4. Not tried for any of these: a real graphics card; the phone; the Windows program.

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
