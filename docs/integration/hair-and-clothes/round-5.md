# Hair and clothes, round 5: shorts with two legs

27 December 2026, loose clothes thread, branch `claude/project-thread-kl3xso`, with `claude/project-thread-fk59se` `6aa5a0384` in it. Mends only.

![Above as it was, below as it is](round-5.webp)

## Mended

1. **His shorts tore across the lap** with a knee up on the sofa, and stood open underneath when he sat, worst on heavy men. Their two legs were melted into one wall between the thighs, down to the hem, and the inner side of each went half with the other leg. They have two legs now, and each goes with its own. The same for his swim shorts.
2. **The front of his shorts** hung too far off the thigh and stood out where the leg folds. It is cut a little closer. Standing, they look the same but for the gap between the legs.
3. **A loose top stood off in rags** over a thigh that points sideways.
4. **A white square stood up at the tongue of the trainers**, his and hers. It is left out: the shoe closes under the laces.

## What changed

- `tools/scene-maker-clothes/wardrobe.py`, `lower`: `apart`, half of the gap between two wide legs at the hem. Used by `shorts` (his only) in `clothes.py` and `swimshorts` in `swim.py`.
- `bones.py`, `own_legs`: below the crotch (where the cloth, cut off level, first falls in two) each leg of any trousers goes with its own leg. Jeans came out the same as before.
- `people.js`, `#ahead`: how a loose top is laid out over a lap fades as a thigh goes out to the side.
- `shoes.py`: trainers without the strip behind the laces.
- Made anew: his shorts, swim shorts and trainers, her trainers, and their small pictures.

## Checked

Near tests: 486 of 486. New: `legs.test.js` (his shorts, swim shorts and jeans). Soak test: nothing grew after 10 of 24 people. Looked at: thin, usual and heavy men, sitting, standing, a knee up; her shorts and jeans with a knee up. Not run: the full suite, the head-shape tests, Firefox, the lighter clothes. AI requests: unchanged. The pictures can be taken again from `round-5.json` (see [README.md](README.md)).

## Still weak

- With a knee up, a spot of his shorts the size of a fingernail can come through a loose top at the hip, and the inside of the swim shorts' leg shows dark from below.
- Her shorts are so short that they stay whole between the thighs (`gusset`); with a knee up a dark gap shows at the leg.

## Lines for the update notice

- Shorts have proper legs, whichever way somebody sits.

No new strings.
