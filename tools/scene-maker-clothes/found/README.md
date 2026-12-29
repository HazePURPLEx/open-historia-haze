# Clothes from a found model, fitted to our body

For a garment that comes as a finished model with its own picture (a .glb), not cut here. The result is the same kind of file as every other garment (`her.<key>.bin`, `her.<key>.webp`) and one more: `her.<key>-c.webp`, its own colours.

Needs `requirements.txt` one folder up, and `xatlas`. Run in an empty folder, not in the repository; the original model never goes into the repository.

1. `crimson_1_read.py model.glb`: reads the model, welds it, tells the pieces apart, prints its widths beside the body's.
2. `crimson_2_fit.py`: size and place, height by height; the sleeves are led along our arm; the jeans are pushed clear of the skin.
3. `crimson_3_open.py`: which side of the cloth can be seen.
4. `crimson_4_clear.py`: the top is pushed clear of the body and of a smooth shape round the hips of the jeans (not the raw jeans, or the belt prints through).
5. `crimson_5_make.py jeans`, then `crimson_5_make.py top`: thins it, keeps the outer side and as much lining as can be seen, lays out a new picture, takes over colours, folds, shade and metal, gives it bones, finds the skin to hide, writes the files into `out/`.

Steps 1 to 5 are particular to a garment only in their numbers. `make.py` and `fitv.py` are for any garment.

Looking at it: `../look.mjs` for still pictures and `walk.mjs` for a walk (`OVER=out LOOK=look.json node walk.mjs folder frames yaw width height`).

What went wrong and what mended it:
- Both sides of the cloth must be moved alike (`together`), or the lining comes through.
- Below the knee a flared leg moves by height alone (`flared`). With bones found panel by panel, the panels slid apart as the knee bent.
- Bones are smoothed for a hand's breadth where a sleeve begins, or the neckline has a kink.
- Skin is hidden only where no direction out of it is free, with a wider margin at an open neckline.
- In the page: `belted` in the file's meta keeps a belt from being pressed flat under a top, and the top goes out over it.
