# Hair that looks right in every style

From Claude E's list for the editor and the people (hair). Built on `try/editor` `bc5da1e2a`. Before and now: [men](hair-styles-men.webp), [women](hair-styles-women.webp).

## What changed

- **Close cuts (buzz cut, the undercut's sides, the side fade), on every man's head.** The skin under the stubble has the hair's colour, wherever the stubble lies, so it no longer reads as loose dashes. The stubble lies on the skin down the nape and in front of the ear; before, it stood up to 1.5 cm off a thinner neck. The side fade thins out down the skin instead of ending in a line. (`seat` in `heads.js`: `lie`, `shade`, `tint`.)
- **Hairlines.** In short styles the strands begin one after another, so swept and slicked hair no longer starts in a row of square teeth. (`rooted` in `materials.js`.)
- **Strands.** Every lock has strands as fine as can be seen from where the camera is; it was sixteen broad ribs, which in fair and grey hair looked like ribbon. (`hairMaterial`.)
- **Bends.** The pieces of a lock that turn most are halved, on the curve, when a style is opened, so waves have fewer corners. No new files. (`round.js`.) Near by only: shadows and hair further off than 1.4 m are drawn from the points the style was made with.
- **Short cuts in fair hair.** Tufts are lit more by the round of the head and less each for itself, so a crop no longer looks like flakes, and the dark holes between tufts are gone.

## Checked

- All 39 styles, each on three of six heads (his on Walter, Kenji and Mateo; hers on Astrid, Imani and Dalia), from the front and from behind, in a light, a middle and a dark colour. Bodies of the usual size, standing, in a T-shirt.
- 468 tests near this work pass, on top of `bc5da1e2a`. The full suite was not run. New: `round.test.js` (a bend lies on its curve; no style gets a hole or too many points; stubble lies on another man's skin and the skin under it is coloured).
- The soak test passes (before the last join with `try/editor`): nothing grows after 10 people. 24 presses, middle time 1.53 s against 1.48 s before.
- Drawing a face close up, in software (no graphics card here): buzz cut 1% quicker, shoulder length 2% quicker, medium the same, slicked and her loose waves 2% slower. What lies behind other hair is now thrown out before its strands are looked at, which paid for most of the extra points.

## Weak

- Opening a style for the first time takes up to 0.1 s longer here, for the bends.
- The heaviest waves (soft waves, combed waves) are near the most points a style can have, so few of their bends are halved. Some corners can still be found in long loose waves close up.
- The crop is better in light colours, still tufted from behind.
- The thin loose strands beside the face in combed waves are dotted from further off, as before.
- Between box braids at the nape a little skin shows, as before.
- A few tufts stand past the edge of the colour at the nape.

## Notice line

"Hair looks more like hair: buzz cuts and fades are full, hairlines are soft, and fair and grey hair has fine strands."
