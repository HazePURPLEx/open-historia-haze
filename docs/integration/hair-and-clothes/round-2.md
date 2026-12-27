# Hair and clothes, round 2: the ten people

27 December 2026, loose clothes thread, branch `claude/project-thread-kl3xso`, on top of `claude/project-thread-fk59se` `205381736`.

Six women (1.53 to 1.83) and four men (1.70 to 1.98), thin to heavy, stood in eleven outfits, with five long hairstyles on the women, from the front, the side and behind. The twelfth, his long coat, was looked at only at the collar.

![Above as it was, below as it is](round-2.webp)

## The faults, worst first

1. **A tucked-in shirt came through a heavy man's chinos** below the waistband, and the front of all his trousers crumpled under the belly. Mended.
2. **On a heavy man in a hoodie or jumper his fingers sink into his thigh.** Not mended: this is the movement code. `push2` (`pair.js`) looks for the hand on the line from the shoulder through the wrist; a thick sleeve holds the elbow out, so the real hand points further in than that. For Claude E.
3. **Leggings had a ledge under the seat**, seen from the side, and dark smudges there. Much less now, not gone.
4. **A top tucked into a skirt came through the waistband behind** in ragged nicks. Mended; a very small one is left here and there.
5. **Stitching on the mini skirt and the jeans was broken** into long dashes with gaps. Mended.
6. **Dark jeans showed square blotches.** Mended. Each picture is about 60 KB larger.
7. Small, left: the middle seam of the mini skirt bends a little where her hip leans; a T-shirt's hem has a dent by a heavy man's hand; the pencil skirt has a round shadow behind, which is the lamp's and not in the cloth.

Fine on everybody: her T-shirt, blouse, blazer, hoodie and dress; his shirt, T-shirt, joggers, hoodie, jacket and tie.

From the board: B-532, the dark line where the coat's collar ends, didn't show on a usual or a heavy man. B-515, the step beside the fly, is only a faint shade now.

## What changed

- `slanting` (`layers.js`): trousers go down from a grown belly in a slant to the thighs. Nothing moves on the usual body, and the legs never do. A loose shirt in trousers is left out from 3.4 cm below the edge while he stands (7.5 before, and still when he sits).
- `bandOf` (`wear.js`): a tucked-in top is kept inside the band where the band really is, also in the hollow of the back.
- `wardrobe.py`, `bridged`: what is tight goes over the fold under the seat. `trims.py`, `along`: stitches are counted along the edge itself.
- Made anew: her mini skirt, jeans and leggings, his jeans. Their small pictures are drawn again.

## Checked

449 near tests pass, four of them new (a slant on four pairs of trousers). The soak test: nothing grew after 10 of 24 people. Not run: the full suite, the head-shape tests, Firefox. AI requests: unchanged.

## Suggested notice lines

- "Trousers sit properly on heavier people, and a tucked-in shirt stays tucked in."
- "Jeans, the mini skirt and leggings are more finely made."

## Next

Sitting down. A tall heavy man in a T-shirt shows a strip of belly over his trousers, and skin by his thumb comes through the hem (B-526). Both were there before.
