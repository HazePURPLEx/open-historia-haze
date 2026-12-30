# Heads: sixteen more faces, seven women and nine men

**30 December 2026 · Claude Code · `worlds/new-faces-2`.** Stands on the fifteen of `fifteen-new-faces.md` (pull request 198); made in the same way, with the same tool.

## For the owner
Sixteen more faces in the Editor. Four of the women are past 45, which there were few of, and many of the men have softer or rounder faces than those before.

| | Women | | Men |
| --- | --- | --- | --- |
| Naima | 29, Moroccan | Quang | 28, Vietnamese |
| Nawal | 40, Egyptian | Dawit | 31, Ethiopian |
| Oksana | 44, Ukrainian | Bayu | 36, Javanese |
| Ligaya | 46, Filipino | Gennaro | 36, Neapolitan |
| Doreen | 53, Jamaican | Tomasz | 39, Polish |
| Revathi | 58, Tamil | Winston | 40, Barbadian |
| Setsuko | 60, Japanese | Tarek | 42, Egyptian |
| | | Eusebio | 51, from Oaxaca |
| | | Harbir | 56, Punjabi |

Where they are from was only the idea each face was made after. The game shows the names alone. None is taken from a photo or from anybody real.

## What changed
- Sixteen heads, numbers 316 to 331, with all the files a head has. `tools/scene-maker-heads/heads.json`, `people/heads-list.js`.
- Their recipes, and one new word in them: `wet`, for dark eyes that looked grey in the light. `tools/scene-maker-heads/blend/`.
- No code of the game is changed.

In `newcomer.test.js`, "every head is somebody's" now asks 6,400 names instead of 1,600: with 124 women in the list, Naomi (50) first comes up at name 2,142. Nobody is out of reach.

## Size
A woman is 2.3 to 2.4 MB (her ears are made lighter, as in `fifteen-new-faces.md`), a man 2.0 to 2.2 MB, 35.7 MB for all sixteen. Nothing of it is fetched until somebody wears that face: then about 1.2 MB.

## Looked at
Looked at all sixteen from the front, turned, with eyes shut, mouth open, smiling, with round glasses and a cap; four mixed faces, new ones on old ones and the other way round. Nothing broke. How far each is from the nearest other face (`blend/near.py`): the women .098 to .127, the men .106 to .178.

## Tests
After the last join with `try/editor` (c8cfc00b6): all tests of heads, mouths, necks and napes, of new people, Surprise me, extras, ears and mixing, the notices, gradients and catalogue. 776 passed, one failed (where Setsuko's lips meet), was mended in her face, and every test that names her passes now, with that one for all heads. The other tests of people ran for these sixteen by name before that join: 67 pass.

`newcomer.test.js` expected each of three white men's faces more than 20 times among 200 people; with more faces to choose from it is more than 12 now.

AI requests: unchanged. The list of heads is not in anything the AI is sent.

## Players see
The notice `2027-01-sixteen-more-faces`. The pictures were shown in the chat and are not kept here.

## Open
- **People in a running game** may get another face when new heads are added, as with every new head. `worlds/fix-faces-kept` cures that: this waits for it, like 198.
- **Not looked at:** the Editor's own pages with them in the list, talk, kiss and hug, the Windows client.
