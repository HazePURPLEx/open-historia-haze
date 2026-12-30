# Mixing his heads

Every head that mixes is laid onto one mesh, Clara's for women and Mateo's for men, so that any part of one face can go with any part of another. The scene maker does the putting together (`src/SceneMaker/js/people/mixed.js`); these tools make the files it does it from. What it is and what is weak: [docs/integration/heads/mixing.md](../../../docs/integration/heads/mixing.md).

## A new head joins

After the head itself is finished ([add-a-head.md](../../../docs/integration/heads/add-a-head.md)), from this folder:

    python3 shared.py woman-28-east-asian-1     # her three .mix files, about a minute
    python3 ears.py woman-28-east-asian-1       # her three .ears files, half a minute: her real ears, for any face
    python3 horns.py KEY                        # only a head with horns, spikes or a crest: her three .horns files, half a minute
    python3 skin.py KEY                         # only a head with scales: its skin for women and for men, half a minute
    python3 ../many.py                          # the list says `mixes: true` and `ears: true`, and the editor offers her

Look at her beside the original, front and turned: put her four features and her ears on Clara, and Clara's on her. `python3 shared.py new` does every head whose files are missing or older than the head. **A head made again has to be done again here too.** Sophie can't be mixed (she has her own hair). A man with a beard needs `"beard": true` in `heads.json`, so that it goes on whole.

It needs `numpy scipy opencv-python matplotlib mediapipe xatlas pyfqmr` (on a bare machine also `libegl1 libgles2`), and Google's [face_landmarker.task](https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task) as `face.task` in `/tmp/heads-mixing/`, or the folder that `MIX_WORK` names.

## A head that isn't human

A muzzle, scales, spikes, no ears: `head.py` first, then the same commands in the same order (`shared.py`, `ears.py`, `horns.py`, `skin.py`, `many.py`). The tools see by themselves that there are no human ears.

- **The marks.** The face finder knows human faces. On another it is right about some marks and wrong about others, so look at them first and set by hand what is wrong, in the head's line in `heads.json`: `"marks": { "nose": [x, y], "nostril": [x, y], "mouth": [x, y] }`. Measured on the model like `eye` and `mouth` there; a mark that is on both sides is given for `x` above 0. The names: `brow`, `eyeOut`, `eyeIn`, `eyeTop`, `eyeLow`, `bridge`, `nose`, `noseLow`, `nostril`, `mouth`, `lipTop`, `lips`, `lipLow`, `chin`, `cheek`. The other marks go along with those that are set, and those that aren't set stay where they were found. For a muzzle, set at least the nose, the nostrils, the corners of the mouth, the lips and the chin.
- **The eyes.** Lids, lashes, make-up and looking aside are laid out for a human's eye: level, and of one size. For eyes that stand aslant or are larger: `"slant": [[x, y, degrees, size], …]`, first the eye at +x, then the one at -x, both given for `x` above 0 and in halves of the distance between the eyes: the middle of the opening, how far its outer corner is turned up, and how much larger it is than a human's. `lids.py`, `rims.py` and `sight.py` then look at each eye in a frame of its own, turned level. Where they still don't find the edge of the opening or the iris, set them by hand in that frame: `"opening"` (two rows of ten: where it begins and ends, the height of both corners, then of the upper and the lower edge and how each is bowed; the top of `rims.py`) and `"irisesAt": [[x, y, half its width], …]`. Draw them with `rims.py --look` and `sight.py --look`.
- **The mouth.** The line of a muzzle's lips is given with twelve numbers in `lips` (the top of `rims.py`). Teeth, tongue and the dark behind them lie lower and closer by themselves where the jaw is thin (`people/mouth.js`). Look at it open, from the front, both sides and turned.
- **What nobody else can wear:** `"keeps": ["mouth", "jaw"]`. A muzzle's mouth and jaw on a human face look like nobody's, so the editor doesn't offer them to others. She can still wear a human's.
- **No ears:** `ears.py` cuts out the bare side of the head instead, the list says `ears: "bare"`, and the editor lets her wear anybody's ears and offers hers to nobody.
- **Scales** are measured (`scales` in the `.mix` file); above 0.1 they end one by one where they meet smooth skin. People have 0.01 to 0.04.
- **Its skin:** `skin.py` takes its colours without its eyes, nose and mouth, and `many.py` writes the four main ones into the list (`scaly`). From then on its own body has scales, and the editor offers its skin to everybody. Look at it on a woman and on a man, from the front, the side and behind, with bare arms.
- **Hair on it:** its spikes stay on, also under a hairstyle.
- **Its race:** `"race"` in its line in `heads.json`, or the editor sorts it among the humans.

Look at her with a human's nose and with a human's mouth, with ears of somebody else, and at a human with her eyes: from the front, turned and from the side.

## The files, in `public/scene-maker/assets/people/`

- `shared.her.bin`, `shared.her.parts.webp` (and `him`): the mesh, its picture layout, and which place belongs to which feature. `python3 shared.py her` makes them. **Made anew, every head has to be done again.**
- `<head>.mix.bin`: where that mesh lies on this head, and how each feature of hers settles into another face. `<head>.mix-c.webp`, `<head>.mix-n.webp`: her colours and relief in the shared layout.

- `shared.her.ears.bin` (and `him`): which part of the shared mesh goes when real ears are sewn on, the edge that is left for them, and the free places in the picture they are painted into. `python3 ears.py her him` makes them. **Made anew with another width of skin (`SKIN`, `HOLE`), every `.ears` file has to be made again.**
- `<head>.ears.bin`, `<head>.ears-c.webp`, `<head>.ears-n.webp`: the two real ears of a head, with a finger's breadth of skin all round, cut from its finished files as they are.
- `<head>.horns.bin`, `<head>.horns-c.webp`, `<head>.horns-n.webp`: its horns, spikes and crest, each with a hem that goes under the skin. Their picture goes into the rows from 1888 down, which the shared layout leaves empty: **keep them empty**.
- `<head>.skin-her.webp`, `<head>.skin-him.webp`: its skin in the shared layout, three pictures one below the other: its colours, how far the scales stand out, and where the colours are its own and not filled in.

## The steps

- `marks.py`: 478 marks on a face, set by the face finder.
- `wrap.py`: the mesh drawn onto a head: by the marks, then close to the skin; ears and nostrils are laid as a whole, and what folded over is smoothed out. A collar that came with the neck (`dressed`) is left out: the skin under it is drawn from above it and from the shared mesh.
- `shared.py`: the files.
- `skin.py`: a head's skin. How it is put on: `src/SceneMaker/js/people/skin.js`.
- `scales.py`: draws `scales.webp`, the scales that all such skins share. How they are laid on: `src/SceneMaker/js/people/scales.js`.
- `horns.py`: the horns. How they are set back on: `src/SceneMaker/js/people/horns.js`.
- `ears.py`: the ears. How they are fitted to another head at run time: `src/SceneMaker/js/people/ears.js`.
