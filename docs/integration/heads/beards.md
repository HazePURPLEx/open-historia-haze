# Beards on the men's heads

Stubble, a short beard and a full one can be seen on every man's whole head, chosen under Body and looks or with the slider **Beard** in the scene editor (Hair and skin, "Clean shaven" to "Full beard").

![The three on five men: front, three quarters and side](beards.webp)

![Close, from the front](beards-front.webp)

![Eight men as their names make them](beards-by-name.webp)

![The slider](beard-slider.webp)

- **What it is**: `him.beard.bin`, made for our own head, laid on each head by its measures (`laidOn` in `people/beard.js`: chin, lips, eyes, earlobe). Each tuft is rooted in the nearest corner of that head's skin, so it goes along with the jaw, a smile and the face's sliders. Tufts that would stand by themselves under the jaw go to where hair is. The stubble is painted around the same roots.
- **Whose it is**: kept with the head, `look.heads[key].beard`, 0 to 1, as eyes and skin are. Whose it was not chosen for has one by his name: about one man in three from 25 up, mostly stubble, some short, seldom full (`beardFor` in `newcomer.js`). The man a scene begins with has none. Body and looks sets 0.45, 0.62 or 1; "none" shaves it.
- **Walter keeps his own**: it is part of his picture. No slider for him, nor for a mixed face with his jaw.
- **Colour**: that of the hair.
- A new head needs nothing. `beard.test.js` tries every man's head by itself.
- Choosing the first beard takes a tenth of a second or two, once for each head.

- **Its edge** (`thickOn`): thins out along a line that curves from in front of the ear to the corner of the mouth, and behind the jaw; the sideburn runs into the hair; right under the nostrils there is none.

**Weak**: a short beard on fair skin shows skin between the tufts on the cheek. The full one is long; there is no moustache or goatee by itself.

## Mended on the way

- **The jaw opened by the room's axes, not the head's**, so a mouth was crooked whenever somebody was turned (in the test version since the mouths came). It bends before the bones now, in the picture and in its shadow. A lower tooth at the end of the row stuck out over the lip: the row curves down at its ends.
- **A scarf with loose hair stopped the figure from being drawn** ("reading 'lip'"; `without` in `people.js`).
- **Necklaces** lay out on the shoulders and went under tops. They look for where the slope of the neck ends, and what hangs over a top is drawn before it. `wear.test.js`.
- **They stood off the neck** at the sides and behind, by up to a centimetre. Two reasons: they were laid on our own neck, which is wider than the head's that is drawn over it (`slimOn` in `heads.js`), and over a top all of the chain went along with the top's shoulders when the arms came down. Now only what lies on the top does.

![Necklaces from every side](necklaces.webp)

## The small pictures

`node tools/scene-maker-cast/tiles.mjs [sheet, or slot.key …]` draws the pictures of hair, clothes and things on Emma and Callum (Imani and Marcus for curls, afro, braids and buzz cut) and puts them in their sheets. After a garment is changed, name it there: `top.camisole`. All ten sheets have the new heads.

## Seen, not mended

- In a sitting scene, in shorts, his left lower leg goes through the front of the sofa's cushion.

Mended since: the square step at the top of a very thick neck (`underHead` and `fitHead` go by how wide the neck is, not by 9 cm), and the pendant, which is made in code now and hangs over a top.
