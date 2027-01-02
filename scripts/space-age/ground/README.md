# The ground and the stones near somebody on foot

`public/space-age/ground/` is made out of these, all CC0 (Poly Haven, https://polyhaven.com/license). No credit is owed; their makers are named all the same.

| File | From | By |
| --- | --- | --- |
| `sand.webp` | "Sandy Gravel 02" | Dario Barresi |
| `crust.webp` | "Dry Ground Rocks" | Rob Tuytel |
| `gravel.webp` | "Gravel Floor 02" | Jenelle van Heerden, Dimitrios Savva |
| `rock.webp` | "Rock Face 03" | Dario Barresi, Rico Cilliers |
| `stones.bin`, 1 and 2 | "Moon Rock 03", "Moon Rock 05" | Greg Zaal, Rico Cilliers, Jenelle van Heerden |
| `stones.bin`, 3 and 4 | one each of "Rock Moss Set 01" and "Rock Moss Set 02" | Kless Gyzen |

`grounds.py` takes each surface's 1k `_diff`, `_nor_gl` and `_disp` pictures and sets four grey ones out two by two: how it leans east, how it leans south, how light it is, how high it is. Colour is left out, because every world gives the ground its own. `stones.mjs` makes each stone light: 3200 triangles for near, 110 for far. `src/Game/Space/walk/scans.js` reads both.

## The ground at one's feet on the made worlds

`public/space-age/made/underfoot/` is made by `underfoot.py` (how each picture is laid out stands in it) and drawn by `src/Game/Space/made/join/underfoot.js`. All CC0: Poly Haven (https://polyhaven.com/license) and ambientCG (https://docs.ambientcg.com/license/).

| File | From | By |
| --- | --- | --- |
| `sand.webp` | "Dense Sand" | Dimitrios Savva |
| `gravel.webp` | "Rock Ground 02" | Rob Tuytel |
| `slate.webp` | "Dark Rock 02" | Amal Kumar |
| `plates.webp` | "Rock Boulder Cracked" | Dario Barresi, Dimitrios Savva |
| `crust.webp` | "Rocks Ground 08" | Rob Tuytel |
| `salt.webp` | "Mud Cracked Dry 03" | Dario Barresi, Dimitrios Savva |
| `scree.webp` | "River Small Rocks" | Rob Tuytel, Rico Cilliers |
| `ledge.webp` | "Rocks Ground 06" | Rob Tuytel |
| `grass.webp` | "Sparse Grass" | Amal Kumar |
| `rock.webp`, `ice.webp`, `snow.webp` | "Rock030", "Ice004", "Snow010A" | ambientCG |

Look for traces of people before taking a picture: "Snow 01" has boot prints in it.
