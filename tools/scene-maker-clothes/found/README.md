# Clothes from a found model, fitted to our body

For a garment that comes as a finished model with its own picture (a .glb), not cut here. The result is the same kind of file as every other garment (`her.<key>.bin`, `her.<key>.webp`) and one more: `her.<key>-c.webp`, its own colours.

Needs `requirements.txt` one folder up, and `xatlas`. Run in an empty folder, not in the repository; the original model never goes into the repository.

1. `crimson_1_read.py model.glb`: reads the model, welds it, tells the pieces apart, prints its widths beside the body's.
2. `crimson_2_fit.py`: size and place, height by height; the sleeves are led along our arm; the jeans are pushed clear of the skin.
3. `crimson_3_open.py`: which side of the cloth can be seen.
4. `crimson_4_clear.py`: the top is pushed clear of the body and of a smooth shape round the hips of the jeans (not the raw jeans, or the belt prints through).
5. `crimson_5_make.py jeans`, then `crimson_5_make.py top`: thins it, keeps the outer side and as much lining as can be seen, lays out a new picture, takes over colours, folds, shade and metal, gives it bones, finds the skin to hide, writes the files into `out/`.

The second set, Shadow Rogue, whose model was one body in six closed pieces: `rogue_1_read.py model.glb`, `rogue_2_thin.py`, `rogue_3_boots.py`, `rogue_4_body.py`, then `rogue_5_make.py` with `top`, `bottom`, `shoes` and `over`.

The third, Moonlit Ribbon Couture, one body with a pleated skirt: `ribbon_1_cut.py model.glb` (tells top and skirt apart), `ribbon_2_hem.py` (cuts them along smooth lines), `ribbon_3_fit.py`, `ribbon_4_close.py` (thin cloth that lies on her, a clean back, the waistband closed), `ribbon_5_sheet.py narrow` (the skirt as one sheet of cloth, no wider at the sides than her arms leave room for), then `ribbon_6_make.py` with `top` and `bottom`.

The fourth, a denim jacket, a printed shirt and a skirt: `rogue_1_read.py model.glb`, `denim_1_thin.py`, `denim_2_split.py` (tells the jacket from the shirt it is one piece with), `denim_3_outer.py` (the jacket's outer side alone), `denim_4_fit.py`, `denim_5_lining.py` (a plain lining behind it), `denim_7_make.py over`; then `denim_6_skirt.py`, `ribbon_5_sheet.py .0135` (how far below the ragged top edge it begins) and `denim_7_make.py bottom`.

The fifth, a swimsuit that is only a front: `siren_1_read.py model.glb`, `siren_2_back.py` (a back, a band and a smooth cloth beneath, over all the places where our body has no skin), `siren_3_fit.py` (the front unrolled on to that; the straps led over the shoulders to their knot; the bows set on the hips), `siren_4_make.py`.

The sixth, a top and a skirt worn as one dress: `evening_1_read.py model.glb`, `denim_6_skirt.py 1.05 .46 .25` and `ribbon_5_sheet.py .012` (the skirt; the plain sheet only says where its outer side is), `evening_2_top.py` (the top, its back made higher, its chains laid over the skirt's band, a ribbon round the neck; the inner side of the cloth put back behind the outer), `evening_3_make.py`.

The seventh, riding leathers that are open at the front and back: `rogue_1_read.py model.glb`, `leathers_1_fit.py` (the leathers on our legs), `leathers_2_make.py` (jeans of our own in the openings, then all of it as one).

Steps 1 to 5 are particular to a garment only in their numbers. `make.py` and `fitv.py` are for any garment.

Looking at it: `../look.mjs` for still pictures and `walk.mjs` for a walk (`OVER=out LOOK=look.json node walk.mjs folder frames yaw width height`).

What went wrong and what mended it:
- Both sides of the cloth must be moved alike (`together`), or the lining comes through.
- Below the knee a flared leg moves by height alone (`flared`). With bones found panel by panel, the panels slid apart as the knee bent.
- Bones are smoothed for a hand's breadth where a sleeve begins, or the neckline has a kink.
- Skin is hidden only where no direction out of it is free, with a wider margin at an open neckline.
- There is no skin where the underwear always is: `lining` closes that in the garment's own cloth, or one looks through the body.
- Boots with a heel are fitted to the foot turned up by `heel`; all skin in them is hidden (`hide`), or the heel and toes came out.
- A cape is pushed clear of the skin only a little (6 mm), then moved out evenly: pushed further, its clasp was crumpled.
- What pushed a thick cloth out is evened over what lies near it (`even`, `rogue_4_body.py`), or its trim crinkles. A model's hood is far too big for our head: `hooded` brings it down.
- A model's foot is not ours: boots are led along our own foot place by place (`rogue_3_boots.py`), and must stay outside the heeled foot, or `make.py` takes the lining for the outer side (dark patches at the ankle).
- A hood goes with the head, the cape with the shoulders, and what is between with both (`bones`).
- In the page: `belted` in the file's meta keeps a belt from being pressed flat under a top, and the top goes out over it.
- The light version is thinned from the points with their picture places, or wrong patches of colour showed on it.
- The back of a flare keeps a little of the thigh's bone, so that it hangs when the knee bends.
- A torn hem or waistband is cut off along one smooth line, with the edge turned in.
- Which side is the outer one is asked of the part of the body it lies on (`facing`): under an arm a sleeve's cloth looked like the lining of the ribs.
- A skirt that stands out more than about 23 cm to the side at the height of the hands swallows a whole hand at every step. Look at one full step from the side.
- A pleated skirt of double, folded cloth tore through itself on a chair. `ribbon_5_sheet.py` makes it anew as one sheet with pleats; the model is then only the source of its picture (`sheet` in `make.py`).
- A wide skirt's bones follow the share the thighs have at that height, or the thighs come through it when sitting.
- A top under a skirt is cut a little below the waistband, or a full waist shows a gap.

- White cloth pushed out of a body follows every bump of the back and looks stained in the lamps. `ribbon_4_close.py` lays one taut smooth piece over it. A model's cloth is also 6 mm thick at our size, which looks padded: thinned to 3 to 4.

After it: a `painted` row in `people/names.js`, the key at the end of its sheet in `page/stills/cells.js`, `node tools/scene-maker-cast/tiles.mjs top.<key>`, a line in the update notice and in the catalogue (add only your own lines: a rebuild rewrites thousands), a line in `CREDITS.md`.
- Where one thin layer of cloth lies on another, the upper has no inner side there and runs out thin at its edges, and little shade is painted in (`least`): a dark ragged line went along the edge as she moved.
- Bows and buckles hang from one place each (`pinned`): on wide hips, point by point, they crumpled.
