# Add one of his Meshy heads

For whoever makes the next one. Claude E keeps the tool (`tools/scene-maker-heads/`) and the list, looks at every head, and hands them to Alpha in groups. The owner said on 26 December 2026 that heads he sends go into the test version without his yes to each one, so the look you and Claude E take at it is the last one. Still show him the finished picture. **Ask him first only if something can't be made to look right, or if there is a real choice to make.**

## Before you start

- Branch: `heads/<key>`, from `try/editor` (`318fb2f54` or later has the tool). `pip install scipy opencv-python-headless`; Node packages as for the game.
- **Key:** `man-35-white-1`, `woman-28-east-asian-1`: man or woman, age, looks, a number. `man` or `woman` decides whose body it goes on.
- Use the **300k** file. Look inside for `animations`: Meshy's own library moves are taken out before anything is stored. (None in the single heads so far.)
- **Never from a photo of a real person.** If a file or picture hints at one, ask the owner first.
- `python3 tools/scene-maker-heads/cut.py his-file.glb` counts how many triangles the head got. Far fewer than 60,000 of 300,000 (a woven top eats them): take Meshy's whole model and make a file from it, `cut.py whole.glb out.glb`.
- Put `<key>.glb` and his front picture, `<key>.png`, in **an empty folder outside the repo**. The picture tells the tool how light the skin should be.
- **The original** goes on the branch `heads/originals`, file and picture, with a line in its README. Fetch just before you push, never force, never merge it into the game.

## Make it

```
python3 tools/scene-maker-heads/many.py /the/folder            # about half a minute a head
python3 tools/scene-maker-heads/find.py /the/folder/<key>.glb   # the marks it found, drawn on the face: /tmp/find.png
node tools/scene-maker-heads/sheet.mjs --sheet /tmp/a.jpg <key>   # the editor's small picture, and six views
node tools/scene-maker-heads/sheet.mjs --sheet /tmp/b.jpg --views '[{"yaw":0},{"yaw":45},{"yaw":90}]' <key>   # large
node tools/scene-maker-heads/scenes.mjs <key> '[{"start":"talk","at":{"far":1,"yaw":20},"look":{"hair":"short"}}]'
```

It writes the five files in `public/scene-maker/assets/people/`, the head's line in `heads.json` and the list the game reads. **Give it a first name** in `heads.json` (the owner may change it), then run `many.py` with no folder to write the list again.

**`not sure of: …` means look at `/tmp/find.png`.** Circles on the irises, dots at the corners of the mouth. What is wrong is set by hand in the head's line in `heads.json`, in the file's own measures; what stands there counts first, and only what is wrong has to stand there. What each mark is: the top of `head.py`.

## Look at it, large, before he does

| Look at | If it is wrong |
| --- | --- |
| The eyes shut (`"shut":1`): even lids, no fold, no pale discs | the eye marks are off |
| The neck in front, from both sides and behind: no frayed edge, no dark dots, no blue of the top | tell Claude E, with the picture |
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
| A frown or a mouth harder than in his picture | `move`: boxes like those of `smooth`, and how far the skin goes (Vera) |
| Eyes, lips or brows duller than in his picture | `tint` (Astrid has `{"iris": [1.25, 1.2, 1.32], "lips": [1.12, 1.18, 1.16]}`) |
| Nostrils the colour of skin, or a dark line round a broad nose | `nostrils`, and `sides` below 1 (Mina and Clara have 0.15) |
| The dark of the nostrils runs raggedly into the crease beside them | a fourth number in `nostrils`, about 0.35 (Nora) |
| A white fleck that shines in an ear | `ears`, 10 to 30 (Jade has 30) |
| The editor's make-up beside the lips or the lids: `python3 rims.py --look out.jpg <key>` draws the edges it found | `lips`, 4, 6 or 12 numbers: the top of `rims.py` says which ([make-up](make-up.md)) |
| The eyes, looking aside: `python3 sight.py --look out.jpg <key>` draws them to both sides, up and down | nothing to set; after `rims.py` run `sight.py <key>` again ([eyes](eyes.md)) |
| The mouth, open: `node --test src/SceneMaker/js/people/mouth.test.js`, and a talk and a kiss in the scene editor | nothing to set; it goes by the lips' edges, so mend those with `lips` ([mouths](mouths.md)) |
| The face against his picture: skin, brows, lines, how broad the neck is | `tone`, `size` |
| Our hair on it: two or three styles, short and long | tell Claude E |
| Scenes: talk, hug, kiss, head turned | the neck join is `fitHead` in `people/heads.js`: tell the thread that keeps it |

**On a man:** his neck is broad, and where it is cut the tool used to drop its sides (frayed edge, a step in the colour): mended here. Meshy also leaves pinholes where the top meets the neck: shut by the tool. A shaved head's shadow is part of the picture and stays.

## Let her features be mixed

When a woman's head is finished: `python3 shared.py <key>` in `tools/scene-maker-heads/mixing/`, then `many.py` once more, and look at her beside the original ([how](../../../tools/scene-maker-heads/mixing/README.md)). After that the editor offers her eyes, nose, mouth and jaw for the other women too. A head changed later needs it again. Men not yet.

## Show him, then hand over

1. One picture for the owner: his own picture on the left, the head in the game beside it (front, turned, side, with hair, in a scene). Say what is weak. He doesn't have to answer.
2. Push the branch, put his file and picture on `heads/originals` (fetch first, others add to it too), and tell Claude E's thread the branch, the commit and what is weak. In it only your head's own files, its line in `heads.json` and in `heads-list.js`. **A change the tool needs goes to Claude E as words or a patch, not on your branch.**
3. The notice: one entry for the whole group, `2026-12-more-heads`; Claude E adds the line.
