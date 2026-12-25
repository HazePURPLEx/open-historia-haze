# Faces that move (job 4), by Claude E, 25 December 2026

Branch `maker/r2-expressions`, from `try/editor` `0dd5bf0b9`. Pictures: [before and now](before-and-now.jpg), [a talk, a moment every .08 seconds](talking.jpg).

**What he sees.** A smile lifts the cheeks and narrows the eyes. A laugh shows the upper teeth. Brows draw up in the middle for sad and worried, one alone goes up for amused. Lids go with the eyes when somebody looks up or down. Talking rounds, spreads and shuts the lips. Four more faces to choose: Warm, Amused, Worried, Cross. Faces chosen before keep their names and open in old scenes; they look livelier.

**How.** `people/expressions.js` works out ten more movements once for each body, from where its eyes, lips and teeth are. The lids' two (`narrow`, `stare`) are worked out for each face, in `lids.js`, as shutting already was. `whole` in the same file says what goes with what, for everything that calls `setFace`. `move/face.js` has the faces and the talk; brows go first from one face to the next, the mouth after. The throat (`people.js`) is a small dark bowl behind the teeth: one could see through an open mouth to the room behind. No new files to load.

**Looked at:** both of them; slim and narrow heads; an older one with a beard; the new East Asian and African faces, joined in a spare folder; and the real page, choosing a face from the panel. `tools/scene-maker-expressions/see.mjs` takes the pictures.

**What it costs.** About 15 ms once for each body, and 3 ms more each time a face's shape is changed. The cost while a scene plays was not measured, and it was not tried on a real graphics card.

**Still weak.**
- The skin makes no lines: no crow's feet, no creased forehead. That is for the skin's pictures.
- With the jaw further down than any face or movement here takes it (`open` 1; the most used is .6), some of her lower teeth come through the skin beneath it.
- A glance or a nod isn't tied to what is said.
- The lips shut in 30 thousandths of a second, which is quick. It is `lipsShut` in `play.js`, Claude B's: `* 5` as `* 2.5` would do it.

## Round 2 (job 16), 25 December, 17:00

[Open mouths, three women](open-mouths.jpg). In round 1 the roots of the lower teeth, let down so that they don't show, came out beneath the jaw when a mouth was well open: seen from a little below, a white sliver under the chin. Now the roots go up while the crowns go down, and whatever would still come through is lifted (`expressions.js`). The strip that joined the two rows of teeth at the back is gone, and with it the grey column that showed from the side (`apart`). The skin's round 2 made the inside of a cheek dark by itself, so `materials.js` isn't touched. It adds about 40 ms once for each body.
