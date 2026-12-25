# A hand on a skirt (job 29, B-210 and B-212, Claude K, 25 December 2026)

Branch `scenes/hand-skirt`, with `team/scenes` and `looks/sitting` in it.

**What was wrong.** Not how thick a leg is. How far out a hand has to be to lie on what is drawn (`move/drawn.js`) is worked out once for each change of clothes, from the skin and cloth that are being drawn at that moment. Under a long enough skirt the skin of the legs isn't drawn while she stands, so if she changed standing and then sat down, the hand found nothing to lie on. In heels her knees are higher, and it sank 5 cm into the pencil skirt; changed sitting down, it was right.

**Now** her legs always count under a skirt or a dress. Nine things to wear, flats and heels, on the sofa, the armchair and the footstool: the hand lies in the same place whether she dressed standing or sitting (before: up to 51 mm apart), 23 to 25 mm off the leg to the middle of the hand (before: from 25 mm inside it to 30 off it). Trousers are as they were.

![Before and now](before-and-now.jpg)

## Hands beside a dressing gown or a long coat (B-212)

Standing, hands sank into both, on every build and not only the heaviest, his as well as hers. A hand that hangs left 3 cm for the cloth between it and the leg, whatever it was. Beside a long coat or a dressing gown it now leaves 7 cm, and starts to a little above the hips (`hangs` in `move/cover.js`, `push2` in `move/pair.js`). Skirts, dresses and short jackets are as they were.

![Before and now, beside a gown and a coat](gown-and-coat.jpg)

**Tests:** 126 near ones, two of them new (`drawn.test.js`). Eight ordinary moves, three couples: the couple he begins with moves exactly as before.

**Weak.** With a very tall man and a very short woman in a long dress, side by side on the sofa, her right hand now goes through his thigh for half a second as they both get up (written down in BUGS.md); before, the same arm went behind him. The ragged hem at the knee is B-211, not touched.

Nothing in a save, about money or in what the AI is sent. For the notice: "Her hands rest on her skirt when she sits, whatever shoes she has on."
