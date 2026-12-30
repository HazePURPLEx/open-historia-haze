# Special characters made from models

One model at a time becomes a person the game can open: a near and a far file in `public/space-age/races/`, with bones and with the moves `walk`, `stand` and `talk`, for `src/Game/Space/races/found.js`. The maker and the licence of each are in `public/space-age/races/CREDITS-characters.txt`. The big originals are not in this repository.

## Done
| Key | Who | Near | Far |
|---|---|---|---|
| `ysrene` | Violet Liss, Ysrene, captain of one of their ships | 103,678 triangles, 7.3 MB | 23,403 triangles, 2.5 MB |

She stands in the first street of the Bazaar (`FOLK` in `runtime/space/age/races.js`) and is one of the captains of the violet Liss (`ruled.js`).

The near file is twice as many triangles as the others there (they have about 45,000), nearly all of it her own hair and face; it is as large as the two Hurn. Not measured on a real graphics card.

Made for her, since a bust has none of it: everything below her waist and elbows, and all that moves in her face. Speech is made up, not fitted to words.

## Where it stands (30 December 2026, 03:35)
All five are in the test version. Talvenne, Orsithe and Sorvane get their places with the branch `worlds/place-characters`: Talvenne beside a pool in the first street of the Celestial Ring, Sorvane beside a warm stone in the first street of the Bazaar (both in `FOLK` in `runtime/space/age/races.js`), Orsithe beside the road into the Naiun's city (`STANDS` in `greatCities.js`; `lit: 1.1`, or her white dress burns out down there).

- **Ysrene:** in the test version (PR 23).
- **The horned woman** (head only), Hurn, Orskhane, a singer of deeds (`hurn-singer.json`): in the test version, in the Hurn's city (PR 32).
- **The blonde elf** (a bust sawn off flat), Liss of the sea, Talvenne, who builds their boats (`talvenne.json`): in the test version (PR 48).
- **The pearl-crowned alien** (a bust in a silk top), Naiun of the reef, Orsithe, who builds with coral (`orsithe.json`): in the test version (PR 56).
- **The old blue woman** (a bust with bare shoulders and two leather straps), Violet Liss, Sorvane, a healer aboard their ships (`sorvane.json`): in the test version (PR 61). 133,111 triangles near (8.8 MB), 26,702 far (2.3 MB), both drawn by the game's `found.js`. Order: `bust.py`, `face.py`, `healer.py`, `bake.py`, `rig.py`. Known: a few tiny gaps in her hair ends, seen from close behind. She is the last of the five.

Options of `bust.py` for a sawn bust, all in `place`: `cuts` (the flat faces to take away), `ends` and `lies` (hair sawn flat is drawn out into locks, and laid against our back), `fair` (yellow hair, fair skin and pale plates told apart), `care` (places that must keep their points), `off` and `collar` (scraps of clothes behind; collar edges taken for skin).

More options: `place.crown` in `bust.py` (an ornament that covers the skull, and a stiff collar, told from skin by an outline seen from the side); in `face`: `lids` (upper lids laid smooth over the ball, and with `own_lids` in their own colours), `turned` (eyes that look outwards by nature), `white`, `flesh`, `lash`; for `rig.py`: `wings` (which part of the bust's own sleeves goes with the arm), `stiff` (a crown goes with the head), `drop` (small boxes of crumbs to take away), `far_hair`.

Newest options: `place.pale` in `bust.py` (white hair beside blue skin, told apart by an outline of the face and boxes round the ears); `calm` as a number (only so far from the middle of the face, so that earrings stay), `threads` (what the model has grown between the lips goes) and `rest` (how far the lids cover the eye at rest) in the face; `few` and `matt` (small pieces of the face keep their own drawing; skin at least so rough) and `cool` in `paint.py` (blue or grey skin: hands take their colour from it all the same); `far_off` (in the far file a piece that lies on another stands off a little), `lace` and `wings.over` in `rig.py` (loose scraps of lace go with the cloth they lie on).

After `rig.py`: run `normals.py` on both files. Where two sides of a thin lock meet, a point can face nowhere, and the stations' light draws it as a black speck with white round it. A plain test page doesn't show that; look at every new one in the place where she stands (`scripts/space-age/station-test/`).

Traps: when `place.axis`, `twist` or `head` change, eyes and mouth move a few millimetres: compare `work/eyes.png` with the marks in the JSON again before going on. The finger bends turn about "along x palm", with the palm pointing towards the body on both sides; drawing five views of a six million triangle model at once runs out of memory, so one at a time. `rig.py` must run after `bake.py` has said it is done and with the same `under.npz`: mixed, the raised hand tears. A hand that looks like a claw may only be half inside the coat: `clear.py` measures it. `gown.npz` must not be written again while `bake.py` runs: work on a copy. An arm that hangs close to the side takes a print of what is on the side, so it is drawn from its sleeve alone (`sleeves`). Relief that comes out silver instead of dark was made with its faces turned inwards.

## How a bust is made whole
Python needs `bpy numpy scipy opencv-python-headless xatlas embreex fast_simplification scikit-image`. All of it is in `scripts/space-age/characters/`, with one JSON for each person (`ysrene.json`) that holds what has to be read off her pictures by eye: where lips and eyelids run, the joints, how she stands and walks, and her colours.

| Step | What it does |
|---|---|
| `neck.py head.glb bare.json who.json whole.glb` | Only for a model that is a head alone, hollow underneath: a neck and shoulders grow out of its own jaw, shaped from our body, in its own skin colour. `bust.py` then takes `whole.glb` |
| `bust.py big.glb ysrene.json work` | Stands her up in metres, takes the twist out of her shoulders (in the neck alone, along a line under the jaw: `place.neck` and `place.chin`; any higher and the jaw is turned against the face), makes the light model, and draws the face from in front to read the marks off |
| `node body-out.mjs bare.json` and `boots.json`, with `"rest": true`, about 184 cm tall, bare and in `longboots` | Our own body, straight, with how much each bone pulls |
| `hand.py` (called by `under.py`) | A relaxed hand from the body's own: slimmer, closed over three joints, knuckles, tendons, creases, nails. Alone: `hand.py bare.json out.npz` |
| `under.py work/low.npz bare.json boots.json work/under.npz` | Legs, boots, forearms, hands, belt and coat, each light and fine |
| `lace.py head.glb who.json lace.npz`, then `gown.py lace.npz bare.json boots.json face.npz gown.npz` | Instead of `under.py`, for somebody of whom there is only a head: a whole long dress on our body (scales, shoulder plates, girdle, collar, cuffs, skirt, hands, boots), worked with the ornaments of her own crown. `bare.json` needs our swimsuit too (`under`), as our body has gaps under clothes. Run `face.py` first |
| `shipwright.py face.npz bare.json boots.json who.json under.npz` | Instead of `under.py`, for a bust that was sawn off flat: its plates go on down to the waist with the same seams (`seams`), guards hide the sawn shoulders, and sleeves, coat, belt, trousers and boots follow. Run `face.py` first |
| `robe.py face.npz bare.json boots.json who.json under.npz` | Instead of `under.py`, for a bust in a silk top: a long open robe worked with threads and pearls that branch like coral, a girdle of pearls that hides the sawn edge, close sleeves; `slim` in the JSON makes our body slimmer than it is. Run `face.py` first |
| `healer.py face.npz bare.json boots.json who.json under.npz` | Instead of `under.py`, for a bust with bare shoulders and straps: a long dress hung from the straps, caps over the sawn shoulders, apron, belt with pouches and vials, linen round the forearms. Run `face.py` first |
| `through.py who.glb` | Measures whether hands, sleeves or legs go through a skirt or a coat, in every move |
| `stance.py` (called by `gown.py`, `shipwright.py` and `robe.py`) | Our body, standing with its arms a little out, and the helpers both outfits are made with |
| `skirt.py` (called by `gown.py`, `shipwright.py` and `rig.py`) | Twelve chains of two bones round a long skirt, that go out where a leg or a boot pushes them, so that nothing comes through the cloth |
| `face.py work/low.npz work/front.npz ysrene.json work/face.npz` | Cuts eyes and lips open, puts in what belongs behind them, and writes down how the face moves |
| `bake.py work/big.blend work/high.npz work/face.npz work/under.npz work/drawn` | Draws colours, roughness and relief of the fine models on to the light one (about three minutes) |
| `rig.py work/drawn work/face.npz work/under.npz bare.json ysrene.json ysrene.glb` | Bones, moves and the finished file; with `plain` at the end the one the far file is made from |
| `python ../races/lighter.py plain.glb out ysrene 20000 20000 1024` | The far file (only `-far.glb` of what it writes is used) |
| `node look.mjs ysrene.glb out 900 900 '[...]'` | Pictures, or the frames of a film, by the engine the game uses. `"face": {"open": 0.9}` holds the face still in one shape, `DAY=1` is plain light, `BARE=1` the colours alone. Look at the mouth shut, half open and wide open from the front and both sides, beside the model, before anybody is shown her |

`moving.py`, `gait.py` and `hang.py` are the same as in `scripts/space-age/alien-looks/film/` on the branch of the alien looks.
