# Mixing his heads: a trial

One mesh (Clara's) is wrapped onto other heads, so that any part of one face can go with any part of another. **A trial: nothing here is in the game, and nothing in the game uses it.** What came out, with pictures: [docs/integration/heads/mixing.md](../../../docs/integration/heads/mixing.md).

It writes head files and lines of `heads-list.js` into the repo that `MIX_REPO` names. **Give it a scratch copy** (`git worktree add --detach <folder> origin/try/editor`), never the one you work in. Its own files go into the folder you run it from, so run it from an empty one.

Needs `numpy scipy opencv-python matplotlib mediapipe`, and Google's `face_landmarker.task` (from the MediaPipe pages) as `model/face.task` in that folder.

    export MIX_REPO=<scratch copy> T=<this folder>
    python3 $T/marks.py woman-27-white-1 woman-28-east-asian-1 woman-30-black-1   # 478 marks on each face, by themselves
    python3 $T/wrap.py  woman-27-white-1 woman-28-east-asian-1                    # Clara's mesh on Mina, about 45 s
    python3 $T/write.py woman-27-white-1 woman-28-east-asian-1                    # that as a head of its own, to put beside the original
    python3 $T/mix.py                                                             # the three mixed women; the list is at the end of the file
