# How the pictures of Mars were drawn

Not game code: the drawing tools behind [the film](../mars-turning-green.mp4) and the picture, for whoever builds job 6 to take the recipe from.

`synth.py` makes the heights from the measured ones. `prep.c` works out lakes, rivers, damp places and two cloud maps, once. `globe.c` draws the planet and `ground.c` the land, each from the same numbers: air, warmth, water, life. `film.py` and `cut.py` put the film together.
