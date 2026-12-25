# How the scene maker's people move: handover (25 December 2026)

**After that, round 3 (Claude J, 25 December, `scenes/moves`): 1, 2 and 4 of this list are put right, 3 was already. What is left is in [the report](../../docs/integration/how-they-move/README.md). Quickest way to measure: `jumps.sh`.**

## Where it stands, 25 December 16:20: read this first

Handed back to the team by Claude B, who no longer works on `js/move`. Round 1 (`maker/r1-moves`) is in `try/editor`. **Round 2 is `maker/r2-moves`, and round 1 needs it:** round 1 moves some hands out twice over. It joins `try/editor` `b08e5ee68` with no clash. What was done, with numbers and pictures: [the report](../../docs/integration/how-they-move/README.md).

Unfinished, worst first, and where to look:

1. **A knee jerks in very hurried steps** (`greet`, 6.8 s, up to 63 mm). The leg behind is nearly straight when it lifts. `plan()` in `play.js` makes the steps, `leg()` in `rig.js` bends the knee.
2. **A hand that turns right over flicks its fingers once** (`hands`, 5.1 s, tall and short, 72 mm). Probably where `arm()` in `rig.js` limits the twist of a forearm past 135 degrees: not proved.
3. **A hand on a waist or shoulder can hover** a few centimetres (`dance`, 14 s, his left on her waist). `hand()` in `drawn.js`.
4. **From sitting on the floor to kneeling, a foot dips under the floor** for a moment (`low`, 7.1 s).
5. **Sitting in a skirt, dress or coat, knees and hands come through** (Claude D's find; `lap` in `figure.js`, and `press.js`). Not looked at here.
6. **Not measured:** what the new skirt sums in `press.js` cost a graphics card. The clipping numbers of `measure.mjs` can't be trusted for hands: use `draw.mjs` and look.

## How it was before

Branch `maker/r1-moves`, begun from `dc8ad7f33`. **Taken up by Claude B on 25 December, 14:49: what came of it is in [docs/integration/how-they-move](../../docs/integration/how-they-move/README.md).** The half-done change below (`Cover.live`) was taken out again: it took twice as long and clipped no less. What is said here of the measuring still holds.

## What the owner asked, 25 December 13:49

> "have one agent also work on the animations to make sure clipping can be avoided where possible and improve general animation quality"

The job as it was given to me: find what is wrong first and make a table, worst first; put it right in that order (hands on the surface and not inside, arms round and not through, feet planted, different heights meeting properly, skirts, jackets and hair not cut); then the quality of the movement (weight that shifts, easing and overlap, breath, blinks and glances, natural fingers, eyes and head leading a turn, smooth changes from one move to the next).

## Rules that hold

- **Ordinary, clothed movements only**: standing, idling, walking, turning, sitting, talking, looking at one another, holding hands, a hug, a dance, a kiss on the lips or cheek, resting on a sofa or bed. The intimate ones are left alone: not opened, not photographed, not worked on. (They are not in `scenes.mjs`. `js/small/` was not read.) A general fix in shared code may change those too.
- Everybody is plainly a grown-up and dressed in every picture.
- Saved scenes open and play as before: never rename or remove a move, a pose or a key, or change what a saved number means.
- It runs every frame for two people on an ordinary PC: no more than a little slower than before.
- `js/move/`, and `figure.js` and `skeleton.js` of `js/people/`. Not `materials.js`, `names.js`, `family/`, or the hair and face files.
- Not `public/lang`, `notes.js`, `START-HERE.md`, `anybody.js`, `cast.js` or the board: Claude A does those. New words the owner will read go in the report.
- Build what is asked and nothing on top. No AI calls. Nothing pushed by a helper; Claude A joins it. Near tests only. Long lines, few comments, plain British English.
- To finish: a report with the numbers before and after, what still clips said plainly, and a sheet of the worst five before and after.

## How to measure and look

Real people with their drawn clothes, in node, no browser. From anywhere, with `T=tools/scene-maker-moves`:

- `node $T/measure.mjs out.json [scenes] [couples] [seconds between looks]`: all scenes and couples if left out. `$T/runall.sh <game folder> /tmp/moves/after .5` does one couple at a time, so that memory is let go of.
- `node $T/draw.mjs spec.json out.png [w] [h] [columns]`: plain shaded drawings, good enough to see what cuts what. `numbers/look.json` is an example. This is the quick way.
- `node $T/shot.mjs <game folder> spec.json out.png [w] [h] [columns]`: real photographs, same spec (needs playwright, or `PLAYWRIGHT=<its folder>`, and python3 with Pillow). `page.mjs` drives the real page.
- `LAB_DIR=<another copy>` compares an older version: `git archive dc8ad7f33 src/SceneMaker package.json`, unpacked, with `public` and `node_modules` linked in.
- `scenes.mjs` has the 15 scenes, `lab.mjs` the four couples (usual, tall and short, short and tall, broad).
- Tests: `node --test src/SceneMaker/js/move/*.test.js src/SceneMaker/js/people/*.test.js src/runtime/sceneMoves.test.js`.

What to know about the numbers:

- Clipping is measured to the nearest drawn corner and **stops at 45 mm**: "45" means 45 or more. Where cloth is coarse, near hems and in the armpit it can be wrong. Several "45"s may be false: look at a drawing before believing one.
- The percentage is of moments with more than 5 mm.
- "Jump" is how much a place's movement changes from one frame to the next at 60 a second. A quick, smooth movement gives about 2 mm.
- Times were taken on a very crowded machine: only good for comparing two runs side by side.

## The worst, before any change

From `numbers/before-*.json`: usual and tall-and-short whole, short-and-tall only the first eight scenes, **broad not measured**.

| What | Worst | Where |
|---|---|---|
| Elbow jumps | 425 mm in a frame | `ownhands` 3.3 s, all three couples |
| Hand jumps | 126 mm; 110 mm | `hands` 5.0 s; `sofa` 7.0 s |
| Feet slide while down | 295 mm (269 usual) | `low` 6.7 to 7.1 s, sitting on the floor to kneeling |
| Shoe under the floor | 140 mm for a moment; 40 mm | `rest` 5.5 s; `low` 6.5 s |
| Foot under the floor (the ball) | 74 mm | `low` 7.1 s |
| Leg in the other's leg or dress | 45+ mm, all the time | `dance`, `dances`, `kiss`, tall and short (long dress) |
| Hand in the other | 45+ mm, 90 to 100 % | `kiss`, `dance`, `hug` |
| Arm in the other | 45+ mm, 69 to 86 % | `hug`, `rest`, `sofa` |
| Trunk in trunk | 45 mm, 75 to 93 % | `dances`, `dance`, `rest` |
| Hand in own thigh or clothes | 45+ mm, 100 % | `sofa` |
| Head in the other | 45+ mm, 16 to 57 % | `hands` (arm round shoulders), `sofa`, `dance` |
| Hair in the other | 45 mm, about 50 % | `hug`, `greet` |
| Own leg out of own skirt | 44 mm, 43 to 51 % | long dress: `arms`, `greet`, `hug` |
| Both feet off the floor, standing | 46 mm, 48 % | short her: `kiss`, `greet` (the `rest` figure is probably from lying down) |
| Knee and ankle jumps | 58 and 54 mm | `greet` 4.3 s, `sit` 0.7 and 1.2 s |
| Hips jump | 44 mm | `dances` 7.7 s |

Seen in the drawings, not in the numbers:

- In the hug her elbow is up at head height when the hand is behind his neck.
- Arm round the shoulders, standing: they stay too far apart, his arm sticks straight out and the hand hovers.
- Hand in hand side by side: elbows stick out, hands too high.
- "Fingers laced" isn't laced: her hand hangs open behind his closed one.
- "Hands together" (`ownhands`) crosses at the wrists.
- Hand on the knee, on the sofa: turned towards each other their knees meet, and their legs tangle.
- Getting up from the sofa her arm goes through his jacket.
- Standing and walking, the elbows stand out and the hands hang like claws.

## What has been changed

Only `cover.js` and `pair.js`. Hands are laid on a surface measured with the arms at rest, but a raised arm draws the back and sleeve of a top along with it.

- `Cover.living()` remembers which drawn corner each place of the trunk, shoulders and upper arms came from, and its bones. `live()` works the surface out again for the arms and back as they are now, `still()` goes back to rest.
- `Pair.run()` starts from `still()`, so nothing is remembered between pictures; `arms()` and `settle()` call `live()` before hands are laid and fingers closed.

**It has not cured it.** With the first part alone, the usual couple's hug went from arm in other 44 mm / 63 % to 41 mm / 48 %. Hand in other stayed at 45 mm / 90 %, head went from 60 to 68 % of moments, own hand in self from 12 to 18 %, and his right hand is still sunk in her back in the drawing. The later part (cloth drawn between a raised arm and the ribs) hardly moved the few figures I looked at (`t = 3.2`, his right hand) and has had no full measuring. Speed: 6.56 ms a frame before and 6.61 after on the crowded machine, first part only. Keep it only if it earns its place.

What I had found at that hand: drawn corners of her top near his palm lie 40 to 70 mm outside the surface the movement knows, all in the web between the ribs and her raised left arm (rest place about x .14, y 1.2 to 1.3, moved by both `spine01` and `upperarm02`). Cloth there goes with the arm, further than any tube round the trunk can say.

## What I was about to do next

1. That web: either keep hands off it (nearer the spine when the arm on that side is raised), or look the hand's place up on the drawn corners themselves.
2. The jumps: find why the elbow changes sides in one frame. The likely places, not yet looked into, are the tracks in `play.js` (`path`, `trackAt`) and the hand-over between two poses' links.
3. A cost in `elbows()` for an elbow above both its shoulder and its hand.
4. `ready.js` and `holdAt` in `mover.js`, for links made from now on: stand closer for an arm round the shoulders, more room between knees for a hand on the knee, hands lower side by side. Saved poses keep their own numbers.
5. Laced fingers, and hands together, made anew in `clasp()` and `aim()`.
6. Feet in `low` and `rest`; then her long dress against his legs.
7. Only then the quality of movement: arms and fingers at rest first, as they are seen most.
