# Mixing the heads: a trial

Can one woman's nose and jaw go with another's eyes? **Yes.** Nothing of this is in the game; the tools are in `tools/scene-maker-heads/mixing/`.

![Three mixed women beside the women they come from](mixing-three-women.jpg)

## How
Every Meshy head has its own mesh and its own picture layout, so parts can't be swapped as they are. Clara's mesh was wrapped onto Mina and onto Amara: by 478 marks that a face finder sets by itself, then drawn close onto the skin. Their colours and fine relief were carried over into Clara's picture layout. After that every place on one face is the same place on every other, and a face can be put together from parts (eyes with brows, nose, mouth, jaw, and the rest of the head), with soft edges and one skin colour.

![Mina and Amara, original and rebuilt](mixing-rebuilt.jpg)

The rebuilt skin of the face lies a median of 0.001 of half the distance between the eyes off the original (about 0.03 mm).

## What is lost
- Thick lashes that Meshy modelled (Amara's) come out thinner.
- The ears are Clara's in shape, laid where hers are.
- Very close up: a slightly rough edge at the nostrils (Amara most), and a faint dent under the jaw on one side, where Clara's own mesh has a crease.
- Mouths stay shut and the editor's make-up still doesn't work, as on all his heads. With one mesh for all, either would have to be built once and not for each head. Not tried.

## Not checked
Blinking, smiling, the face sliders and other hairstyles on a mixed head; heads other than these three; men (they would need a shared mesh of their own). No tests were run, as nothing in the game changed.

## For all the heads
- Rebuilding one: about 45 seconds of computing, then a look at it beside the original. Clara's crease and the nostril edges want mending first, once.
- **Mixed in the game**: the scene maker loads the heads that a woman is made of and puts her together. Free choice of eyes, nose, mouth and jaw in the editor, and "Surprise me" can use every combination (14 women: 14 x 14 x 14 x 14 = 38,416 of the four parts). New work in the scene maker. A woman made from three heads loads three files, about 4 MB and not 1.3.
- **Made beforehand**: a set of mixed women, each an ordinary head file of about 1.3 MB. No change to the scene maker, but no free choice.
