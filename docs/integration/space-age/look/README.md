# How the pictures of Mars were drawn

Not game code: the drawing tools behind [the film](../mars-turning-green.mp4) and the picture, for whoever builds job 6 to take the recipe from.

`synth.py` makes the heights from the measured ones. `prep.c` works out lakes, rivers, damp places and two cloud maps, once. `globe.c` draws the planet and `ground.c` the land, each from the same numbers: air, warmth, water, life. `film.py` and `cut.py` put the film together.

`ships/ships.py` builds the six ships, with `kit.py`, in Blender's Python (`pip install bpy`): `python ships.py front 100 48`, or `side` for the small ones on the maps.

`nova.c` makes up the heights of Nova Prime (`./nova 3`, then `./prep`), and `nova_pack.py` packs them into `public/nova/`.

`moon.py` fetches the Moon's measured heights; then `./prep 60` (the number is the made-up roughness in metres, 420 when left out) and `python nova_pack.py <folder>`. Of what it packs, `public/moon/` takes the heights, rivers and clouds.
