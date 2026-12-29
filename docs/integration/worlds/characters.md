# Special characters made from models

One model at a time becomes a person the game can open: a near and a far file in `public/space-age/races/`, with bones and with the moves `walk`, `stand` and `talk`, for `src/Game/Space/races/found.js`. The maker and the licence of each are in `public/space-age/races/CREDITS-characters.txt`. The big originals are not in this repository.

## Done
| Key | Who | Near | Far |
|---|---|---|---|
| `ysrene` | Violet Liss, Ysrene, captain of one of their ships | 104,625 triangles, 7.3 MB | 23,464 triangles, 2.5 MB |

She is not in the world yet: nothing in the game asks for her file. To put her there, a row in the list of people with `kind: "found"`, `body: "ysrene"` and `own: true` is enough.

The near file is twice as many triangles as the others there (they have about 45,000), nearly all of it her own hair and face; it is as large as the two Hurn. Not measured on a real graphics card.

Made for her, since a bust has none of it: everything below her waist and elbows, and all that moves in her face. Speech is made up, not fitted to words.

## Where it stands (29 December 2026, 14:45)
- **Ysrene:** the owner has approved everything but her **hands, which are not approved**. They were made anew by `hand.py` and are being shown. No pull request before a yes.
  - Done: fingers no longer bend backwards. Still wrong: the back of the hand is a smooth mitt, each finger folds at one joint, the thumb hangs flat, the nails are square blocks.
  - What was found: our body's own hand, untouched, looks more natural than the posed one, so the pose spoils a part of it. The hand itself has only about 1,200 triangles and no knuckles or tendons. The free WebXR hand is no better (no nails, no knuckles).
  - Next: refine our hand (smoother, slimmer, with knuckles, tendons and nails drawn into its relief), a soft curl over all three joints with more towards the little finger, the thumb turned in; compare it with a real relaxed hand, then show it from six sides and from talking distance.
- **The horned woman** (head only) waits for good hands. Her people: Hurn. Job by the list's gaps: a singer of deeds. No name chosen yet. She needs a neck, a body and an outfit that goes with her crown.
- **After her:** the elf warrior, the pearl-crowned alien, the old blue woman.

Traps: the finger bends turn about "along x palm", with the palm pointing towards the body on both sides; drawing five views of a six million triangle model at once runs out of memory, so one at a time. `rig.py` must run after `bake.py` has said it is done and with the same `under.npz`: mixed, the raised hand tears. A hand that looks like a claw may only be half inside the coat: `clear.py` measures it.

## How a bust is made whole
Python needs `bpy numpy scipy opencv-python-headless xatlas embreex fast_simplification`. All of it is in `scripts/space-age/characters/`, with one JSON for each person (`ysrene.json`) that holds what has to be read off her pictures by eye: where lips and eyelids run, the joints, how she stands and walks, and her colours.

| Step | What it does |
|---|---|
| `bust.py big.glb ysrene.json work` | Stands her up in metres, takes the twist out of her shoulders (in the neck alone, along a line under the jaw: `place.neck` and `place.chin`; any higher and the jaw is turned against the face), makes the light model, and draws the face from in front to read the marks off |
| `node body-out.mjs bare.json` and `boots.json`, with `"rest": true`, about 184 cm tall, bare and in `longboots` | Our own body, straight, with how much each bone pulls |
| `hand.py` (called by `under.py`) | A relaxed hand from the body's own: slimmer, closed over three joints, knuckles, tendons, creases, nails. Alone: `hand.py bare.json out.npz` |
| `under.py work/low.npz bare.json boots.json work/under.npz` | Legs, boots, forearms, hands, belt and coat, each light and fine |
| `face.py work/low.npz work/front.npz ysrene.json work/face.npz` | Cuts eyes and lips open, puts in what belongs behind them, and writes down how the face moves |
| `bake.py work/big.blend work/high.npz work/face.npz work/under.npz work/drawn` | Draws colours, roughness and relief of the fine models on to the light one (about three minutes) |
| `rig.py work/drawn work/face.npz work/under.npz bare.json ysrene.json ysrene.glb` | Bones, moves and the finished file; with `plain` at the end the one the far file is made from |
| `python ../races/lighter.py plain.glb out ysrene 20000 20000 1024` | The far file (only `-far.glb` of what it writes is used) |
| `node look.mjs ysrene.glb out 900 900 '[...]'` | Pictures, or the frames of a film, by the engine the game uses. `"face": {"open": 0.9}` holds the face still in one shape, `DAY=1` is plain light, `BARE=1` the colours alone. Look at the mouth shut, half open and wide open from the front and both sides, beside the model, before anybody is shown her |

`moving.py`, `gait.py` and `hang.py` are the same as in `scripts/space-age/alien-looks/film/` on the branch of the alien looks.
