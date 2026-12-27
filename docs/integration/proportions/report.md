# Heads, arms and hands of a grown person's size

27 December 2026. The owner, with pictures of a tall woman from the front: "body propations are way off with the new heads".

![Above as it was, below as it is](before-and-now.webp)

## What was wrong

Every body had it, with the old faces and the new ones. Beside [measures of real adults](https://www.ergocenter.ncsu.edu/wp-content/uploads/sites/18/2017/09/Anthropometric-Summary-Data-Tables.pdf) the head was about 13% too small (18.7 cm on a woman of 1.67), the arms 6 to 8 cm too short and the hands small. A head hardly grows with the height, so a tall person showed it most.

## What there is now

- `people/build.js` gives the head, neck, upper arm, forearm and hand a size of their own, once for everybody, after the sliders and before anything is put on. The height stays the one that was asked for.
- A woman of 1.67 has a head of about 21.4 cm, a man of 1.80 about 22.7. Fingertips hang at about 0.40 of the height (0.44 before).
- Standing: arms closer to the body, straighter knees, the head less far forward.
- Glasses, earrings, beards, hair and what the face does grow with the head.
- Somebody whose height was just changed is posed on the legs they have now (`load` in `move/mover.js`). A tall one stood in a crouch in our own picture tool; the editor itself always posed again and wasn't seen to do it.
- The mended hands (`docs/integration/looks-130/hands-2.md`) are in it.

## Checked

Near tests of people, moves, stage and page; `soak.mjs`; pictures of women and men from 1.53 to 1.98, front and side, and of couples talking, hugging, kissing and dancing, short beside tall.

## Weak

- Feet are a little small still, and knees a little high.
- Not looked at on a real graphics card. The full suite is Alpha's.
- A saved pose where a hand rests on something can sit a little differently, as the arms are longer.
- Close by, at half a metre and with bare shoulders, the fold in front of the armpit is a line of small steps, 4 to 7 mm. The skin there is folded together by the hanging arm within one centimetre and goes through itself. Taking the arm hold over a wider strip would mend it and changes the shape of the shoulder, so it is left. From further off it can't be seen.

## Later the same day: hanging hands, and white specks

- **A heavy man's fingers in his thigh.** In a hoodie or a jumper his hand was up to 28 mm inside the leg. The hand was kept clear along the line from the shoulder, but a thick sleeve holds the elbow out and the hand then points further in. `offThigh` (`move/pair.js`) looks once more when the elbow has found its way. Ten people measured, posed and playing: 0 mm now, and the usual bodies stand as they did.
- **White specks on joined hands in a close-up** (Dance hold, Faces). The skin's fine sheen took the root of a colour that can come out a hair below nothing at the very edge of a finger. One such point became a white block when the background was softened. Mended where it is worked out (`people/materials.js`), and the close-up's cleaning (`stage/close.js`) now also catches points far darker than black.
