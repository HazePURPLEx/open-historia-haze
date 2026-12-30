# New faces out of the heads there are

For a face without a file from Meshy. Every head that can be mixed lies on one shared mesh (`../mixing/shared.py`), so a new one can be put together from several, place by place. The result is a finished head like any other: it wears the hairstyles, talks, shuts its eyes and can be mixed with others.

1. A line for it in `../heads.json`: `name`, `who`, `family`, `skins`, `age`.
2. A line for it in `recipes.json` here.
3. `python3 make.py KEY`: the head and what it is mixed from, about half a minute.
4. `python3 ../mixing/ears.py KEY`, `python3 ../many.py`, `node ../sheet.mjs KEY`: its ears for others, the list, its small picture.
5. `python3 near.py`: how far each new face is from every other.

The first run learns what each measure does to a face, from the women in `from`, and lays the women that a man has something of on the men's mesh. That takes some minutes and is kept in `/tmp/heads-blend` (`BLEND_WORK`).

## What a recipe says

| | |
| --- | --- |
| `base`, `eyes`, `nose`, `mouth`, `jaw` | Whose, and how much of each. A share below 0 leads away from that head. A part that isn't named is as `base` |
| `own` | How far the face is moved away from the mean of all (1: not at all; 1.5 for women and 1.3 for men if it isn't said). A mixture of several is nearer to the mean than any one of them, and they would all look alike |
| `by` | Measures, in standard deviations of the women there are: `eyeW eyeH tilt browH browTilt noseL noseW bridgeZ tipZ tipUp mouthW upper lower philt corner chinY chinZ chinW jawW cheekW zyZ eyeZ`. More `noseL` is a shorter nose, less `chinY` a longer chin |
| `ear` | `size`, `out` (how far they stand out), `turn` (lean back), `lobe` (longer lobes) |
| `skin` | Whose pores, brows and lips for each part, and `low`: whose evenness of colour, with shares |
| `tone`, `lips`, `iris`, `brows` | Colours. `brows`: `tone`, and `much` (how strong) |
| `freckles`, `moles`, `cheeks` | `much`, `many`, `size`, `wide`, `seed`; each mole `[x, y, size]`; how red the cheeks are |
| `wet` | How much more the eyes shine (0 to 1). Dark eyes painted dull look grey in the light |
| `lines` | The fine lines of an older head laid over: `[whose, how dark, how deep]` |

`from` is what the mean is taken of. It stays as it is when heads are added, or the faces made before would come out different.

## Rules

- Nobody real, everybody clearly grown up. Faces are made from the game's own heads only.
- No two alike: `near.py` says how far a face is from the nearest. The women that came from files lie .107 from theirs, the men .219.
- Look at each from the front, turned, from the side, with eyes shut and mouth open.
