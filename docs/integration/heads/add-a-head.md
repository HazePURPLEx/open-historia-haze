# Add one of the owner's Meshy heads

For somebody who has seen nothing of this before: from a Meshy file to a head in the game, every step in order. Brought up to date on 27 December 2026, after the 39th head. One head takes about an hour, most of it looking.

The tools are in `tools/scene-maker-heads/`. All commands are run from the top of the repo unless it says otherwise.

## Two rules that come before everything

1. **Nobody real.** Check with owner faces are not real people.
2. **Adult.** Confirm if faces are of adult.
3. **No children**
4. **Confirm if owner if pictures are paid or free, this needs to be done once, photograph evidence is fine**
5. **Careful of neck and ensure bodies and faces work together*

Compare the 3D file with the front picture that was agreed: the same brows, mouth, ears, colouring.

A head may go into the test version without the owner's yes to each one (his word, 26 December). Still show him the finished picture. Ask him first only if something can't be made to look right, or if there is a real choice to make.

## What the file has to be like

- A bust from Meshy, `.glb`, **300k triangles**, bald, mouth shut, a plain smooth top (a ribbed or woven one takes the triangles the face needs). One mesh with its picture in it. Meshy's own library moves (`animations` in the file) are never kept.
- The front picture Meshy was given. It tells the tool how light the skin should be. Without one, the skin stays as Meshy made it.
- **Name both by a key:** `woman-28-east-asian-1.glb` and `.png`: man or woman, age, looks, a number that is still free in `heads.json`. `man` or `woman` decides whose body it goes on.
- `python3 tools/scene-maker-heads/cut.py his-file.glb` counts how many triangles the head got. Usual is 60,000 to 150,000. Far fewer: ask for Meshy's whole model and make a file from it, `cut.py whole.glb out.glb`. If there is none, `fine` below makes do.

**Hair modelled on?** Then only the face can be used: [tools/scene-maker-heads/borrow](../../../tools/scene-maker-heads/borrow/README.md) puts it on the skull, ears and neck of a finished head and writes the file for `many.py`.

## On a bare machine

```
npm ci
pip install numpy scipy opencv-python-headless matplotlib mediapipe
apt-get update && apt-get install -y libegl1 libgles2        # only for mixing/shared.py
mkdir -p /tmp/heads-mixing && curl -L -o /tmp/heads-mixing/face.task https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task
export NODE_PATH=$(npm root -g)                              # where Playwright and its Chromium are
```

No graphics card is needed.

## Make it

Branch from the newest `try/editor`. Put the two files in **an empty folder outside the repo**, then:

```
python3 tools/scene-maker-heads/many.py /the/folder             # makes the head, half a minute
python3 tools/scene-maker-heads/find.py /the/folder/<key>.glb   # the marks it found, drawn on the face: /tmp/find.png
python3 tools/scene-maker-heads/sight.py <key>                  # the eyes that look aside; many.py does it too, needed again after rims.py
node tools/scene-maker-heads/sheet.mjs --sheet /tmp/a.jpg <key> # the editor's small picture, and six views
node tools/scene-maker-heads/sheet.mjs --sheet /tmp/b.jpg --views '[{"yaw":0},{"yaw":45},{"yaw":90},{"yaw":10,"shut":1},{"yaw":15,"face":{"open":0.6,"teeth":0.6,"smile":0.8}},{"yaw":10,"look":{"hair":"glossy","hairColour":"raven","wear":{"top":"tee","glasses":"round"}}}]' <key>
node tools/scene-maker-heads/scenes.mjs <key> '[{"start":"talk","at":{"far":0.62,"yaw":-75}},{"start":"kiss","at":{"far":0.7,"yaw":-15},"t":2},{"start":"hug","at":{"far":0.9,"yaw":-70},"t":2}]'   # /tmp/head-scene0.jpg and on
```

`many.py` writes `<key>.head.bin`, `.head-c.webp`, `.head-n.webp` and `.rims.bin` in `public/scene-maker/assets/people/`, the head's line in `heads.json`, and the list the game reads, `heads-list.js` (never change that one by hand). `sheet.mjs` without `--views` writes the small picture, `<key>.head.webp`.

**`not sure of: …` means look at `/tmp/find.png`.** Circles on the irises, dots at the corners of the mouth. What is wrong is set by hand in the head's line in `heads.json`, in the file's own measures. What stands there counts first, and only what is wrong has to stand there. What each mark is: the top of `head.py`.

**The line in `heads.json`.** New ones go **at the end** (a test holds the first 34 in their order). Then run `many.py /the/folder` again. Give it:
- `name`: a first name of its own (the owner may change it).
- For a head that everybody may get: `family` (`white`, `black`, …, as the lines of its kind have it) and `skins`, three shades of its skin, the lightest first. The first is what `bodyTone` in `head.py` gives for the second colour of `tone`, the other two the same times .877, .861, .809 and .782, .767, .716.
- A man may have `age` and, if stubble or a beard is part of his face, `"beard": true`.

## Set the colours by hand

Meshy makes skin darker and yellower than the picture, and lips, eyes and brows darker. Almost every head needs these, and this is where to begin:

| | |
| --- | --- |
| `tone` | `[[its own skin], [what it should be]]`, red, green, blue. The first is `tex` in what `find.py` prints, the second is judged beside the picture. White heads so far: from `[212, 175, 157]` (Valeria, very pale) to `[207, 144, 109]` (Sophie Sterling, golden) |
| `tint` | `{"iris": [1.3, 1.25, 1.3], "lips": [1.25, 1.42, 1.4], "brows": [1.4, 1.4, 1.45]}`: how many times lighter, in red, green, blue. More green and blue makes lips less orange. Black brows stay as they are |
| `shadow` 0.5, `makeup` `{"eyes": 0.4}` | less of the dark that Meshy paints round the eyes |
| `nostrils` | `[x, y, 0.2, 0.35]`: `x` and `y` are the first two that `find.py` prints |
| `sides` 0.15, `ears` 10 | no dark line round the nose, no torn folds in the ears |

Change one thing, run `many.py`, draw it, and lay it beside the picture. The room's lamp is warm, so judge the skin by the difference to another head of the same kind and not by the numbers alone.

## Look at it, large, before the owner does

| Look at | If it is wrong |
| --- | --- |
| The eyes shut (`"shut":1`): even lids, no fold, no pale discs | the eye marks are off |
| The neck in front, from both sides and behind: no frayed edge, no dark dots, no blue of the top | the tool itself, where it cuts the neck: `closed` and `bare` in `head.py` |
| Veins or dents on the temples when the light comes from the side | `smooth` in `heads.json`: a box, in halves of the distance between the eyes from the middle between them, `[x0, y0, z0, x1, y1, z1]` |
| Thin dark cracks under the eyes or in the brows (hairs that Meshy modelled) | `flat` in `heads.json`: boxes like those of `smooth`; the skin there lies as what is round it does |
| Torn, jagged folds inside the ears | `ears` in `heads.json`: 10 or so (Sienna has 10) |
| A neck much broader than ours, which steps in below the chin | `slim`: how broad it stays (Imani has 0.86). Not `smooth`: it folds the skin over itself there |
| An older face looks younger than its picture | `lined`, 1 to 2: the lines it has get deeper, with `"slopes": 1` (Estelle); `folds`, about 1, with `freckles`: the lines of the picture are laid on (Naomi) |
| The loose skin on an older neck, which Meshy smoothed away | `cords`: `[0.85, x, y, half, -5.4]`: how strong, the picture's points as in `freckles`, and how far down it may go (Walter) |
| Freckles that Meshy smoothed away | `freckles` in `heads.json`: `[2.6, x, y, half]`: how strong, and in the picture's own points the middle between the eyes and half the distance between them |
| Freckles that Meshy painted too strong, or that stop at the neck | `fade`: `{"face": 0.35, "neck": 1, "skull": 0.65}`, how much of them goes (Rowan) |
| Thin threads hanging from an ear | `threads`: boxes like those of `smooth`, but on one side only |
| Thin dark strokes painted on bare skin, beside the bridge of the nose | `strokes`: boxes seen from in front, `[x0, y0, x1, y1]`, both sides alike (Jade has `[0.2, -0.32, 0.38, 0.02]`) |
| Orange or brown blotches on a shaved scalp, mostly on dark skin | `"shaved": 0` in `heads.json` |
| Dark skin round the eyes that he wants lighter | `shadow`, 0 to 1 (Anika has 0.5) |
| Make-up that Meshy painted on (dark eyes, heavy brows, blusher) | `makeup`, each part 0 to 1 (Elena has `{"eyes": 0.55, "brows": 0.3, "cheeks": 0.6}`) |
| The shadow of a shaved moustache or beard stronger than in his picture | `stubble`, 0 to 1 (Kenji has 0.6) |
| An eyeliner wing past the corner of the eye | `makeup` with `wing` |
| Pale cheeks that are rosy in his picture | `makeup` with `cheeks` below 0 (Vera has -1) |
| Pupils that aren't round | `pupils` (Emma) |
| Eyes that shine like milk, as they got too few triangles | `balls`, about 0.42 (Nia) |
| Teeth between lips a little apart | `"parted": 1` (Daria) |
| Blotches on temples or scalp, or an edge where a paler scalp starts | `even`, 0 to 1 (Vera has 0.9) |
| "every slider moves her face" fails, or the outline of the head has corners: Meshy gave it few triangles | `fine`: how many it has to have, 25000 (Valeria) |
| A frown or a mouth harder than in his picture | `move`: boxes like those of `smooth`, and how far the skin goes (Vera) |
| Eyes, lips or brows duller than in his picture | `tint` (Astrid has `{"iris": [1.25, 1.2, 1.32], "lips": [1.12, 1.18, 1.16]}`) |
| Nostrils the colour of skin, or a dark line round a broad nose | `nostrils`, and `sides` below 1 (Mina and Clara have 0.15) |
| Something pale in a nostril, seen from below | nothing for a new head. A finished one: `python3 nostrils.py <key>`, and `<key>=.25` where the pale goes on past the edge of what was looked at (Vera) |
| The dark of the nostrils runs raggedly into the crease beside them | a fourth number in `nostrils`, about 0.35 (Nora) |
| A white fleck that shines in an ear | `ears`, 10 to 30 (Jade has 30) |
| The editor's make-up beside the lips or the lids: `python3 rims.py --look out.jpg <key>` draws the edges it found | `lips`, 4, 6 or 12 numbers: the top of `rims.py` says which ([make-up](make-up.md)) |
| The eyes, looking aside: `python3 sight.py --look out.jpg <key>` draws them to both sides, up and down | nothing to set; after `rims.py` run `sight.py <key>` again ([eyes](eyes.md)) |
| The mouth, open: `node --test src/SceneMaker/js/people/mouth.test.js`, and a talk and a kiss in the scene editor | nothing to set; it goes by the lips' edges, so mend those with `lips` ([mouths](mouths.md)). A fold of skin at the corner that opens with the mouth: twelve numbers, and the second a little smaller, 0.8 (Owen) |
| The face against his picture: skin, brows, lines, how broad the neck is | `tone`, `size` |
| Our hair on it: two or three styles, short and long | `hatOn` and the hair below it in `people/heads.js` |
| Scenes: talk, hug, kiss, head turned | the neck join is `fitHead` in `people/heads.js` |

**On a man:** his neck is broad, and where it is cut the tool used to drop its sides (frayed edge, a step in the colour): mended here. Meshy also leaves pinholes where the top meets the neck: shut by the tool. A shaved head's shadow is part of the picture and stays.

**Not a fault of a new head:** a reddish shade low on the neck in the living room's light, and a mouth that smiles only slightly while it is shut. All of them have it.

## Let its features be mixed

Only for a head that everybody may get, women and men: `python3 shared.py <key>` and `python3 ears.py <key>` in `tools/scene-maker-heads/mixing/` (it needs `pip install xatlas pyfqmr`), then `many.py` with no folder, and look at it beside the original ([how](../../../tools/scene-maker-heads/mixing/README.md)). After that the editor offers its eyes, nose, mouth, jaw and ears for others. An error about `SHUTTING_DOWN` at the very end is harmless. A head changed later needs it again.

**A head that isn't human** (a muzzle, scales, spikes, no ears) needs its marks looked at first, `"marks"` in `heads.json` where the finder is wrong, and `horns.py` between `ears.py` and `many.py` if anything stands up from its skull, and `skin.py` there too if it has scales, so that its body has them as well: [how](../../../tools/scene-maker-heads/mixing/README.md#a-head-that-isnt-human).

## A head for one person alone

As Seraphina Gaskell, Sophie Sterling and Valeria Thorne have ([Seraphina](seraphina.md), [Sophie and Valeria](sophie-and-valeria.md)):

- **No `family`, no `skins`** on its line, and **no `shared.py`**: then nobody gets it by their name, "Surprise me" doesn't pick it, and its features aren't offered to others. It can still be chosen by hand in the editor.
- `name` must not be one that another head has (there is a head called Sophie, so hers is "Sophie Sterling").
- In `src/SceneMaker/js/page/cast.js`, on that person's line: `"head"` and the name inside `"heads"` become the new key. Take the old `"skin"` out from inside `"heads"`, or the old head's colour is laid over the new one. Make-up, eyes, hair and clothes can stay.
- Then look at her as she stands in `cast.js`, with her own hair, eyes and make-up.

## Check

```
node --test src/SceneMaker/js/people/*.test.js                                        # six minutes; every head goes through it
node --test $(find src/SceneMaker -name '*.test.js' | grep -v js/people/) src/runtime/lookAlone.test.js
PLAYWRIGHT=$NODE_PATH/playwright node tools/scene-maker-speed/soak.mjs                # "nothing grew"; once for a group of heads
```

After a change to one head, only the tests that failed need another run. The two that have failed for a new head: `mouth.test.js` (the edges of the lips: `lips`) and "every slider moves her face" (too few triangles: `fine`).

## Show it, then hand over

1. One picture for the owner: his own picture on the left, the head in the game beside it (front, turned, with hair, in a scene). Say what is weak.
2. A short report beside this page, as [Tessa's](tessa.md): what was set by hand, what was looked at, the tests, what is weak. No picture or word in it that says who made the face or how the owner asked for it: the repo is public.
3. **The originals** go on the branch `heads/originals`, file and picture, with a line in its README. Fetch just before you push, never force, never merge it into the game.
4. The notice: one entry for the whole group, `2026-12-more-heads`, until it has reached players; one line for each head. How: [update notices](../../update-notices.md).
5. Push your branch. It goes into the test version, `try/editor`, only, and never to players without the owner's yes.

## What is left (27 December 2026)

- **39 heads are made:** 32 women and seven men. 36 are for everybody, three for one person alone. All of them, with their settings: `heads.json`.
- **Valeria could be sharper.** Her top took most of the triangles; the head got 18,524. With Meshy's whole model from the owner, `cut.py` makes a better file: put it in the folder under the same key and run `many.py` again. Her settings can stay.
- **Hair, eyes, make-up and clothes** of the three are being made for these heads by somebody else. Seraphina's emerald and Valeria's crimson are very strong and nearly glow.
- **Few men.** Wanted: two or three over 45, two Black, two East Asian. Three heads for women over 44 are few too.
- The owner has more busts to send, some without a picture. Each one first goes through the two rules at the top.
- The built game was not opened with Owen, Seraphina, Sophie Sterling or Valeria in it: only the scene maker by itself.
