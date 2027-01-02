# The Ouranth's trial street: the avenue of the captured star

**2 January 2027 · branch `claude/project-thread-nvq2ja`.** Built on `claude/project-thread-sd66se` at `e0e0edb4f`. One small hook in the shared engine (commit `a34bf9a9c`, below); everything else is this street's own files.

## For the owner

You can walk along an avenue of the Ouranth on a trial page: pearl terraces, the star held in gold rings, the open train with seats and loops, and the hall where they keep memories in glass balls. Three places to stand, one line each on what to look at. It isn't in the game. You judge the look and the speed.

The hour never changes there: the star hangs still under a black sky, so there is no day, dusk or night version.

## Second version, after the owner walked it (2 January, 16:06)

The owner found it blurry and bland, and saw things cutting through each other.

- **The blur:** the surfaces carried only soft noise, so nothing on them was sharp, and the trial page drew at no more than 1.5 points a pixel. Pearl, windows, star, glass balls and floor now have edges worked out for each point of the screen, and Maximum draws up to 2.
- **Bland:** new terraces with trumpet stems and wavy floors, slender towers, a dark mirror floor in large plates, deeper shadows, seats and loops in the train, closed buds and one open flower as in the pictures, a fuller galaxy that leans towards who comes in.
- **Clipping:** `clash.py` lists everything that cuts through something else. Towers, shell trees, pillars, seats, ribs, glass balls and kerbs were moved or mended, and two gaps beside the hall were closed. 49 pairs of 270 things are left (279 with people in the street's own file): feet on floors, walls that meet and parts that touch on purpose. It leaves out the thin gold lines.

## Its people, after the owner asked where they went (2 January, 17:09)

The second version had swapped the detailed figures for plain buds. They are back, and the flower people of the design are made properly beside them. The owner chose both together (17:35). The trial page still has the buttons Detailed, Flower and Both.

- **Detailed:** the game's own finished body, in two moments of its moves, five of them.
- **Flower:** five folded ones, whose petals lie on the body like scales so that none cuts through another, and one open flower in the hall, about twice as wide. Seams of gold, pearl that shimmers in patches, slim arms and hands, an opal in the open one's breast.
- **They move:** each drifts along a line of its own for 34 seconds, then all stop together for 9. Whoever one comes within 7.5 m of stops and turns to him, and gives way at 1.5 m. Petals trail. The three in the hall stay where they are and turn.

## What changed

- `src/Game/Space/made/street/drifters.js`: figures that float, drawn apart from the street; `ouranthFolk.js`: who floats where; `ouranthPetals.js`: what petals are made of. Nothing else in the engine changed for them.
- `public/space-age/made/street/ouranth/folk/`: the four figures, 2.3 MB.

- `src/Game/Space/made/worlds/ouranth-street.js`: the world (sky, star's glow, where one starts).
- `src/Game/Space/made/street/ouranthSurfaces.js`: its surfaces, as pieces of shader.
- **Shared engine, commit `a34bf9a9c`:** a world may bring `surfaces: { head, pearl, panes, floor }` (`made/street/street.js`, one line in `made/scene.js`). `made/street/surfaces.test.js` holds that a world without them gets exactly the shader text of before. Agreed with "Get the Liss city playable".
- `public/space-age/made/street/ouranth/street.bin`: the street with its light and without its people, 7.5 MB.
- `scripts/space-age/made-worlds/ouranth/`: `street.py` (shapes), `flowers.py` (folded and open ones), `body.py` (the game's finished body), `folk.py` (lays light on each figure), `bake.py` (light), `clash.py` (what cuts through what), `walk.mjs` (walking test), `try.js` and `tryBuild.mjs` (trial page).

```bash
cd scripts/space-age/made-worlds/ouranth
python3 bake.py lay <folder> --samples 36    # about 5 minutes; writes street.bin
python3 folk.py <folder> [--only bud,flower,stand,talk]   # the people, seconds each
python3 bake.py pack <folder>                # again from the light that is there, when no shape changed
python3 clash.py [--within hall|train]
node walk.mjs <folder>/street.bin            # nobody may get out or get stuck
node tryBuild.mjs <folder> <picture.jpg>     # the trial page, as a folder
```

Needs `pip install bpy numpy scipy pillow`.

## Tests

- Walking test: 14,227 m, 0 times out, 0 times stuck.
- `made.test.js`, `surfaces.test.js`, `noGradients.test.js`: with `drifters.test.js` and the other tests beside it, 91 of 91 pass. The full suite was not run: nothing in the game loads this yet.
- Trial page in Chromium: opens, the hall and the view back work on Low at phone size and on Medium at a small desktop size, no errors. Eight views looked at on Maximum, 1920 × 1080.
- `drifters.test.js`: they stop together and go on together, nobody leaves his line, no two touch in ten minutes, and they turn and give way. Measured besides: no one comes nearer than 1.3 m to a thing one can't walk through.
- AI requests: unchanged, nothing here talks to the AI.

Counted at maximum:

| | draw calls | triangles |
| --- | --- | --- |
| With both kinds of people: up the avenue (1400 × 788) | 189 | 3.5 million |
| With both kinds: the hall (1200 × 1000) | 110 | 1.4 million |
| Second version before: up the avenue (1920 × 1080) | 194 | 3.5 million |
| The hall | 187 | 2.3 million |
| Looking back | 182 | 2.7 million |
| Liss' street at dusk, its start (1504 × 834) | 333 | 6.4 million |
| Liss' street at dusk, 28 m along | 211 | 3.3 million |

Its surfaces do more work for each point of the screen than the Liss' do. What that costs on a real card is not measured.

## Players see

Nothing yet: no screen of the game opens it. No notice, no pull request, as agreed for the new worlds.

## Not asked for

- A violet arm of the galaxy in the sky, a pyramid far off under the star, small shell trees on the roofs.
- A front with towers that closes the avenue behind the start.
- How long the people go and stand, how near they let one come, and the lines they keep.
- The colours of the glass balls, and small planets over the table.

## Different from the pictures

- The flower people are plainer than drawn: paler, with less depth between the petals, and the open one's petals are narrower. In the open flower some petals still cross near their stems.
- No walkways in the air between the towers. The ship in the sky is left to the ships' work.

## Open

- **Not measured:** pictures a second on a real graphics card (none here), flicker while moving, the Windows shader compiler, a real phone.
- **For joining.** A row in `made/join/cities.js` opens a city under a people's station. This one has no crowd or doings yet, so the row below is a proposal and was not run:

```js
ouranth: Object.freeze({ people: "ouranth", name: "The avenue of the captured star", key: "ouranth-street", from: Object.freeze({ x: -9, z: 2, turn: -0.03, up: 0.12 }), load: () => import("../worlds/ouranth-street.js") }),
```

  The join's `load` also expects a crowd and clothes (see the Liss' row). Until those exist, keep the street out of the game and look at it on the trial page.
