# Seraphina, Valeria and Sophie made again

JOBS.md, job 11, by Claude C, 25 December. Branch `maker/r2-cast`, from `maker/r1-join`.

**He sees**: the three ready-made women with the new faces, skin and hair, dressed, with new little pictures. Three choices of each; the first is in.

![Three of each](three-of-each.webp)

Before, and now:

![Before and after](before-and-after.webp)

| | 1 (in) | 2 | 3 |
|---|---|---|---|
| **Seraphina** | loose platinum hair, leather jacket, white vest, black jeans | long hair falling at her brow, roll neck, small cross | side braid, camel coat, brown gloves |
| **Sophie** | half up, cream dress, slim belt, small gold cross, pearls | loose waves, white blouse, sage skirt, locket | braid round her head, cream jumper, rose scarf |
| **Valeria** | long black hair, black evening dress, long silver earrings | straight fringe, blazer, roll neck, pencil skirt | black hat and coat, wine blouse, crucifix |

- **Kept**: hair colour, eyes, height, build, age and how each comes across. Their heads and what they wear are new.
- **Their skin is another name in the list, so that it looks as it did:** the skins themselves were made again. Seraphina is Porcelain now, Sophie Fair. Valeria is Snow as before.
- **People he saved himself aren't touched.** Someone who has never been edited and is named after one of the three looks new, as they are read from here.
- **To put another in**: `python3 tools/scene-maker-cast/cast.py put Seraphina 2`, then take her little picture again (how is at the top of that file).

**Tried**: the near tests; pictures of all nine, close and whole. **Not tried**: the built game, his save. Nothing goes to an AI.

**Looked at again** by Claude F, 25 December, 16:50, with the second round of skin, the new lips and necks, and the clothes cut again: the sheet and the three little pictures are new. The before and after above is from before that.

## Faces from a scan, 25 December, late evening
The owner: "there hair is nice but there faces are horrific", then "looking much better but they look very asian".

![The three](best.jpg)

Without hair or make-up, the same skin, eyes and brows on all three:

![No hair, no make-up](no-hair-no-make-up.jpg)

![Front, turned, side, without hair, smiling, eyes shut](from-the-scan.jpg)

The faces no longer come from MB-Lab. Each is a new mix of shapes measured from real face scans (USC ICT-FaceKit, MIT), laid on our own head so that the lids, lashes, lips, expressions, pictures and hair keep working. Nobody real is copied. Grey, the scan beside ours: [scan and ours](scan-and-ours.jpg).

- **Seraphina**: a long narrow nose with a high bridge, level hard eyes close under low brows, a firm jaw. A few loose strands at her temples.
- **Valeria**: high cheekbones over a narrow chin, long eyes with a slight upward tilt, a slim nose.
- **Sophie**: wide-set open eyes, a softer broader nose, full lips, a longer fuller lower face. Locks that frame it. Her age is set to 28 (it was 26).
- **Why they looked East Asian**: both the mix and our lids. The mixes had a low bridge, flat cheeks, tilted eyes and a heavy upper lid, and our touches closed the lids further. Now each begins from somebody else in the scans, with a high bridge, deep-set level eyes and a clear crease.
- **Any two differ by 8% in six or seven of fifteen measures** (`alike.mjs`); eight was the aim.
- **Hairline**: lower, uneven, short fine hairs running into the skin (these three styles only). The skull is rounder on top.
- **Light**: seen close, a face is lit more from one side and from higher up. That is for everybody. The shade under the cheekbones, beside the nose and under the lip (`carved`) is only on heads made from scans.
- **Collars**: no bright stripes inside a jacket's collar.
- Every other head has the shape it had. "Describe" sends what it sent. How to build it: `tools/scene-maker-faces/HANDOVER-finish.md`.

Other hairstyles on them, mouths open, and two older heads in the new light:

![Others](other-hair-mouths-open.jpg)

**Still wrong**: the lower teeth show as one pale piece when the mouth is open. Where the light from behind meets Seraphina's hair by the ear there is a soft patch. The ends of a few of Sophie's locks are cut square.

**Not tried**: the built game, his save, the faces while they talk or kiss, how long a frame takes.

## Before that: made again, 25 December, evening (Alpha; the owner, 16:59: "they are meant to be 10/10"; 18:20: "still look alien"; 18:24: Seraphina intimidating, Valeria commanding, Sophie a beauty who holds a secret)
They were one head pushed three ways. Now each begins from another of MB-Lab's ready women (`tools/scene-maker-faces/family_best.py`), and looks as her card in the game says. 
- **Seraphina** (`bestFine`): long, lean and hard, low level brows, piercing green eyes, platinum hair swept back.
- **Valeria** (`bestDark`): snow-pale, a sharp jaw, long heavy-lidded crimson eyes, arched black brows, dark red mouth, sleek black hair with a middle parting.
- **Sophie** (`bestWarm`): the softest and roundest, big hazel eyes, sun-kissed with freckles, wild honey waves; half a smile, on one side.
- **How each looks when at rest** (her expression and the turn of her head) can't be kept in a person yet. It is in `tools/scene-maker-cast/cast.py` (`RESTING`) for the pictures; a little of it is in her shape (brow angle, corners of the mouth).
- **Hair**: three styles of their own, laid lock by lock (`tools/scene-maker-hair/best.py`: `combedwaves`, `softwaves`, `glossy`). Anybody may be given them, and the heads, by hand; nobody made from a name has one, and "Describe" doesn't list them.
- **Everybody has these**: a face seen from nearer than 1.8 m is seen from there through a longer lens, so it isn't stretched; light from one side, with the far side in shade and a darker room behind; brows that begin hair by hair, softer lashes, duller whites of the eyes, and lids that shut fully on a larger eye. Bright green is paler, Crimson a little deeper in tone, Wine lipstick a little redder.
- **Choices**: these are the first of each in `choices.json`; the older ones follow.

**Not tried**: the built game, his save, how long a frame takes. Nothing more goes to an AI.
