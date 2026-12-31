# Vehicles one drives

How the rover was made, how it drives, and how to add another vehicle. Branch `claude/project-thread-3cnyvr`. Where the work stands and what is next: `driving.md`.

**One vehicle is one description.** `src/Game/Space/drive/kinds/runabout.js` says all that makes the rover what it is: body, wheels, weight, springs, speed, grip, jets, where it is solid, seats, camera, sound. The rest of `drive/` knows no particular vehicle.

| File in `src/Game/Space/drive/` | What it does |
|---|---|
| `kinds/runabout.js` | the description; every number is explained there |
| `car.js` | how it moves: pure sums, no picture, no keys |
| `floor.js` | what it stands on and bumps into: ground, stones, walls, deep water |
| `model.js` | its shape on the screen: wheels turn, steer and spring; the driver sits in it |
| `trail.js` | wheel marks and dust |
| `ride.js` | getting in and out, the camera, all of the above together |
| `onMade.js` | the same for the trial pages of the made worlds |

In the game: `land/rover.js` puts it into the world, `runtime/space/age/rover.js` keeps where it stands in the save.

## The rules it follows in the game
- It is free with the ship. By his landed ship he presses V and it comes down beside it. E gets in and out.
- It stays where he leaves it, after saving and loading too, and the map of that world shows it.
- When his ship lands again anywhere, it is back aboard. It can't be lost.
- It is there on moons, on planets where nobody lives and at his own colonies. Not on Earth and not in the cities of other peoples.
- Only in a game built with `VITE_MADE_WORLDS=1`, so far.

## How the model was made
1. **Shape:** `scripts/space-age/vehicles/runabout.py` describes every part as a formula (`suits/field.py`): 3.4 m long, front towards +z, wheels standing at y 0. `python3 runabout.py - <folder>` writes the parts.
2. **Paint:** `runabout_paint.py` says for each part its colour, wear, dust and how dull it is.
3. **Bake:** `python3 ../suits/bake.py - <folder> <out.glb> 2048 runabout.py` makes it light and writes the pictures beside it: `-skin` colour, `-bumps`, `-rough`, `-under` (the darkening of the ground below it).
4. **Files:** `public/space-age/vehicles/`. It is the same runabout that stands about in the colonies.
5. **Moving parts need no bones.** `model.js` marks each point by the name of its part (`body.with`): how far it goes up and down with the wheel, whether it steers, whether it rolls. The graphics card turns them. The arms bend between two distances from the middle. So the whole vehicle is one drawing call.
6. **The driver** is the suit from `public/space-age/suits/`, bent once into the seat: hips, hands and feet are given by `seats`, knees and elbows follow. A second drawing call. The visor is dark, so no face is needed.

## How it drives
- `car.js` counts 120 small steps a second, whatever the pictures do. At each wheel it works out how far the spring is pressed and what the tyre can hold ahead and sideways. Slopes, slides, jumps and tipping follow from that.
- **Gravity** is each world's own (`runtime/space/pull.js`).
- **The hold on light worlds:** under 7 m/s² small jets press it onto the ground as if the world pulled that much. Without them it took 47 m to stop on the Moon; with them 16. They let go from 0.3 to 1.3 m up, so it still jumps far.
- **Top speed** is 24 m/s, less where it hardly weighs anything: about 14.5 on the Moon (`drive.most`).
- **Bumps:** about 24 spots on the body are asked against stones and walls. A stone throws it up no faster than `solid.kick`.
- **On its side** and lying still for a second, or sliding for three: it is set on its wheels.
- **Deep water** turns it back to the shore.
- **From one place to the next:** the game counts everything from a place near the player and moves that place as he goes (`land/way.js`). `moved(to)` carries the rover over with all its speed.

## Dust and wheel marks
- Marks are four strips laid on the ground as it is drawn, 700 pieces each; the oldest make room. `wheels.mark` is half their width, `wheels.bars` how many bars a metre.
- Dust is thrown where a wheel slips or goes fast, in the colour the ground has there. Without air it falls back at once in bows, higher where the world pulls less. With air it stays and drifts.
- Everything a puff does comes from when it was thrown. Nothing is worked out for it later, so it costs the processor nothing.

## Add another vehicle, step by step
1. **Picture first.** Make the shape and paint as above, or take one that is there: `cruiser` (closed, six wheels) and `loader` stand in `public/space-age/vehicles/`. Show the owner a picture and wait for the yes.
2. Name the moving parts of the shape so that each can be told apart: tyre, rim, hub, guards, arms, spring.
3. Copy `kinds/runabout.js` to `kinds/<name>.js`. Set `body.file`, then `wheels` (measure them on the shape), then `solid.spots` round its outline, `seats`, `out`, `camera`.
4. Set `weight` and `springs`. Standing still, the springs should be pressed about halfway. A heavier vehicle takes larger `turns`, not a larger weight: everything is counted for one unit of weight.
5. Run `node --test src/Game/Space/drive/car.test.js` with your kind in place of the runabout. It drives eight worlds by script: it must not fall over, get stuck or fall through the ground.
6. Photograph it (next section) and judge it as a stranger would: do the wheels touch the ground, does the driver hold the wheel, is there dust, are the marks as wide as the tyres?
7. In the game, hand your kind to `createRover({ kind })` in `land/scene.js`.

**What the shared part can't do yet:**
- Four wheels only: `car.js` and the wheel lines in `model.js` count to four. The six of the `cruiser` need both changed.
- One seat with somebody in it. More seats may be described, but only the first is filled.
- No hovering or flying vehicle: that needs a file of its own in place of `car.js` with the same answers (`car`, `put`, `moved`, `step`, `spot`, `axes`).
- The save keeps one rover and not which kind. A second kind needs its key written there, with the runabout where none is written.
- Which vehicle he owns, what it costs and how he picks one are rules: ask the owner first.

## The tools
- **Scripted drives:** `node --test src/Game/Space/drive/car.test.js`; `TELL=1` before it says how far it came on each world.
- **Photographs:** `RATIO=2 node scripts/space-age/made-worlds/drive.mjs <folder> <shots.json> p:trappist-1:1 moon`. A shot is `{ name, keys, from, at, fov, get }`: which keys are held and for how long, and from where the picture is taken (`drivePage.js`).
- **A page to try it on:** `DRIVE=1 node scripts/space-age/made-worlds/wildBuild.mjs <folder>/index.html <pictures> "Mars=mars"`.
- **On the real ground of the game, in seconds:** `VITE_MADE_WORLDS=1 node scripts/space-age/land-test/build.mjs <folder>`, serve the folder, open `/#still` and call `land.build({ place, base, rover: null, mines: true })`, `land.landing.goOut()`, `.drop()`, `.ride()`, and `land.picture(1 / 20)` for each step of time.
- **In the built game:** see `moon-in-the-game.md` for the build and the saves.

## Traps
- **The wheel numbers are exact.** Rounding the five spots round a tyre by a thousandth left the rover lying on its side for ten seconds on one world. Run the drives after every change.
- **It must stand on the drawn ground,** not on the smooth sum behind it, or the wheels sink in or float.
- **Stones are height sheets** (`made/stops.js`). Those without one are walls only, and one can't stand on them.
- **All four wheels are added up first and then applied.** One after the other it drifts to the side of the first.
- **Marks and dust are ShaderMaterials** and need the place's own light and haze handed in (`air`), or they glow at night and shine through fog.
- **Whoever looks at the page with the mouse:** a picture taken from inside a hill shows nothing; the camera is held above the ground in `ride.view`.
