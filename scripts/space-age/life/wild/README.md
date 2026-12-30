# The plants, animals and firs of living worlds

What is in `public/space-age/wild/` was made here from files of the owner's, all made in Meshy. Those that came on 28 December 2026 are from the Meshy Community, licence CC0 (the owner's word). Those of 29 December 2026 were made on the owner's own paid Meshy plan (the owner's word, the same day):

| File | What it became |
|---|---|
| Several Alien Plants And Trees 2 | `mushroom egg orb cone fingers crystals maw jelly` |
| Several Alien Plants And Trees | `tshelf tspike tshell tbulb tcap tplum tcrown tbud` |
| Midnight Stag Beetle | `beetle` |
| Bestiário do Pântano Encantado | `fly giant croc worm spider drifter boar snail` |
| rhino_beetle_igneous | `lava` |
| Crimson Wyvern | `wyvern` (made darker and redder: `TINTS` in `pack.py`) |
| Glacial Rhinoceros | `rhino` |
| Frostbound Wolf | `wolf` (without its chain and the signs on its forelegs: `pack.py`) |
| Frostfang Arachnid | `icespider` (`light.py` with `skin` 0.0045, for its fur is full of small holes; red eyes made ice blue: `TINTS`) |
| Desert Devil Spider | `reaper` (lighter and a little redder: `TINTS`) |
| Desert Dragon | `dragon` (lighter and warmer; its eyes, which were bare skin, are amber) |
| Abyssal Glow Crab | `glowcrab` |
| "Low Poly Crab" | `hermit` |
| Flame Dancer | `slug` |
| Conifer Collection | `fir01` to `fir24`, `firs-flat` |

And from seven more, made with Meshy and given by the owner on 29 December 2026:

| File | What it became | How |
|---|---|---|
| Ember Blossoms | `ember` | `cut.py` at -0.87; 8000 and 1024 |
| Inferno Bloom | `inferno` | `cut.py` at -0.775; 12000 and 2048 |
| Moonlit Lumina Lily | `lily` | `cut.py` at -0.86; 9000 and 1024 |
| quantum mushroom cluster | `quantum` | `cut.py` at -0.22; 10000 and 1024 |
| Mercy Machine | `nurse` | 12000 and 2048, `skin` 0.0028; its red crosses replaced: `mark.py` |
| Iron Sentinel | `guard` | 12000 and 2048, `skin` 0.0028; rusted: `TINTS` |
| Steel Sentinel | `keeper` | 12000 and 2048, `skin` 0.0028; rusted: `TINTS` |
| Azure Heartstone | `darkrock` | 7000 and 1024; for ordinary planets |
| Infernal Peaks | `spires` | 9000 and 1024, `skin` 0.0045 (without it the far shapes do not get lighter); glows: `GLOW`; for ordinary planets |
| Frozen Waterfall Column | `icefall` | 9000 and 1024; for ordinary planets |

Their colours were brought into those of the world each is on (`TINTS`). The last three are no animals: they go their rounds on the lost world (`src/Game/Space/open/lost/rounds.js`). `rtable rfan rhorn rpipes rdome lglobe lcrook lmoss` have no file at all but their card: they are made in the game (`life/wild/reef.js`, `glade.js`).

The files themselves (3 to 8 million triangles) are not in the repository. The colours and shapes are as they came; only lighter.

Steps, with a Python that has `bpy`, `numpy`, `scipy` and `pillow`:

1. `apart.py <file.glb> <folder> <names>`: cuts a file into its things, left to right, top row first. The folder must be there.
2. `light.py <folder> <name> <out> <triangles> <picture>`: one light shape in three finenesses, and its colours, bumps and shine drawn over on to it. Plants 9000 and 1024, animals 12000 and 1024, the beetle 14000, firs 4200 and 512.
3. `rig.py <out> <rigged> [names]`: joints set by hand, for the animals that walk; turns every animal to look along +z.
4. `pack.py <out> <public/space-age/wild> <rigged> [names]`: the `.bin` and two pictures of each. What glows at night is chosen here, by colour and height (`GLOW`).
5. `flat.py <folder of apart.py> <names> <firs-flat.webp>`: every fir from two sides, for those far off. The 24 names in order.

A file that holds one animal needs no step 1: its points, its places on the picture and its three pictures go into a folder as `apart.py` leaves them. The two of the desert were made with 14000 and 2048.

**To see one on real ground:** `meet/meet.mjs <folder for the page> <folder for pictures> <shots.mjs>`. The ground, the sky and the light are the game's own. The top of the file says what a shot is.

`bark.webp` is what trunks look like from close by: the bumps (red, green) and the light and dark (blue) of Bark007 by ambientCG (CC0, https://ambientcg.com/view?id=Bark007). `bark.py <folder of its 1K pictures> <bark.webp>` makes it.

The pictures `card-<name>.webp` in the book of life are the same light shapes, drawn at 640 by 420.

In the game: `src/Game/Space/life/wild/` (`bring.js` reads the files, `stuff.js` draws, `gait.js` walks, `scene.js` puts them round somebody) and `src/runtime/space/age/lifeWild.js` (which world has which). To use firs elsewhere, for a park say: `bringThing("fir07")` with `wildStuff(all, it, { night, wind: 0.012, glows: 0, dull: true })` near by, and `bringFlat()` with `flatShape()` and `flatStuff(all, map)` far off.
