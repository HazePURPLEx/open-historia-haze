# Handover: the fit of the clothes (`fit`), 25 December 2026

Branch `maker/r1-fit`. Work stopped half-way because the machine ran out of memory. Nothing in the game's own folder (`public/scene-maker/assets/people`) has been changed yet: so far only the tools have.

## The job, as it was given
The clothes there already are, on her and on him, so that they hang and fit like real clothes on every build. Seen at whole length: a vest and a T-shirt hang like a sack; creases are messy, like crumpled paper; the long dress is lumpy in the skirt; trousers have odd bends at the ankle; shoes are lumps with no clear shape (flats, trainers, smart shoes); a bomber jacket's hem stands away from the top under it. Look at every garment in WARDROBE (`src/SceneMaker/js/people/names.js`) from the front, three-quarter and back, on three builds (slim, usual, heavier), list the worst, and put them right, worst first: a clear shape at the shoulder, waist, hip and hem; a few long soft folds where cloth really folds, instead of many small ones; hems, cuffs, collars and seams that read; shoes with a sole, a heel, a toe and laces.

Where it is: `tools/scene-maker-clothes`; the packed garments `public/scene-maker/assets/people/{her,him}.<garment>.{bin,webp}`; in the game `src/SceneMaker/js/people/figure.js` (Tie: how a garment follows the body), `layers.js`, and `clothMaterial` in `materials.js` (only that function: other helpers have the skin and the hair in the same file). Leave underwear and bare skin alone. The keys stay. `wear` makes new things to wear, `swim` swimwear and the like, `moves` the movement: don't do theirs. Quick to draw matters: don't raise a garment's points by much, and keep files about the size they are.

## The rules that hold (from the brief for all helpers)
- Everybody is plainly grown up, 21 or more to look at, and always dressed when photographed. Nothing suggestive; stay out of anything in the code that is.
- Saved people must open as they were: never rename or remove a key, or change what one means.
- Build what is asked and nothing on top. No rules or limits of your own that are not in your report.
- No AI calls. Commit on this branch only; Claude A joins it. Never touch another helper's work.
- Don't touch `public/lang`, `notes.js`, `START-HERE.md`, `anybody.js`, `cast.js` or the board: Claude A does those. List any new words he will read in the report (none so far).
- One heavy thing at a time; no `npm run build`, no full test suite. Near tests only: `node --test src/SceneMaker/js/people/*.test.js`.
- The code's style: long lines, few comments, plain British English.
- Always look at what you make: front, three-quarter, side and back, and say plainly what is still weak.
- Finish by committing, then a short report: the commit, files and sizes, what is weak, new words; and one sheet of pictures, front and side (it was to be `/home/claude/w/look/r1-fit.png`).

## What a machine needs
`npm ci` (three.js; its simplifier is used too), and `pip install -r tools/scene-maker-clothes/requirements.txt`: numpy, scipy, opencv, Pillow, **and numba and scikit-image**. The bodies and garments come with the repo. What is worked out on the way goes in `/tmp/scene-maker-clothes` (`CLOTHES_CACHE`) and makes itself the first time. This was worked out by reading the imports; it has not been tried in a fresh clone.
For real photographs, Playwright and its Chromium as well: say where with `PLAYWRIGHT=<folder of the playwright package>`.

## How to build and look (from the repo's folder)
- `tools/scene-maker-clothes/see/mk.sh him.tee her.dress`: builds, one at a time, into `/tmp/r1-fit/new` (`OUT`). Over 1 GB and about a minute and a half each on the crowded machine. **Make jeans and trousers first**: tops are cut to lie over them.
- Fast pictures, no browser: `cd tools/scene-maker-clothes/see; python3 spec.py a.json u,h,s up,upback,full him.tee him.vest; python3 see.py a.json a.png 340 460 8`. Builds: `s` slim, `u` usual, `h` heavier. Views are listed at the top of `see.py` (`full, fullback, up, upback, low, lowside, lowback, feet, feet0, feetside, hips, neck ...`). `legs.py b.json him.jeans:u` makes three views of the legs. It runs the page's own code in node, poses them standing, and shows clothes in `OVER` (`/tmp/r1-fit/new`) before the game's. No hair, plain light.
- In the page itself: `OVER=/tmp/r1-fit/new node tools/scene-maker-clothes/look.mjs . a.json a.png 400 460 8` (same specs), or `see/photo.mjs` (the helpers' `look3.mjs`, with `cam`).
- When a garment is right: copy its `.bin` and `.webp` into `public/scene-maker/assets/people`. At the end remake the little pictures of the Clothes panel (`stills.py`, how is in its first line).
- `tries/` holds four garments as last built (`him.jeans, him.trousers, him.tee, him.vest`), to start from: copy them to `/tmp/r1-fit/new`. Delete the folder before the branch is joined.

## What is done
1. **A new way of hanging, `hang.py`.** Clothes were dropped as cloth and came out crumpled. Now the shape comes first (a clean field, `tailor.py`: `top`, `legsfield`), then a few long folds are drawn where cloth folds (`folds` for tops and `leg_folds` for trousers in `wardrobe.py`; `flutes` for skirts), then `settle` keeps it clear of the body. `both_ways(down, up)` spans the hollow of the waist; the two numbers (`slope`, `rise` in each garment) say how fitted it is: small hangs straight, near 1 is fitted.
2. Tops are shaped over jeans and trousers from the start (`hang.worn`), so their hems are not pushed out in lumps afterwards.
3. Trouser legs are straight tubes, `leg=(half width at the knee, at the hem)`, whatever the calf or the foot does.
4. Every top, jacket, coat and pair of trousers has its own numbers for this in the code. **Built and looked at: only his T-shirt, vest and jeans.** Those are plainly better in shape, on the usual and the heavier build: no ledge at the hip, straight legs, clean hems.
5. After that look these were changed and **not yet looked at**: the seat of the jeans tore (they were pushed off the loose boxer shorts beneath: `garment.py`, `clear_of_skin`, now leaves those out); a belt loop made a bump in the T-shirt's back (`cloth.main_piece`); the folds across the chest looked like muscles and now fall from the armpits; the T-shirt is looser, the jeans' legs narrower, the vest's armholes further in. Jeans and trousers were rebuilt with this; the T-shirt and vest in `tries/` are from before it.
6. **Shoes: written, never run.** `shoes.py` now has `shaped()` (a last of its own: outline, toe box, instep), soles cut up at the arch with a heel, lifted a little at the tip, a toe bumper on trainers, a tongue, laces and a bow. Expect faults.

## The worst still to do, in order
1. Look at the jeans and trousers in `tries/`; then build and look at his T-shirt and vest again. The vest's armholes had ragged edges on the shoulder, and the T-shirt small torn points at the back of the armpit.
2. **Dresses and skirts** (`gown` in `wardrobe.py`): still lumpy in the game, and in the code half moved: `gown` still unpacks what the old `folds` gave, **so one-piece dresses will fail to build until it is moved over**. `evening`, `dress`, `skirt`, `slip` should use `folds` above the waist and `flutes` below it, then `settle`; `cocktail`, `pencilskirt` and `miniskirt` hardly any folds.
3. **Her jumpsuit** (`clothes.py`): the hems hang below the soles of her shoes. It still calls the old `folds`, `leg_folds` and `drop`, **so it will fail until it is moved over**.
4. Shoes: run all ten, look from the front, the side and above. Before: toes showed through the flats and heels as lumps, trainers were a slab with no shape, ragged edges where the foot goes in.
5. Bomber (made longer, its rib drawn in over the hips, in the code only), then leather jackets, hoodie, jackets, blazer, coats, waistcoat: none built yet.
6. The rest of the tops, both of them, on three builds. On her: two dents under the bust and a lumpy hem at the back; the new shape should cure both. Collars of the shirts and polo stand too wide open, with uneven edges; his tie has a ragged outline on the heavier build.
7. Chinos, joggers, shorts, leggings, her jeans and trousers.
8. The slim build has not been looked at for anything.

## What was next
Dresses and skirts (2), then run the shoes (4). `cloth.drop` is then only needed for the boxer shorts; `crease`, `hold`, `stiff`, `steps`, `grav`, `noise` left over in `gown`'s calls can go with it. Then a sheet of before and after, the new files into the game's folder, near tests, and the report.
