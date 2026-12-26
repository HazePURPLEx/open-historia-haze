# His Meshy heads on our bodies (job 119): Sophie and Hazel

![Sophie, drawn by the scene maker](sophie.webp)

His word, 26 Dec 03:22, when he had seen her: "Yeah its fine ok build it".

**Sophie's finished head is in the repo,** on his yes (26 Dec 03:39): `public/scene-maker/assets/people/sophie.head*`, four files, 1 MB. His original Meshy files never go in it. Each new head needs his yes too.
**Hazel's are too** (`hazel.head*`, 1 MB), on his yes of 26 Dec 04:13.

## What it does

- `look.head` is the key of a head (`sophie`); missing, unknown, or its file not there: our own face, and the choice stays in the look.
- The head goes on our body, hair and all. The body takes its skin colour by itself. Clothes, body sliders and moves are as they were.
- She blinks and smiles. Her mouth stays shut when she talks, as he decided.
- A head's file is fetched only when somebody wears it: 1 MB for Sophie.
- With her head on, Sophie is drawn from 62,000 triangles; with our own head and hair, 141,000.

## Hazel: a bald head that wears our hair

![Hazel, drawn by the scene maker](hazel.webp)

His word, 26 Dec 04:13: "shall we just keep it as another face we can use ingame?", and "yeah do it". She is nobody in particular: another face for any woman.

- `bald: true` in `WHOLE_HEADS`: **our hairstyles, hair colours and streaks all work on her,** so the editor must not hide them. Everything else in the table below holds for her as for Sophie.
- Every style is moved from our skull to hers (`seat` in `heads.js`), and her scalp has the hair's colour under it, as the style has it on ours. Long hair lies on her shoulders as before.
- She was made from a file of 300,000 triangles. One of 60,000 gave her face only 1,400, as the rest went into a ribbed top: her skin looked patchy and hard. **For the next heads: a plain, smooth top, and 300k.**
- Meshy leaves nostrils the colour of skin; `nostrils` in `heads.json` makes them dark.
- **Weak:** our hair's edge on the forehead is hard on the bun and the ponytail, on her as on our own heads.

## The face sliders, skin and eyes on them (job 122)

![Six women, all from Hazel's one head](sliders.webp)

His word, 26 Dec 04:47: "yes to build face sliders if they look good yes the hazel one looked perfect".

- **Where it is kept:** `look.heads[key] = { shape, skin, eyes }`, for each head by itself. Nothing there: the head as he made it. `shape` has the keys and ranges of our own face's sliders; none was made smaller.
- **Every face slider works** but Age (it draws lines on our own skin) and Brow thickness (his brows are painted): `not` in the head's line. Each was tried at both ends on both heads; what went lumpy in the trial, the shortest nose and the most pointed chin, no longer does.
- **Skin colour** on Hazel, the body with it; the whites of the eyes stay white. Not on Sophie, whose hair is in the same picture.
- **Eye colour** on both.
- **How** (`people/head-shape.js`): how far each place of our own face goes with a slider is carried over to the same place of his. His picture is untouched, so nobody loses his looks. The first move of a slider takes about half a second here, each one after it no longer than any other change of a look.
- **For another head:** `iris` and `eyes` in `heads.json`, `does` and `not` in its line of `WHOLE_HEADS`.
- **Weak:** all who are made from one head look like sisters. Lips, brows and lines are where his picture has them, and are only moved.

## What works with it, and what doesn't

| Works | Doesn't, so hide it in the editor |
| --- | --- |
| Glasses, earrings, scarves, necklaces | Hats (not drawn) |
| Every body slider | Hairstyle, hair colour, streaks (Sophie; on Hazel they work) |
| Talk, kiss, hug, dance, sofa, sit, walk | Face to start from, face sliders, shaping the face by hand |
| | Make-up, freckles and marks, beard |

Her eyes look straight ahead and don't follow anybody.

## For job 120

- `WHOLE_HEADS` (`people/heads.js`, and from `people.js`): `[{ key, name, who, picture, bald }]`. The name `HEADS` was taken: those are the faces to start from.
- `soundHead(who, key)` gives the key back, or `""`.
- `picture` is a file in the people's assets, 256 by 256. It may not be there.
- `person.setLook({ ...look, head })` puts it on and takes it off. Nothing else is needed.

## Another head

`python3 tools/scene-maker-heads/head.py <key> <his file.glb>`, with a row for it in `heads.json` (the comment at the top of `head.py` says what each number is) and a line in `WHOLE_HEADS`. `--look` writes the cheeks, before and after the marks of loose strands are wiped.

## Checked, and not

- The people, move, page, small and stage tests: 137 pass, 0 fail. With them, a new one for the heads, on a head made up in the test.
- Looked at: every picture above, tall and short bodies, on and off again, a key that isn't there.
- **Not done:** the game was not built or opened. No graphics card was used. A man, long hair, dark skin and two such heads in one scene wait for his other files.
- A faint shade is left on her neck below the ear.
