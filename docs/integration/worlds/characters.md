# Special characters made from models

One model at a time becomes a person the game can open: a near and a far file in `public/space-age/races/`, with bones and with the moves `walk`, `stand` and `talk`, for `src/Game/Space/races/found.js`. The maker and the licence of each are in `public/space-age/races/CREDITS-characters.txt`. The big originals are not in this repository.

## Done
| Key | Who | Near | Far |
|---|---|---|---|
| `ysrene` | Violet Liss, Ysrene, captain of one of their ships | 99,729 triangles, 7.1 MB | 22,894 triangles, 2.4 MB |

She is not in the world yet: nothing in the game asks for her file. To put her there, a row in the list of people with `kind: "found"`, `body: "ysrene"` and `own: true` is enough.

The near file is twice as many triangles as the others there (they have about 45,000), nearly all of it her own hair and face; it is as large as the two Hurn. Not measured on a real graphics card.

Made for her, since a bust has none of it: everything below her waist and elbows, and all that moves in her face. Speech is made up, not fitted to words.

## How a bust is made whole
Python needs `bpy numpy scipy opencv-python-headless xatlas embreex fast_simplification`. All of it is in `scripts/space-age/characters/`, with one JSON for each person (`ysrene.json`) that holds what has to be read off her pictures by eye: where lips and eyelids run, the joints, how she stands and walks, and her colours.

| Step | What it does |
|---|---|
| `bust.py big.glb ysrene.json work` | Stands her up in metres, takes the twist out of her shoulders, makes the light model, and draws the face from in front to read the marks off |
| `node body-out.mjs bare.json` and `boots.json`, with `"rest": true`, about 184 cm tall, bare and in `longboots` | Our own body, straight, with how much each bone pulls |
| `under.py work/low.npz bare.json boots.json work/under.npz` | Legs, boots, forearms, hands, belt and coat, each light and fine |
| `face.py work/low.npz work/front.npz ysrene.json work/face.npz` | Cuts eyes and lips open, puts in what belongs behind them, and writes down how the face moves |
| `bake.py work/big.blend work/high.npz work/face.npz work/under.npz work/drawn` | Draws colours, roughness and relief of the fine models on to the light one (about three minutes) |
| `rig.py work/drawn work/face.npz work/under.npz bare.json ysrene.json ysrene.glb` | Bones, moves and the finished file; with `plain` at the end the one the far file is made from |
| `python ../races/lighter.py plain.glb out ysrene 20000 20000 1024` | The far file (only `-far.glb` of what it writes is used) |
| `node look.mjs ysrene.glb out 900 900 '[...]'` | Pictures, or the frames of a film, by the engine the game uses |

`moving.py`, `gait.py` and `hang.py` are the same as in `scripts/space-age/alien-looks/film/` on the branch of the alien looks.
