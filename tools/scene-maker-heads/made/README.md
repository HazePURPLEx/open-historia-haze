# Making a new person out of the heads there are

For new faces without a file from Meshy. Every head that can be mixed is known place by place on one shared mesh (`../mixing/shared.py`), so their forms can be blended smoothly, reshaped, and given a skin of their own. The result is a finished head like any other: it wears the hairstyles, talks, shuts its eyes, and can be mixed with others.

```
python3 make.py KEY            # all her files, from her line in recipes.json (about 25 seconds)
python3 make.py near KEY       # only how far she is from every other face there is
python3 ../mixing/ears.py KEY  # her ears, for mixing
python3 ../many.py             # writes heads-list.js again
node ../sheet.mjs --sheet /tmp/a.jpg KEY
```

She needs a line in `../heads.json` too (`name`, `who`, `family`, `skins`, and `age` where it is not about 29). There is no file of hers on `heads/originals`: her line in `recipes.json` is what she is made from.

## Her line in `recipes.json`

| | |
| --- | --- |
| `who` | `her` or `him` |
| `form` | For `head`, `eyes`, `nose`, `mouth` and `jaw`: whose, and how much of each. The shares come to 1. A share below 0 leads away from that person, which keeps a blend from looking like the average of everybody. The eyes are one person's, whole, or the iris doesn't fit the lids |
| `skin` | For the same five: whose picture. For nose, mouth and eyes the one whose form counts most there, or the edges of the lips and nostrils don't fit |
| `tone` | The colour of her skin |
| `shape` | Reshaping on top: `[x, y, z, how wide, how far x, y, z]`, in halves of the distance between the eyes, from the middle between them, both sides alike. With `x` 0, the first of how far is how much broader it gets there. The eyes themselves never move |
| `neck` | `[from how high down, how much]` the neck is the shared one's, which fits our body: `[-3.3, 0.6]` if not set. Higher and more where a broad jaw goes over into it with a step |
| `lines` | How much is left of the lines under the eyes, 0 to 1. For skin with deep ones on fuller cheeks, where they look cut in |
| `jawline` | For a full jaw that makes a step at the sides of the neck (`nape.test.js`): it is held in low down, in one smooth curve. 0, or how much further in, up to 0.2 |
| `iris` | The colour of her eyes, as light and dark in their detail as they were |
| `lips`, `brows`, `freckles`, `moles` | Lips times a colour; brows `[how strong, red, green, blue]`; freckles `[how many, how dark]`; moles `[x, y, how large]` |

## Rules

- **Nobody real, everybody clearly grown up.** Faces are made only from the game's own heads. Photographs, AI ones too, are never copied.
- **No two alike.** `make.py` says how far she is from the nearest face there is, and `TOO NEAR` under 0.10: the heads that came from files lie 0.10 from their nearest, half of them less. Look as well: skin and eyes count too.
- **Look at each one** from the front, turned, from the side, with eyes shut and mouth open.
