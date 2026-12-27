# Mixing the heads

In the scene editor, under Body, Face, a whole head can have another's eyes (with the brows), nose, mouth and jaw. The owner asked for it as an option on 27 December 2026.

![The option in the editor](mixing-editor.webp)

![Six mixed women; each name is the head, then whose features she has](mixing-six-women.webp)

## How it works
Every Meshy head has its own mesh and its own picture layout, so parts can't be swapped as they are. Clara's mesh is wrapped onto each of the others, and their colours and relief are carried over into her picture layout. After that every place on one face is the same place on every other, and the scene maker puts a face together when somebody wears one: each feature keeps its own form, what doesn't meet is spread over the whole face, and the skin takes the colour of the head it goes on.

- **A head that isn't mixed is drawn from its own files, as before.** The shared ones are only fetched for a mixed face.
- What is chosen is kept with the head: `look.heads[<head>].mix = { eyes, nose, mouth, jaw: <another head> }`. A head that isn't there or can't be mixed is passed over.
- Skin, eye colour, hairstyles, sliders, blinking and smiling work on a mixed face as on the head itself.
- It takes about 0.6 to 1.1 seconds to put one together once the files are there. The page is never held up for longer than about 0.13 seconds.
- About 0.9 MB for each head, fetched when it is used.

A new head joins with two commands: [tools/scene-maker-heads/mixing/README.md](../../../tools/scene-maker-heads/mixing/README.md).

![Mina and Amara, original and rebuilt](mixing-rebuilt.jpg)

## What is weak
- Thick lashes that Meshy modelled (Amara's) come out thinner.
- The ears of a mixed face have the shape of Clara's, laid where hers are.
- Mouths stay shut, as on all his heads. The editor's make-up works on a mixed face since 27 December ([make-up](make-up.md)).
- A close look at the nostrils and the corners of the mouth shows small dark points on some.
- Sophie can't be mixed (her hair is part of her head). Men can't yet: they need a shared mesh of their own.
