# Looks: clothes on fuller bodies (27 December 2026)

Branch `claude/project-thread-kl3xso`. After: [the small faults of the clothes](clothes-faults.md). Bugs: B-531, B-532.

![Before (top row) and after: shorts, a pencil skirt, a cocktail dress, a T-shirt, a coat's belt, a leather jacket, a shirt over a crop top, a dressing gown](clothes-bodies.webp)

## For the owner

Clothes follow heavy, full, very muscular and very thin people properly now. A skirt or a T-shirt hangs straight down from a belly instead of going in again under it, shorts are whole when somebody sits, belts lie on the cloth, and the black crop top no longer shows above a neckline.

Line in the update notice (added to the newest entry):

- Clothes fit fuller bodies better: skirts, dresses and loose tops hang straight down from a belly, shorts stay whole when somebody sits, and belts, lapels and pockets lie on the cloth.

## The faults, worst first, and what was done

1. **Shorts on somebody who sits** (every body): the leg ended inside them, hers were open between the thighs, and a top's hem was torn over them. The leg goes on up in short trousers (`#cover` in `people.js`), hers are cut with a gusset (`wardrobe.py`), and a top is laid on the bare legs beyond them too (`#andLegs`).
2. **Tight skirts and dresses under a belly**: the cloth went in again beneath it, with creases. New: `Tie.hang` in `figure.js`. Whatever cloth is further out at one height, it is nearly that a little lower down. It also does the loose tops. For the usual shape it does nothing.
3. **Belts, lapels, pockets and zips stood off or tore**: what is sewn on now goes with the cloth it is sewn to (`sewnOn`, at the end of `Tie.ease`).
4. **Stains on the leather jacket**: its two fronts were painted over each other. `pieces()` in `garment.py` gives each half a place of its own.
5. **The crop top above necklines, and black points at a shirt's collar** (B-532): its upper part isn't drawn under a top or a dress. Looked at with all 17 of her tops and dresses.
6. **Dark shapes low on the pencil skirt and the cocktail dress** (B-531): slivers in the mesh. `unsliver()` in `garment.py` turns them round.
7. **A dark edge beside an open jacket** on a full chest: the skin goes on in under the front.
8. **The dressing gown's hem** was torn between the hands when they sit: both gowns are cut finer over the lap, laid on it as a skirt is (`Tie.onLap`), and go straight down under a hand. What is worn beneath a gown or a long coat is whole on a lap over trousers and shorts too, not only over a skirt (`lapped` in `people.js`).
9. **A ragged edge along the inside of his thigh** in shorts: the skin under the trunks' legs is drawn too.

## What changed on the usual body

Agreed with Claude E, everything else is as it was:

- the shorts, his and hers;
- the belts of her coat, her jumpsuit and both dressing gowns, which lie on the cloth now instead of standing off at the sides;
- the leather jackets' stains, the slivers of the pencil skirt and the cocktail dress, and the crop top above necklines;
- the dressing gown's hem over the lap.

![The belts on the usual body, before (top row) and after: coat, dressing gown and jumpsuit, from in front, from behind and sitting](clothes-bodies-belts.webp)

## What is left

- Her dressing gown over a nightdress, sitting: the nightdress shows in a small notch in the middle of the gown's hem. Smaller than before.
- His long coat over shorts, sitting: the coat's edge is a little ragged under his hand. Older than this.
- His vest over shorts, heavy, sitting: the hem is a little wavy.
- Pale bits a few millimetres wide beside her shorts at very full hips, and at the top of the inside of the thigh, only close by.
- A finger can come through the cloth where a hand rests, for a few millimetres.
- A line under the far knee that was reported did not show in close pictures of her sitting on the sofa.
- Her long coat, heavy, sitting: the tip of her left thumb is nicked by the cloth. New with the coat made again, a few millimetres.

## Second round: edges that looked torn

Two faults from the check in the editor, both older than this work. ![Before and after](clothes-bodies-edges.webp)

- **Her shirt's rolled cuff**, sitting: a loose strip hung at the inside of the right elbow. The sleeve is cut off straight across the arm, but points low on the inside of the arm were left out of the cut, and a tongue of 7 cm stayed on. It is cut off now (`sleeve_cut` in `tailor.py`), and the edge is even all round.
- **The lapels** of her blazer and long coat, and of his suit jacket and long coat: their outer edges went in and out like torn paper. Two causes. A lapel ended a millimetre over the cloth, and dipped into it wherever the cloth rose when worn: its rim now goes down under the cloth (`rim` in `turned`, `pieces.py`). And the two fronts of her blazer and coat, laid flat, lay over each other by 3 to 5 cm, so the sewing of the one was painted on the other as a row of beads: they are moved aside (`unlapped` in `garment.py`).

The five garments are made again; nothing in the game's own code changed. The long coats have a few hundred triangles more, so that they lie better under a hand.

## Tests

New: `fuller.test.js` (a skirt hangs on down from a belly and nothing moves on the usual body; what is sewn on stays on the cloth). Nothing more is sent to the AI.

Run on this branch with the test version of 27 December, 07:00 (`51ec0bc5c`) in it: the Scene Maker's tests, 483 passed; the four head-shape files; `tools/scene-maker-speed/soak.mjs`, all right, nothing grew after 10 people. Not run: the full suite and a build.

Second round, with the test version of 27 December (`c2acf5173`) in it: the Scene Maker's tests and those of the game that use it, 508 passed, 0 failed. The four head-shape files, the soak, the full suite and a build were not run again: only garments were made again.
