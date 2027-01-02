# The Hurn's trial street: the iron street to the Great Hold

**2 January 2027 · branch `claude/project-thread-s7558d`.** Built on `claude/project-thread-sd66se` at `e0e0edb4f`. Only new files; nothing shared was changed.

## For the owner

You can walk seventy metres of the Hurn's main street on a trial page: the black tram with its horn, molten iron running in its channel, the open forge, the houses' banners, and the Great Hold between giant horns at the end. By night, at dusk and by day. Three places to stand, one line each on what to look at. It isn't in the game. You judge the look and the speed.

The street is empty for now. Finished Hurn bodies are two leaders, one man and one woman; a crowd needs a few plain Hurn models from you first.

## Not asked for

- Standing lamps like three small horns holding a bowl of fire.
- A closed gate with the horned sign across the street behind the start; rows of houses with coloured doors at the foot of the rock; tables under the arches; the smiths' sign on the forge's wall.
- Blades, a horned helm and bowls of glowing glass on the forge's counter.
- Sparks drifting in the air.

## Different from the picture

- The red banner over the tram hangs above the first view; one sees it on looking up.
- The floor shows fish scales under its slabs, because the engine draws that pattern on every street.
- No people, and no ship in the sky (the ships' work makes those).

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
