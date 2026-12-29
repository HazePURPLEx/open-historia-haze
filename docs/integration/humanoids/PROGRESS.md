# Humanoids in the Editor: how far each one is

One line for each model. The marks and colours of each head are in `tools/scene-maker-heads/heads.json`.

| Key | Name | Source | Head | Mixing | Pieces | Body | Set by hand | Weak |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `woman-28-white-5` | Maren | Meshy community model "Face", CC0, 1,127,304 triangles, made lighter with `cut.py` (90,000 for the head) | Made and looked at; waits for the owner's yes | Not begun | None | The game's own | `tone`, `tint`, `even`, `ears`, `sides`, `nostrils`; the tool found all the marks | The shaved shadow of the model is evened out |

**Looked at on Maren:** front, side, behind, eyes shut, mouth open, three hairstyles, glasses, two hats, a talk and a hug. `mouth.test.js` passes with her in the list. The rest of the tests are still to be run before she goes into `try/editor`, and her update notice is still to be written.

**Still missing on this machine:** `mixing/shared.py` needs `face_landmarker.task` from storage.googleapis.com.
