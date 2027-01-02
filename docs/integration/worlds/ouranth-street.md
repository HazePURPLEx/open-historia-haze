# The Ouranth's trial street: the avenue of the captured star

**2 January 2027 · branch `claude/project-thread-nvq2ja`.** Built on `claude/project-thread-sd66se` at `e0e0edb4f`. Only new files; nothing shared was changed.

## For the owner

You can walk along an avenue of the Ouranth on a trial page: pearl terraces, the star held in gold rings, the open train, and the hall where they keep memories in glass balls. Three places to stand, one line each on what to look at. It isn't in the game. You judge the look and the speed.

The hour never changes there: the star hangs still under a black sky, so there is no day, dusk or night version.

## What changed

- `src/Game/Space/made/worlds/ouranth-street.js`: the world (sky, star's glow, where one starts).
- `public/space-age/made/street/ouranth/street.bin`: the street with its light, 8.4 MB.
- `scripts/space-age/made-worlds/ouranth/`: `street.py` (shapes), `body.py` (the people), `bake.py` (light), `walk.mjs` (walking test), `try.js` and `tryBuild.mjs` (trial page).

```bash
cd scripts/space-age/made-worlds/ouranth
python3 bake.py lay <folder> --samples 14    # about 2 minutes; writes street.bin
python3 bake.py pack <folder>                # again from the light that is there, after a change of stops only
node walk.mjs <folder>/street.bin            # nobody may get out or get stuck
node tryBuild.mjs <folder> <picture.jpg>     # the trial page, as a folder
```

Needs `pip install bpy numpy scipy pillow`.

## Tests

- Walking test: every target reached, 14,108 m, 0 times out, 0 times stuck.
- `made.test.js` and `noGradients.test.js`: 83 of 83 pass. The full suite was not run: nothing in the game loads this yet.
- Trial page in Chromium: opens, the three places work on Low at desktop and phone size, Medium draws the hall, Maximum draws the star. No errors.
- AI requests: unchanged, nothing here talks to the AI.

Counted at maximum, 1504 × 834, in the same program:

| | draw calls | triangles |
| --- | --- | --- |
| Up the avenue | 194 | 2.9 million |
| The hall | 169 | 1.9 million |
| Looking back | 161 | 2.1 million |
| Liss' street at dusk, its start | 333 | 6.4 million |
| Liss' street at dusk, 28 m along | 211 | 3.3 million |

No lamps are drawn (the light is in the file), and the materials are the Liss' street's own.

## Players see

Nothing yet: no screen of the game opens it. No notice, no pull request, as agreed for the new worlds.

## Not asked for

- A violet arm of the galaxy in the sky, two walkways between towers, a pyramid far off under the star.
- A front with towers that closes the avenue behind the start.
- Gold lines laid in the floor, gold tracery in the windows.
- The colours of the glass balls, and small planets over the table.

## Different from the pictures

- The floor has fish scales, because the engine draws that pattern on every street. The pictures have large plates.
- The people are the game's own finished Ouranth body, standing still. The pictures show a closed bud and a wide-open flower.
- The train has no seats and no hanging loops. The ship in the sky is left to the ships' work.

## Open

- **Not measured:** pictures a second on a real graphics card (none here), flicker while moving, the Windows shader compiler, a real phone.
- **Wish for the engine** ("Get the Liss city playable" holds it): a floor pattern each street can choose, with "large plates" or "none" beside the fish scales.
- **For joining.** A row in `made/join/cities.js` opens a city under a people's station. This one has no crowd or doings yet, so the row below is a proposal and was not run:

```js
ouranth: Object.freeze({ people: "ouranth", name: "The avenue of the captured star", key: "ouranth-street", from: Object.freeze({ x: -9, z: 2, turn: -0.03, up: 0.12 }), load: () => import("../worlds/ouranth-street.js") }),
```

  The join's `load` also expects a crowd and clothes (see the Liss' row). Until those exist, keep the street out of the game and look at it on the trial page.
