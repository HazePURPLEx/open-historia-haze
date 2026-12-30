# Shaders of the special worlds, quicker to make ready on Windows

Branch `worlds/quick-shaders`, from `try/editor` 29c335abc.

## Why
Windows' shader compiler (d3dcompiler) writes out every call of a function that has loops in it, and every loop whose number of turns it knows. A picture that asks for its noise in thirty places becomes huge, and the game waits for it the first time such a world is shown.

## Done
Nothing is worked out differently. Whatever asks for its noise many times does it in one loop now, and the loops stay loops, because their end has a number in it that is always 0 (`stays`, never set, which WebGL makes 0; in `fly/planet.js` the `still` that was there already).

| | before | after |
|---|---|---|
| storm giant with its lightning, from a ship | 21.9 s | 2.6 s |
| old copper giant and the giants of other stars, from a ship | 3.1 s | 1.0 s |
| glass world, from a ship | 5.7 s | 3.1 s |
| ground of the hot springs | 2.8 s | 1.9 s |

Seconds of Microsoft's d3dcompiler_47 in Wine on the build machine, the middle setting. Good for comparing, not for saying how long a player waits.

- `world/windsGl.js`: `bends`, `bolts`, `sparks`, `winds`. `fly/planet.js`: only the giant (`GIANT`): its folds, its rings, and how much the rings stop. `world/glassGl.js`: `bent`, `glass_`, `struck`'s cracks. `open/springs.js`: the two loops of `pool_`.

## Traps
- What is asked for in only one branch must still be left out in the others: `break` in the loop does it (the two side samples of a bolt, the finest net of sparks).
- Of the glass world's 3.1 seconds nearly all is the ordinary planet under it (about 3.4 by itself, with things the glass world leaves out). That part isn't touched here.
- A colony's glass (`walk/glass.js`, 1.8 to 6 s a material) isn't touched either.
- Tests don't see a fault in a shader: look at a picture.
