# The Hurn's trial street: the iron street to the Great Hold

**2 January 2027 · branch `claude/project-thread-s7558d`.** Built on `claude/project-thread-sd66se` at `e0e0edb4f`. Shared files changed in the third round: `street/street.js` (surfaces of a world's own, `cubes`, one camera layer for the floor's mirror), `scene.js` (`seen`), `page.js` (the test page can show a street's people). Other streets are drawn by the same shaders as before (`surfaces.test.js`).

## For the owner: the new corner at the forge (third round, 2 January)

One place of the street is finished to the level the rest should reach: the forge and what lies before it. Every surface there is photographed iron, rust, rock or cloth; the front has layers; real tools, racks, barrels and carts stand where people use them; thirteen Hurn work, talk and pass. You judge whether the whole street should become like this. Everything beyond the forge is still the old street, only with the new surfaces.

**Not asked for, in this round:**

- The people are put together from figures you already have, so that no new models were needed: the silver elf's body in black, with ram's horns and fire in the skin; the dark elf woman with black hair and wide horns; the pirate captain's coat with the dark elf's head; and the hooded knight with horns. Recoloured, but those who know the originals may know the faces of the two women.
- A sash in the colour of a house (red, bone, blue, gold, green) on each of them, as in the picture.
- They look at you when you come near, stop walking when you stand in their way, and can't be walked through. They say nothing.
- The sign over the street (a horned head over an anvil), the cloth on the counter, the blades in their rack.

## The first version

You can walk seventy metres of the Hurn's main street on a trial page: the black tram with its horn, molten iron running in its channel, the open forge, the houses' banners, and the Great Hold between giant horns at the end. By night, at dusk and by day. Three places to stand, one line each on what to look at. It isn't in the game. You judge the look and the speed.


## Not asked for

- Standing lamps like three small horns holding a bowl of fire.
- A closed gate with the horned sign across the street behind the start; rows of houses with coloured doors at the foot of the rock; tables under the arches; the smiths' sign on the forge's wall.
- Blades, a horned helm and bowls of glowing glass on the forge's counter.
- Sparks drifting in the air.

## Different from the picture

- The red banner over the tram hangs above the first view; one sees it on looking up.
- No tails on the people, and fewer of them than in the picture; no ship in the sky (the ships' work makes those).

## What changed

- `src/Game/Space/made/worlds/hurn-street.js`: the world and its three hours. `hurn-street-dusk.js`, `hurn-street-day.js`: the same at another hour. Night is the one to start with.
- `public/space-age/made/street/hurn/<night, dusk, day>/street.bin`: the street with its light, about 12.5 MB each; only one is loaded at a time.
- `scripts/space-age/made-worlds/hurn/`: `street.py` (shapes), `bake.py` (light), `walk.mjs` (walking test), `try.js` and `tryBuild.mjs` (trial page).

```bash
cd scripts/space-age/made-worlds/hurn
python bake.py lay <folder> --hour night --samples 24   # about 4 minutes; writes street.bin
python bake.py pack <folder> --hour night               # again from the light that is there, after a change of stops only
node walk.mjs <folder>/street.bin                       # nobody may get out, into the channel or stuck
node tryBuild.mjs <folder> <picture.jpg>                # the trial page, as a folder
```

Needs `pip install bpy numpy scipy pillow`. With few samples the light comes out too dark: judge the look from 24 on.

## Tests

- Walking test, all three hours: every target reached, 7,965 m, 0 times out, 0 in the channel, 0 stuck.
- All tests in `src/Game/Space/made` (410): 408 passed, 1 skipped, 1 failed while the computer was busy baking ("the search still ends", in `doings`, not this work) and passed when run by itself. That run was before the final light; `made.test.js` (89) and `noGradients.test.js` (2) passed on the final files. Lint passes. The full suite was not run: nothing in the game loads this yet.
- Trial page's files in Chromium: opens, the places, hours and graphics switch, desktop and phone size, no errors. Opened at Low and Maximum; the three hours pressed one after the other.
- Steadiness: six pictures 4 cm apart, how much of the picture jumps (over 30 of 255): 2.2 % here, 8.8 % in the Liss' street.
- AI requests: unchanged, nothing here talks to the AI.

Counted at maximum, 1255 × 700, same machine, same program:

| | draw calls | triangles | shader programs |
| --- | --- | --- | --- |
| Start, by the tram | 147 | 1.89 million | 17 |
| The forge | 154 | 1.35 million | 17 |
| Under the horns | 149 | 1.21 million | 17 |
| Liss' street, its start, without people | 329 | 6.49 million | 18 |

No lamps are drawn (the light is in the file), and the materials are the Liss' street's own.

## The third round, for whoever builds on it

- `street/real.js`, `street/hurnSurfaces.js`: photographed surfaces from three sides, 16 of them in `public/space-age/made/real/` (12 MB, credits there), packed by `made-worlds/real.py`.
- `street/walkers.js`: people with steps for any pre-lit street. Pure part `createWalks` (ways, rests, stopping, looking), tested in `walkers.test.js`; `createWalkers` draws them. Each figure's file holds a fine copy (about 50,000 triangles, within 4 m) and a plain one (14,000) on the same bones; the floor mirrors only the plain one. What they do: stand, talk, hammer, lean, walk. Who stands where: `street/hurnFolk.js`.
- `hurn/folk.py` makes the figures, `hurn/things.py` thins out real things (Poly Haven, CC0, `things-credits.txt`) into `things.npz`, `hurn/works.py` sets the corner up. To carry it over the whole street: call the same parts (`scales`, `shoe`, `cage`, `sign`, `pipes`, `thing`, `chain`, `cloth`) from `arcade`, `front` and `tram`.
- On a page under claude.ai, switch `createImageBitmap` off while the figures load (`try.js`): such a page may show a picture out of a file but not fetch it.
- At Maximum from the start of the corner: 3.2 to 3.5 million triangles in about 450 to 490 pieces, a good half more than the empty street had. **Not measured on a real graphics card.**

## Players see

Nothing yet: no screen of the game opens it. No notice, no pull request, as agreed for the new worlds.

## After the owner's first look (2 January)

- The three hours looked alike. Now: a near-black sky with stars at night, a red sky with the sun low behind the Great Hold at dusk, and by day the sun out with lamps and windows off (`LIT` in `street.py`, set by `bake.py`).
- Cleaned up: horn gates stood in house walls and now have gaps of their own; no light through the channel's seams; houses have doors, side walls have ribs and rivets, tram doors have windows; the forge's fire is turned towards the start; eleven chimneys smoke.

## Open

- **Seen and left:** rooms under the arches are dark by day; thin bronze edges look a little dotted close up.

- **Not measured:** pictures a second on a real graphics card (none here; the goal is never under 90 on the owner's PC), the Windows shader compiler, a real phone.
- **Wishes for the engine** ("Get the Liss city playable" holds it):
  - a floor pattern each street can choose: large plates, or none;
  - the bridge (`bow`) as a choice: `bake.py` writes one into every street, here it is hidden in a wall;
  - `bake.py` under Blender 5.2.6 gives no light at all, because things no ray may see are left out of the scene. This street's `bake.py` works round it in `say()`.
- **For joining.** A row in `made/join/cities.js`, as a proposal, not run:

```js
hurn: Object.freeze({ people: "hurn", name: "The iron street", key: "hurn-street", from: Object.freeze({ x: 0, z: 0, turn: -0.175, up: 0.11 }), load: () => import("../worlds/hurn-street.js") }),
```

  The join's `load` also expects a crowd and clothes (see the Liss' row). Until those exist, keep the street out of the game and look at it on the trial page.
