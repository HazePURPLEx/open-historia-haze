# The people of the scene maker

A PC game has a 3D scene maker: a room, up to six characters, poses and moves. Its characters are adults (at least 1.50 m her, 1.60 m him) and wear clothes. The better pair, a woman and a man, is finished and is in `app/`.

## Look first
- `pictures/step1-heads.jpg` to `pictures/step6-in-the-maker.jpg`: a picture of each step.
- `app/`: the maker as it runs now, on the new people (`npm install`, then `node tools/serve.mjs` and open it). The people are `app/js/people/*` and `app/assets/people/*`.
- `CONTRACT.md`: what the people give to the rest of the page. It has stayed the same.
- `work/a1/new/`: the same people, where they are made. Change them here, look at them in `body.html`, then copy `js/people/*` and `assets/people/*` into `app/`.
- The scripts name folders under `/home/claude/maker`: change them to where you are.

## How they are made
Clone MB-Lab (https://github.com/animate1978/MB-Lab, AGPL-3.0) and MakeHuman (CC0) into `src3d/` first.
1. `work/a1/mb/all.sh`: bodies, faces, skin pictures and sliders, from MB-Lab. (`choice.py` holds the choices of face and body, `sliders.py` every slider.)
2. `work/a1/clothes.sh`: every garment, cut and dropped on the new bodies.
3. `node work/a1/stills.mjs`, then `python3 work/a1/stills.py`: the little pictures on the maker's page.

## What is done
1. Heads: less blusher, her upper lids lower; blink, smile, open mouth and tongue checked.
2. Every garment fitted to the new bodies and looked at in the ready poses.
3. All sliders of `names.js` on the new bodies, with the same keys and ranges.
4. `meta.regions`, `headR` and `bodyR`: one number a point.
5. `look.show`, `peel()` and `takeOff()` work.
6. In `app/`, with new little pictures. Both people together are about 134,000 triangles; a slider takes about 25 ms.

## What is not perfect
- The hair is still the old hair (branch `maker/hair`). It was made for the old heads, so the hairline sits a little high.
- When she lies down in a skirt with a hand on it, the hand sinks into the cloth. The old people did this too.
- Crossing the legs in a skirt leaves a small crease at the hem over the knee.

## Rules
- Humans always have at least plain, opaque underwear on, and the skin under it is not in the files.
- Adults only. Nobody is made to look like a real person, and nothing is copied from a photo of one.
- Sources: your own work, MB-Lab (AGPL-3.0), MakeHuman (CC0) or CC0. Name them in `app/CREDITS.md`.
- Hair is another job (branch `maker/hair`): keep the old hair for now.
- It is a PC game: no phone work.
- Push to this branch, `maker/people`, with ordinary pushes, never force. Put a picture of each step in `pictures/`.
