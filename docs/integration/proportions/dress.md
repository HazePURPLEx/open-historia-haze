# Clothes with thin straps lie on her

27 December 2026, loose clothes thread, branch `claude/project-thread-kl3xso`, on top of `claude/project-thread-fk59se` `fff9b4c27`. The owner's picture: a cream dress with thin straps, a grey patch in its neckline and a strap that stood off her back.

![Above as it was, below as it is](dress-before-and-now.webp)

## For the owner

Her cream dress, the slip and the camisole now lie on her along the lace and under the straps, standing, sitting, with her arms up or spread wide. A belt on any dress sits at the waist.

## What was wrong

The cup hung straight down from the fullest place of the bust, so its edge stood 14 to 17 mm off her, and from the side you looked in behind the far one. The straps lay 11 to 14 mm off. Both were made that way: neither the pose nor the new body sizes did it.

## What changed

- `wardrobe.py`: `lie_down` lays the top edge on the skin and evens it out below. `skin_under` measures from the real skin, not from the bra's shape.
- `clothes.py`, `swim.py`: the three garments use it, and their straps lie on the skin.
- `garment.py`: a strap follows the skin under it, up with an arm too, by the same four bones from end to end (a fifth one dropped out half way, and it had a kink there). At the peak a strap is sewn to, a bit of the turned-in hem came through as a dark nick, and is left out.
- `people.js`, `materials.js`: thin straps are drawn 14 mm nearer than they lie (6 before), so skin that folds up beside a raised arm doesn't cover them. The height this starts at goes by her own size now.
- `wear.js`: a belt on a dress looks for the narrowest place at the waist only. It went by how the cloth's points happened to lie, and moved by up to 3 cm when a dress was made anew.
- `her.chemise`, `her.slip`, `her.camisole` are made anew. `build.js`, `figure.js` and `fitHead` are not touched.

## Measured, at rest

| | before | now |
|---|---|---|
| Front edge off the skin | 14 to 17 mm | 0 to 6 mm |
| Back edge off the skin | not measured apart | 0 to 4 mm, up to 8 at the spine |
| Straps off the skin | 11 to 14 mm | 1 to 7 mm, mostly 3 to 5 |

## Looked at

Women of 1.53 (thin), 1.68 and 1.83 (fuller): standing, arms up, sitting, sitting with the arms spread; from the front, the side, behind and close to the neckline. Belts on five dresses, usual and heavy.

## His jeans

A line in `looks-130/hands-2.md` tells of skin through his jeans at the right hip, under a T-shirt. About 50 views with the new body sizes, standing, arms up, open and sitting, six bodies, from both sides, behind, and low and close to the hem beside her: no skin anywhere. Nothing was changed. If somebody sees it again, a picture with the pose would help.

## Tests

- Every test that touches the Scene Maker: 432 of 432 pass (`node --test` over the test files that name it). The full suite was not run.
- `tools/scene-maker-speed/soak.mjs`: nothing grew after 10 of 24 people, and what was undone, saved and opened is what it was.

AI requests: unchanged, nothing here goes near them.

## Suggested notice line

"Dresses and tops with thin straps lie on her, at the neckline and over the shoulders, however she sits or lifts her arms."

## Open

- With the arms spread while she sits, the edge under the arm still stands off a little at the side, and one sees in.
- The tip of the far cup stands about 5 mm off, seen exactly from the side.
- The back edge dips a little over the spine, with a soft shadow.
- Hair that lies right on a strap may be drawn behind it. Not seen, but not looked for with every hairstyle.
- The bralette, lace set and bodysuit use the same strap code, but were not made anew: they look as they did.
