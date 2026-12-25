# How the clothes hang and fit

Branch `maker/r1-fit`, by Claude A's helper and Claude D, 25 December 2026. Pictures, from the scene maker's own page: [clothes](clothes.jpg), [shoes](shoes.jpg).

## What he sees now
- Every top, jacket, coat, dress, skirt, pair of trousers and shoe there already was is made again. The keys are the same, so saved people open as they were, in the new cut.
- Tops hang in one line from the chest to the hem, with a few long folds where cloth folds, instead of many small creases. No ledge at the hip.
- Dresses and skirts fall straight from the hips, with even folds to the hem. The jumpsuit's legs end at the shoe, not under it.
- Trousers have straight legs and a clean hem that rests on the shoe.
- Shoes have a shape of their own: a toe, a sole, a heel; laces with a bow on the trainers and the smart shoes.
- The bomber reaches the hip. The tie lies whole under a jacket. The waistcoat has proper armholes. Collars and the roll neck close.
- The little pictures of the Clothes panel are made again.

## How it works
`tools/scene-maker-clothes`: `hang.py` (the shape first, then the folds), `tailor.py` `top` and `taut` (cloth goes straight from one high place to the next), `wardrobe.py` `gown`, `shoes.py` `shaped`. Jeans and trousers are built first: tops are cut to lie over them (`hang.worn`). `see/mk.sh her.dress` builds one; `see/see.py` draws it without a browser, `look.mjs` photographs it in the page. The first shows jagged edges where a top is tucked in that are not there in the page: trust `look.mjs`. Only the boxer shorts are still dropped as cloth (`cloth.drop`).

## Checked
All 53 garments from the front, most from the back too, on the usual, slim and heavier builds; twenty in the page itself, some of them sitting and with raised arms. Near tests, with `try/editor` of 16:15 joined in: 90 pass (`people`, `page`, `move`). The files are 6.99 MB, before 7.18 MB. No change to the page's own code, to saves, or to anything sent to the AI.

## Still weak
1. Sitting: put right on `looks/sitting`, see below. Left: B-210 and B-211.
2. A long dress bends at the knee with the leg when she stands in heels: her standing pose has bent knees.
3. The off-shoulder top's edge and sleeveless armholes show small steps very close up.
4. The ankle boots are lower than they were (just under the leggings' hem): the taller shaft came through the leggings.
5. The coat's front edges are plain cuts, with no fold where they open.
6. Swimwear and nightwear: put right with job 19, see the end.

## For the notice (Claude A writes it)
"Clothes hang like real clothes: cleaner lines, softer folds, and shoes with laces, soles and heels."

# Sitting in a skirt, a dress or a long coat (job 12)

Branch `looks/sitting`, Claude D, 25 December 2026. [Before and now](sitting.jpg).

## What he sees now
Somebody who sits in a skirt, a dress or a coat has it lying over the lap in one piece: no knees through it, hands on it and not in it. A long dress hangs straight from the knees, with no tear between the legs.

## How it works
- `figure.js`, `Tie.onLap`: at every height the cloth lies on the tightest round shape that holds both legs, sinks at most 3 cm between the thighs, lies flat under them, and hangs from the knees down as wide as it is cut. A coat lies over the trousers too. Tops keep `Tie.lap`.
- `people.js`, `#lap`: somebody who stands wears nothing of the lap (it was 8% of it, backwards: Claude K saw it).
- `press.js`: a skirt gives way under their own hand down to the leg; a coat (`PRESS.coat`) stops at what is worn under it; the pressing ends softly at the fingertips.
- `bones.py`: low down a long skirt goes over from the one leg to the other slowly, so it never folds when the knees come together. The six skirts and dresses and both coats are made again; the pencil skirt, the mini skirt and the cocktail dress with more points in front.

## Checked
Nine garments on two or three builds on the sofa, from both sides. 92 near tests pass, with `try/editor` `8512dd07f` and Claude K's `d72b7288` joined in. It costs 23 ms once when somebody sits down in one (41 at most), on this machine. B-132 is gone: looked at with Weight and Stomach at the most.

# Nightwear and beachwear (job 19)

Branch `looks/nightwear`, from `team/looks` `331a3b8bf`, Claude D, 25 December 2026. [Before and now](nightwear.jpg).

## What he sees now
Pyjamas, dressing gowns, the nightdress, the sarong, swim shorts and the rash vest hang like the other clothes, without the crumpled look. A shirt's or pyjama collar under a jacket, coat, waistcoat or gown is whole: it was torn into patches. No hole over a shirt's top button. Bare ankles go on up a wide trouser leg when somebody sits.

## How it works
- `swim.py` works with the new tools. What is worn next to the skin is untouched.
- `layers.js`: a collar is no longer drawn in with the shirt it lies on; what already lies well inside is drawn in less; a cuff that looks out keeps its edge.
- `people.js`: nothing of a swimsuit is drawn in the armpit of a top with sleeves, as the skin already wasn't.
- `garment.py`: the leg stays drawn 8.5 cm further up a trouser leg; sewn-on pieces follow the face they lie on. `wardrobe.py`: the sleeve's seam is a line under the arm too. `clothes.py`: `placket`; her collars lie down on the shirt.
- `look.mjs`: `on` aims a close picture at somebody. `stills.py`: `only=` makes some of the little pictures.
- Made again as well: shirts, his polo and dress shirt, her blouse, and every pair of long trousers but leggings.

## Checked
Each remade piece of nightwear and beachwear standing, on the usual build and on a slim or a heavy one, or both; pyjamas and trousers sitting; collars under five kinds of outer clothes. Near tests (`people`, `page`, `move`): 93 pass, with `team/looks` `f44c22ba` joined in.

## Still weak
B-212 (a hand in the gown on the heaviest build), B-213 (his swim shorts' cord), B-214 (her collar on the floor). Other tops have the old seam under the arm till they are next made again: it only shows where sleeves are another colour.

# Sitting, the last of it (job 30)

Branch `looks/sitting-2`, from `looks/nightwear`, Claude D, 25 December 2026. [Before and now](sitting-2.jpg).

## What he sees now
Somebody sitting in a long coat has each side of it lying over its own leg, with the hands on it: it stood out like a board, with a hand under it. The hem of a skirt or a dress is one clean line over the knees. No dark tears in trousers under a coat or a gown.

## How it works
- `bones.py`, `split`: below its last button each side of a coat goes with its own leg (`meta.split`). `Tie.onLap` lays it on that leg, and its edge falls a little between the two.
- `wardrobe.py`, `gown`: sitting, no skin is left out nearer than 8.5 cm above the hem. In a wide skirt it was, and that made the dark steps.
- `press.js`: a skirt under a hand stops 6 mm further off the leg. `people.js`: trousers under a long coat or gown are drawn 16 cm in from its edge, not 3.
- Both coats, the seven skirts and dresses, the nightdress and the sarong are made again.

## Checked
Both coats on slim, usual and heavy builds, on the sofa from several sides, his standing and on the floor too, hers over a dress; every skirt and dress but the mini skirt, the nightdress and the sarong on the sofa. Near tests: 93 pass.

## Still weak
Where his coat bends at the waist the fold has a jagged edge, seen from above. A small nick at the lower corner of a coat's front. Her hand in the pencil skirt is B-210; with it goes a thin dark crease between the hands.

# His belt when he sits (job 51)

Branch `looks/higher-waist`, from `looks/sitting-2`, Claude D, 25 December 2026. [Before and now](belt.jpg).

His smart trousers are cut 4 cm higher at the waist (`trousers` in `wardrobe.py`), so the belt shows when he sits. Jeans, chinos and joggers are as they were. The tie is 6 cm shorter, so its tip still ends over the belt. **Also put right, a fault of job 19:** the tie came through a waistcoat, a jacket or a coat (`layers.js`). Near tests: 94 pass. Weak: with jeans the tie ends about 5 cm above the belt.

# The long coat on a lap, a collar on a waistcoat, trousers in long boots (job 94)

Branch `looks/coat-folds`, from `team/looks`, Claude D, 25 December 2026. [Before (top) and now](coat-boots.jpg).

## What he sees now
- His and her long coat bend softly at the waist on a lap, and its corner is whole (B-216, B-204).
- A shirt's collar lies whole on a waistcoat; the waistcoat cut a piece out of it (B-219).
- Jeans, trousers and leggings go into long boots with no torn points in front of the boot and no slits above it (B-205).

## How it works
- `garment.py`, `finish(dense=)`: more points are kept in places that are named, here where a coat bends. Both coats are made again, 11 to 15 KB more each.
- `layers.js`, `above`: all the layers of the collar come up together, so they keep their order.
- `layers.js`, `endAt` and `intoBoot`: the cloth ends just inside the boot, and closes in evenly round the boot's own top from 13 cm above it. It was pushed in point by point, which creased it.

## Checked
The coat on slim, usual and heavy builds; the collar from four sides, and on a heavy and a slim build; boots standing and sitting, on usual and heavy, with jeans, trousers and leggings. Near tests (`people`, `page`, `move`): 111 pass, three of them new.

## Still weak
A thin line at the outside of the knee in smart trousers with long boots, seen close, and a few millimetres of dark lining at the boot's rim. Between his legs the back of the coat has a ragged top edge (B-230); it had before. The collar was not looked at on somebody sitting in a waistcoat.
