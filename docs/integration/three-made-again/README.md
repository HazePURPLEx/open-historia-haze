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

## Sophie alone, 25 December, night (the owner sees one before many are made)
![Sophie](sophie.jpg)

- **A grown woman**: more cheekbone and brow bone, a longer bridge to the nose, a longer face. Her nose, mouth, outline and half smile are kept.
- **Eyes**: a lid that can be seen, with a crease and lashes at its edge (`upper_lid`; the scan's skin hung over it), a little larger, clear hazel with a narrow dark rim.
- **Hair**: grown from the parting instead of the hairline, so that it falls over the edge and frames her. All of it follows one sheet: no lock crosses another. Fine single strands in front.
- **Skin**: faint patches and pores, no lines (`lively`, on her head alone).
- **All three heads made from scans**: lips that meet at rest (`meet`), lower teeth higher so that they show as teeth, gums the colour of gums.
- **Nobody else is changed**: an older woman and a man come out the same to the pixel; Seraphina and Valeria differ at the lips only. The light, the movements and what "Describe" sends are as they were, but for one thing: a blink takes less of the skin under the brow with it on Sophie's head, as it creased her brows.

**Still wrong**: a faint pale rim round the corners of her lower lip. Seen very close the locks have corners, and at the side a few bunch together. With the mouth wide open the gum is a blocky shape. The older sheets below show her as she was.

## Joined with try/editor 11e7c524b, 25 December, night
![Together: on the sofa, and in a hug](together.jpg)

- **Two people under the longer lens**, looked at for the first time: from every side in a hug and on the sofa. One fault found and put right: when the camera went through somebody's head on the way to another face, that head was seen cut open. Now whoever it is inside of isn't drawn.
- **"Describe"** sends 3,747 characters for her and 3,430 for him, letter for letter what try/editor sends.
- **One picture** (640 by 360, high, no graphics card, so only good for comparing), two women close: try/editor, long waves, 1,988 ms and 1.05 million triangles; here Sophie's waves 1,761 ms and 1.42 million, Valeria's hair 1,597 ms and 1.21 million. The page's own work is the same, 2 to 3 ms.
- **Not ours, and on try/editor too**: in the hug a hand of hers sinks into his back with some clothes.
- **Seraphina's loose strands** lie across her cheek seen from the side, and look like scratches there.

## Faces from a scan, 25 December, late evening
The owner: "there hair is nice but there faces are horrific", then "looking much better but they look very asian", then "somewhat better [...] sophie looks way too manually" (manly).

![The three](best.jpg)

Without hair or make-up, the same skin, eyes and brows on all three:

![No hair, no make-up](no-hair-no-make-up.jpg)

![Front, turned, side, without hair, smiling, eyes shut](from-the-scan.jpg)

The faces no longer come from MB-Lab. Each is a new mix of shapes measured from real face scans (USC ICT-FaceKit, MIT), laid on our own head so that the lids, lashes, lips, expressions, pictures and hair keep working. Nobody real is copied. Grey, the scan beside ours: [scan and ours](scan-and-ours.jpg).

- **All three** begin from one base, a grown European woman near the average of many (`BASE` in `scan_mix.py`), as strong mixes gave odd, plain people. Each then has a few features of her own. The cheeks and jaws are smooth, the lips fuller, and left and right are the same.
- **Sophie** is a new face: a soft heart-shaped outline, a slim small nose, a short upper lip and a wide full mouth, wide-set clear eyes, lighter brows, a slimmer neck. Her age is set to 28 (it was 26).
- **Seraphina**: level eyes close together, low brows, a narrow straight nose, a long face.
- **Valeria**: high cheekbones, longer eyes, the fullest lips. They tilt up only a little.
- **How far apart they are** (`alike.mjs`, measures that differ by 8%): Seraphina and Sophie five, Sophie and Valeria three, Seraphina and Valeria two. Pushed further apart, Valeria's jaw went lumpy and she looked younger, so looks came first. Without hair, Seraphina and Valeria could be sisters.
- **Hairline** (these three styles only): lower and uneven, the short hairs few, fine and flat, the way the hair is combed. The skull is rounder on top.
- **Light**: as it was before; nothing is changed for anybody. Only heads made from scans have a little shade beside the nose, under the lip and under the jaw (`carved`).
- **Collars**: no bright stripes inside a jacket's collar. The inside of every garment is matt now.
- Every other head has the shape it had. "Describe" sends what it sent. How to build it: `tools/scene-maker-faces/HANDOVER-finish.md`.

Other hairstyles on them, mouths open, and two older heads:

![Others](other-hair-mouths-open.jpg)

**Still wrong**: the lower teeth show as one pale piece when the mouth is open. The lips stand a hair apart at rest. By Seraphina's ear, where the light from behind meets her hair, there is a soft patch. A few of Sophie's locks still pass through one another by her cheek.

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
