# More to change on a face by hand (job 10, Claude J, 25 December 2026)

Branch `maker/r2-sliders`, from `maker/r1-join`. Pictures: [each slider, both ends](nine-sliders.webp), [several at once on heads of every family, smiling and with the eyes shut](together.webp), [the panel](panel.webp).

## What he sees
In the scene maker, Body, nine more sliders, among the ones that were there:
- **Nose:** How far the nose sticks out, Nose tip size, Bridge width, Nose between the eyes.
- **Cheeks, jaw and chin:** Cheekbone height, Face width, Jaw corner height, Chin dimple, Under the chin.

## How it is made
- `tools/scene-maker-faces/hand.py` makes `public/scene-maker/assets/people/{her,him}.faces-hand.bin` (10 KB each). A file of its own, so faces made again do not touch it: **no need to run it again when a head changes.** `hand.py look` draws both ends without a browser, `hand.py check` tries every end on every head.
- The rows are at the end of `SHAPES` in `names.js`, marked `hand: true`. That mark keeps them out of what "Describe" sends the AI (`describe.js`) and out of people made from a name alone (`anybody.js`).
- At 0 everything is as it was: saved people open the same, and 1,000 people made from names came out exactly as before.
- The eyes, lids and lashes never move with them (tested on all 57 heads).
- Cheekbone height moves the skin out and in, not up or down, so the blusher stays put and the cheek stays soft.

## Tried
The near tests; both ends on a woman's and a man's head; mixes on six heads of the four families, with a smile and with the eyes shut; a full beard; the real page: set, undo, redo, put back, and what is saved. Drawn on a machine without a graphics card, at a normal size.

## Round 2, 25 December 16:45 (on `try/editor`)
- The mouth, the ears and the neck stay still now: nearly all the tiny folds were there. Left: three triangles in all, on two of the 57 heads (her `long`, his `africanBroad`), not seen in any picture.
- Bridge width and Jaw corner height show from the front.
- **Glasses sat inside the nose** on the new faces, at 0 too: the bridge was placed from the tip of the nose. It lies on the skin now, and a broad nose holds the frame a little further off (`extras.js`, `#nose` in `people.js`). [All four kinds](glasses.webp).
- Tried with a beanie and a cap on: they sit as they did.

## Still weak
- With several pushed right to the end at once, a face looks odd, and square glasses still touch the side of the widest nose.
- Not tried in the whole game or on his own saves.

## To the AI
Nothing more. Asking his yes to put them in "Describe" would add nine words to it.
