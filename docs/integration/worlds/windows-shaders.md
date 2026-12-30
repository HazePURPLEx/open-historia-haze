# How long Windows needs for a world's shaders

On Windows the graphics card gets its shaders through Microsoft's own compiler. It writes loops out and can take many seconds for one shader, and the game stands still meanwhile unless it is made ready beside the game. The browser on Linux shows nothing of this. So every new world is timed with that compiler. Aim: under about 1 second for each shader.

## Setting it up (once, about two minutes)
On Debian or Ubuntu, as root, with `node_modules` not needed:

    bash scripts/space-age/windows-shaders/setup.sh /tmp/windows-shaders

It installs Wine, `glslangValidator`, `spirv-cross` and a small C compiler, takes `d3dcompiler_47.dll` out of the Windows package of the Electron version the game uses, and builds `fxc.exe`, which asks that file to compile one shader and says how long it took.

## Timing a world
1. Build the landing page: `node scripts/space-age/land-test/build.mjs <built>` and link `public/space` into it as `<built>/space`.
2. Take the shaders out of it, as the graphics card gets them: `node scripts/space-age/windows-shaders/take.mjs <built> <shots.json> <shaders>`. The shots file needs `world` only, as for `land-test/stand.mjs`: `place`, `bars`, `base`, `sun`, `off`. About 40 seconds. Shaders with a fault in them are named.
3. Time them: `bash scripts/space-age/windows-shaders/time.sh /tmp/windows-shaders <shaders>/*.frag | sort -nr`. Three at once are fine: `ls <shaders>/*.frag | xargs -P 3 -n 6 bash …/time.sh /tmp/windows-shaders`.

## Traps
- Wine stops at once with `free(): invalid pointer` when it is started with the whole environment of such a container. `time.sh` starts it with an empty one.
- There are only 16 places for pictures in this compiler. `spirv-cross` numbers them on from one another, so `time.sh` takes the numbers out.
- `average` is a word of its own in newer GLSL: it is renamed on the way.
- One or two of three.js's own shaders can't be turned into HLSL this way. They say so.
- The game goes from GLSL to HLSL by ANGLE, not by these tools. The seconds are near to the real ones, not the same, and a real Windows PC is another matter again.
- **Tests don't see a fault in a shader.** After joining the newest test version, take the shaders again or look at a picture: a name that is gone from `walk/groundLook.js` left the ground of the rose lakes undrawn, and every test passed.

## What makes a shader slow there
- Loops with a function in them that has loops itself, asked for many times over: noise, craters, heights. One loop that asks once is written once (`fly/planet.js`, `works/real/kit.js` LOOPED).
- Sums whose outcome isn't used, but which can't be left out because something asks for a picture in them (`open/columnLook.js` NO_SAND).

## Measured, 30 December 2026
| Shader | Seconds |
| --- | --- |
| an ordinary planet's ground | 0.7 to 0.8 |
| black columns: ground, sea | 0.65, 0.25 |
| rose lakes: ground, brine | 1.2, 0.3 |
| a planet from a ship | 3.4 |
