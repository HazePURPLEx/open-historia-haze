# His Meshy heads on our bodies (job 119): Sophie

![Sophie, drawn by the scene maker](sophie.webp)

His word, 26 Dec 03:22, when he had seen her: "Yeah its fine ok build it".

**His head files are not in the repo.** It is public, and he hasn't said they may go on it. Without them everybody has our own face, as before. Claude E has Sophie's four files and gives them out when he says so.

## What it does

- `look.head` is the key of a head (`sophie`); missing, unknown, or its file not there: our own face, and the choice stays in the look.
- The head goes on our body, hair and all. The body takes its skin colour by itself. Clothes, body sliders and moves are as they were.
- She blinks and smiles. Her mouth stays shut when she talks, as he decided.
- A head's file is fetched only when somebody wears it: 1 MB for Sophie.
- With her head on, Sophie is drawn from 62,000 triangles; with our own head and hair, 141,000.

## What works with it, and what doesn't

| Works | Doesn't, so hide it in the editor |
| --- | --- |
| Glasses, earrings, scarves, necklaces | Hats (not drawn) |
| Every body slider | Hairstyle, hair colour, streaks |
| Talk, kiss, hug, dance, sofa, sit, walk | Face to start from, face sliders, shaping the face by hand |
| | Skin colour, eye colour, make-up, freckles and marks, beard |

Her eyes look straight ahead and don't follow anybody.

## For job 120

- `WHOLE_HEADS` (`people/heads.js`, and from `people.js`): `[{ key, name, who, picture }]`. The name `HEADS` was taken: those are the faces to start from.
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
