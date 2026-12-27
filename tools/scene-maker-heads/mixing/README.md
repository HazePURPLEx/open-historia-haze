# Mixing his heads

Every head that mixes is laid onto one mesh, Clara's for women and Mateo's for men, so that any part of one face can go with any part of another. The scene maker does the putting together (`src/SceneMaker/js/people/mixed.js`); these tools make the files it does it from. What it is and what is weak: [docs/integration/heads/mixing.md](../../../docs/integration/heads/mixing.md).

## A new head joins

After the head itself is finished ([add-a-head.md](../../../docs/integration/heads/add-a-head.md)), from this folder:

    python3 shared.py woman-28-east-asian-1     # her three .mix files, about a minute
    python3 ../many.py                          # the list says `mixes: true`, and the editor offers her

Look at her beside the original, front and turned: put her four features on Clara and Clara's on her. `python3 shared.py new` does every head whose files are missing or older than the head. **A head made again has to be done again here too.** Sophie can't be mixed (she has her own hair). A man with a beard needs `"beard": true` in `heads.json`, so that it goes on whole.

It needs `numpy scipy opencv-python matplotlib mediapipe` (on a bare machine also `libegl1 libgles2`), and Google's [face_landmarker.task](https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task) as `face.task` in `/tmp/heads-mixing/`, or the folder that `MIX_WORK` names.

## The files, in `public/scene-maker/assets/people/`

- `shared.her.bin`, `shared.her.parts.webp` (and `him`): the mesh, its picture layout, and which place belongs to which feature. `python3 shared.py her` makes them. **Made anew, every head has to be done again.**
- `<head>.mix.bin`: where that mesh lies on this head, and how each feature of hers settles into another face. `<head>.mix-c.webp`, `<head>.mix-n.webp`: her colours and relief in the shared layout.

## The steps

- `marks.py`: 478 marks on a face, set by the face finder.
- `wrap.py`: the mesh drawn onto a head: by the marks, then close to the skin; ears and nostrils are laid as a whole, and what folded over is smoothed out.
- `shared.py`: the files.
