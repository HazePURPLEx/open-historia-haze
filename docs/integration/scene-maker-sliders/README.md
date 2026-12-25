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

## Still weak
- The mixes picture was taken before the chin dimple was made softer: it is a sharper line there than now.
- On a few heads 2 to 10 tiny triangles fold at the very end of Jaw corner height (his `long`), Cheekbone height (her `almond`), Face width and the nose. None could be seen in the pictures.
- Bridge width and Jaw corner height are quiet from the front; the side shows them.
- With several pushed right to the end at once, a face looks odd, as it should.
- Not tried in the whole game, on his own saves, or with hats and glasses on.

## For the join
- Line for the notice: "Nine more sliders for a face: how far the nose sticks out, its tip, its bridge and between the eyes; cheekbone height, face width, jaw corners, a chin dimple and under the chin."
- START-HERE has no line yet. The maker's words are not in the interface catalog, as before.
- To the AI: nothing more. Asking his yes to put them in "Describe" would add nine words to it.
