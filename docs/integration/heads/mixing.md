# Mixing the heads

In the scene editor, under Body, Face, a whole head can have another's eyes (with the brows), nose, mouth, jaw and ears. The owner asked for it as an option on 27 December 2026.

![The option in the editor](mixing-editor.webp)

![Six mixed women; each name is the head, then whose features she has](mixing-six-women.webp)

## How it works
Every Meshy head has its own mesh and its own picture layout, so parts can't be swapped as they are. Clara's mesh is wrapped onto each of the others, and their colours and relief are carried over into her picture layout. After that every place on one face is the same place on every other, and the scene maker puts a face together when somebody wears one: each feature keeps its own form, what doesn't meet is spread over the whole face, and the skin takes the colour of the head it goes on.

- **A head that isn't mixed is drawn from its own files, as before.** The shared ones are only fetched for a mixed face.
- What is chosen is kept with the head: `look.heads[<head>].mix = { eyes, nose, mouth, jaw, ears: <another head> }`. A head that isn't there or can't be mixed is passed over.
- Skin, eye colour, hairstyles, sliders, blinking and smiling work on a mixed face as on the head itself.
- It takes about 0.6 to 1.1 seconds to put one together once the files are there. The page is never held up for longer than about 0.13 seconds.
- About 0.9 MB for each head, fetched when it is used, and 0.1 to 0.45 MB for its ears.

A new head joins with three commands: [tools/scene-maker-heads/mixing/README.md](../../../tools/scene-maker-heads/mixing/README.md).

![Mina and Amara, original and rebuilt](mixing-rebuilt.jpg)

## What is weak
- Thick lashes that Meshy modelled (Amara's) come out thinner.
- Mouths stay shut, as on all his heads. The editor's make-up works on a mixed face since 27 December ([make-up](make-up.md)).
- A close look at the nostrils and the corners of the mouth shows small dark points on some.
- Sophie can't be mixed (her hair is part of her head).

## Men (27 December, night)
The six men mix the same way, on a mesh of their own: Mateo's (`shared.him.bin`), as he is clean-shaven and has no fold under the jaw.

![Twenty-four presses of "Surprise me" for a man, one after another](mixing-men.webp)

- **A beard goes on whole.** Walter's is on mouth and jaw at once, so where either of the two is his, both are; and where either of the two on Walter is another man's, both are, and he is clean-shaven (`beardWhole` in `mixed.js`, `beard` in `heads.json`). The editor says so beside the choice.
- **Where the lips meet and round the nostrils** a man's places follow Mateo's own line (`folds`, `evened` in `shared.py`): the edge was ragged close up.
- **A nose painted lighter than the cheeks** (Marcus's) doesn't go white on lighter skin: how light a man's nose is stands in his file (`nose`).
- A mixed man stands as high as an unmixed one (`LIFT`): only women's necks had been shortened.
- About 0.9 MB for each man and 0.8 MB for the mesh, fetched only for a mixed face, as with women.
- **Weak:** Marcus's mouth on light skin comes out rather pale. Walter's grey beard on a young man is as grey as on him.

## Ears (29 December)

A mixed face used to have Clara's or Mateo's ears, drawn to where its own had been. Now it has the real ones of the head it is based on, and **Ears** is a fifth feature to choose.

- **They are pieces cut from the finished heads,** each with a finger's breadth of skin round it, and sewn on where the shared mesh had its own (`people/ears.js`). An ear keeps its form; only the skin round it is drawn to the edge it is sewn to.
- **Another head's ears** are turned and sized so that the skin round them lies as it did round the ears there: they are as large, and stand at the slant, as the ears they take the place of.
- **Their colour** is brought to the skin at the edge, and the same all over the ear, so that it is lit and coloured as the face it grows out of.
- **Hair and hats** lie as if the ears were as small as anybody's. Where an ear stands out much further than a human one (more than about 2 cm), the hair beside it is laid behind it; long hair hangs over it as before.
- "Surprise me" and new people keep the ears of their head.
- **Without ears to give:** Signe. The skin over her ears stands out as a shelf, and on another head that shows as a crease. Mixed, she has the shared mesh's ears, as everybody had before. A head whose `.ears` files aren't there is simply not offered.
- **A `.mix` file made before 29 December** can sink in beside the ear, as `wrap.py` didn't yet lay the skin round it by the ear's own edge. Linnea, Signe and Ylva are cleaner there when it is made again (`python3 shared.py <key>`).
- The ears that a head had when it was worn unmixed are not touched: an unmixed head is drawn from its own files.

## Heads without human ears (29 December)

A head with a muzzle, scales or spikes mixes like the others ([what was built](heads-without-ears.md)).

- **Its ears:** it has none to give and isn't offered for them, and it can wear anybody's. They take its colours and its scales, all of them at the edge and fewer towards the tip.
- **Its scales** end one by one where they meet smooth skin, not in a line. On a human's skin its nose, mouth and jaw are only a little lighter than the skin round them, or they would be chalk white.
- **Its horns and spikes** stay on it when anything on its face is another's: they are pieces of the finished head, set back where they grew (`people/horns.js`). They are not a feature to choose.
- A human's nose or mouth on it takes its colours and scales too.

## The skin (29 December)

**Skin** is a sixth part ([what was built](skin.md)): `mix.skin` is a head whose list row has `scaly`, a woman's or a man's. Its colours and scales go over face, neck, arms and body; the features stay as they are. The choice is there only if some head has a skin to give.

## The neck under a mixed face

- **Its width** goes by the jaw as well as by her weight. Before, a heavier woman's neck was as wide as a narrow jaw (`slimmer` in `nape.js`, `jawOf` in `heads.js`). The slider for the neck still counts on top of it.
- **Its length:** a mixed face stands 9 mm higher than an unmixed one (`LIFT` in `heads.js`), half of what women's necks were made shorter by. Its chin was down at the collarbones.
- **The skin:** where a face was paler than its neck, or had less red in it, it is brought to it (`asNeck` in `heads.js`).
- **A roll neck** is turned down below the chin, under every head made in Meshy, mixed or not: it was made for our own chins (`rollDown` in `nape.js`).
- Unmixed heads are as they were, but for the roll neck, and for a neck that would be as wide as the jaw on a heavy body.
- **Weak:** very close up, faint creases on the throat below the chin. Long hair still goes through a roll neck or a hood at the back, as before.
