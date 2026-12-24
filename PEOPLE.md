# The people of the scene maker: finish the better ones

A PC game has a 3D scene maker: a room, up to six characters, poses and moves. Its characters are adults (at least 1.50 m her, 1.60 m him) and wear clothes. The ones in it now look plain. A better pair, a woman and a man, was half made. Finish them.

## Look first
- `pictures/a1-stage1b.png`: the new heads, latest. `pictures/a1-stage1-heads.png`: the go before it.
- `app/`: the maker as it runs now, on the OLD people (`npm install`, then `node tools/serve.mjs` and open it; `tools/shot.sh` takes pictures, change its paths to yours). The people are `app/js/people/*` and `app/assets/people/*`.
- `work/a1/new/`: the unfinished new people: `js/people/*` with the new skin, eyes, lashes, brows and make-up, `assets/people/*`, and `head.html` to see the heads.
- `work/a1/mb/*.py`: how they are made from MB-Lab (https://github.com/animate1978/MB-Lab, AGPL-3.0, clone it next to `work/`): `newbase.py` the base, `register.py` fits our skeleton, `rest.py` the rest pose, `sliders.py`, `paint.py` the skin pictures, `export2.py` writes the files. `work/a1/*.py`: how clothes are cut, fitted and written.
- `CONTRACT.md`: what the people give to the rest of the page. It must stay the same: same bone names, same `create`, `setShape`, `setLook`, `rest`, `mouth`, `eyes`, `version`.
- The scripts name folders under `/home/claude/maker`: change them to where you are.

## What is done
Heads of both, fitted to our skeleton. Skin with pores and two kinds of shine. Lid line, lashes, brows as hairs. Make-up in `look.paint = { liner, shadow, lashes, lips, cheeks: 0..1, lipColour, shadowColour }`; `names.js` exports PAINT, LIP_COLOURS, LID_COLOURS; anything left out follows `look.makeup`. Body shapes chosen and fitted, their skin painted.

## What is left, in this order
1. Heads: a little less blusher, her upper lids slightly lower. Check blink, smile, open mouth and tongue.
2. Every garment there is now (tops, bottoms, dresses, nightwear, underwear, shoes, jewellery) fitted to the new bodies, nothing poking through, in every ready pose of the maker.
3. All sliders of `names.js` (SHAPES) working on the new base, with the same keys and ranges.
4. A mark for each point of the head and body (`meta.regions` with "ear.L","ear.R","eye.L","eye.R","nose","mouth"; `headR`, `bodyR`): one number a point.
5. Keep `look.show` (how much of a garment is seen), `peel()` and `takeOff()` in `app/js/people/people.js` working: they are newer than the copy in `new/`.
6. Then swap them into `app/`, check the whole maker still works, and polish: her toned and shapely, him lean and athletic, both natural and very good-looking, with skin like a good photograph.

## Rules
- Humans always have at least plain, opaque underwear on, and the skin under it is not in the files.
- Adults only. Nobody is made to look like a real person, and nothing is copied from a photo of one.
- Sources: your own work, MB-Lab (AGPL-3.0), MakeHuman (CC0) or CC0. Name them in `app/CREDITS.md`.
- Hair is another job (branch `maker/hair`): keep the old hair for now.
- It is a PC game: no phone work.
- Push to this branch, `maker/people`, with ordinary pushes, never force. Put a picture of each step in `pictures/`.
