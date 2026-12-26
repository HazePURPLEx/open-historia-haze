# Small faults in looks (26 December 2026)

By Claude F. Branch `claude/project-thread-n5ytme`, on top of `try/editor` `2e7ac6363`.

![Before and now: a plait at her throat, a collar on the shoulders, her top in a hug](faults.webp)

| Fault | What it was | What is changed |
|---|---|---|
| **B-469,** a plait kinks at her throat | One side of a plait went with her neck and the other with her shoulder, so it folded in | The whole width of a plait goes the same way: `middles` in `people/drape.js`, for one plait and two |
| **B-214,** skin beside her collar on the floor | A turned-over collar was made with its edge half a centimetre off the shirt; one looked in under it, standing too | `collarDown` in `people/nape.js` brings that edge down on to the shirt, once for each garment. Her shirt and pyjama top, his shirt, polo, dress shirt and shirt with a tie. Hoods and strips down the front are left alone. Hair isn't laid on that edge (`without`), or plaits get bites out of them there |
| **B-230,** ragged edge on his long coat | The sofa cut through the back of the coat between his thighs | It is drawn up a little there while he sits: `onLap` in `people/figure.js` |
| **A hole in her top in a hug** (not on the list) | A dress is one piece with its skirt, so a hand on her back pushed the top in as if it were skirt, and the skin came through | From the waist up it gives way as a top does: `high` in `people/materials.js` and `people/people.js` |
| **B-411,** nicks in hems | The last of them were his from behind | Looked at: his T-shirt, shirt, hoodie, jumper, polo and leather jacket are clean from all sides. Nothing left to change |
| **B-149,** skin close up slow to draw | Thought to be the skin | Measured on a face close up, without a graphics card: her skin is about 6% of the picture, her hair nearly 80%. Nothing is changed. Quicker hair would be a job of its own |

No garment, body or hair file is changed, and no saved person.

**Cost:** `collarDown` takes 60 to 80 ms (in node) the first time a shirt with a collar is worn, and nothing after that.

**Still there, all from before:**
- A nick of about 3 mm where collar and lapel meet, when she sits on the floor.
- His fingertips dip into the long coat over his knees.
- A small triangle of the shirt shows through the trousers when sitting with the knees apart, without a coat.
- A dark step beside the fly with a dress shirt tucked into jeans.
- "Shoulder length" hair has loose tufts over a collar when she sits on the floor.

**Checked:** the near tests (people, move, page, parts, notices), and pictures beside the version before: plaits over a T-shirt and a shirt with the head turned either way, straight and wavy hair over a collar, his tops from behind, a hug at several moments, a dance and a talk on the sofa. The full suite and the build are not run here.

The notice is `2026-12-collars-and-plaits`.
