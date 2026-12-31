# The Orrukai, mixed (29 Dec, 09:55 UTC)

Pictures: `orrukai.jpg`, `close-ups.jpg`, `full-size-pieces.jpg`. Shown to the owner 29 Dec, no word yet. Design only, not in the game, no bones yet.
Claude E, 09:19: sergeant, scout, rifle and camp PASS; breaker, captain and woman were changed after that look. 10:14: PASS as a people; the breaker's bare arm was then joined to the suit with a sleeve ring, thinner and bluer (`close-up-right.jpg` and `orrukai.jpg` are new, `close-ups.jpg` shows the older arm).

- **Sergeant**, 2.1 m: The owner's own find (Kai thi), veins a little bluer, scarf added.
- **Breaker**, 2.6 m: suit of the loader robot 021 (number and stars painted over), head of the glacial rhino, throat and collar ring of ours, one bare forearm of the sergeant's.
- **Captain**, 2.28 m: the sergeant's body mirrored and greyer, without the backpack; Naltek's torn cape; two horns of the rhino, one broken.
- **Scout**, 1.8 m: Naltek's coat, head of the blue flyer.
- **Woman**, 1.9 m: armour of the emerald sentinel painted field green, the sergeant's vest, head Violet Elven Gaze with the crest of the sergeant's head, painted by us.

One people by: blue skin with glowing veins, gold eyes, worn field green, a green scarf (Naltek's cowl), the diamond of the sergeant's belt as badge.
Rifle: look `field` of the weapons thread (`1914b1b25`), as `scripts/rifle.bin`. Camp: tents of ours, things from `shared-props/`.

Colours (row in `graphics-check/COLOURS.md`): cloth and suit #4C5A3C, plates #5A5F61, skin #3E6C96, veins and stones #55C7FF, eyes gold.

Run: copy `scripts/*` to `/tmp/mix/` and `src/` to `/tmp/mix/src/`, then with bpy 5.2.6 `python -I people.py breaker` (writes `b_breaker.blend`; a second word also draws two previews), then `python -I scene.py /tmp/mix/f 1920 1080 32 group` (views: group, close, face, right).

Small things left: they stand rather still until they have bones.
