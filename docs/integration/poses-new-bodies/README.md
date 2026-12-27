# Poses and scenes with the new body sizes: start here

**27 December 2026.** For whoever takes this over. You need nothing but this page and the repository.

People in the scene maker come in many sizes now: tall, short, broad, heavy. The poses were made for one size, so hands, legs and heads ended up in the wrong place. This work went through the poses and scenes with four couples and mended the worst, in three rounds.

## Where it is

- **Branch:** `claude/project-thread-p9ldpx`. Claude E checks it and joins it into `claude/project-thread-fk59se`; Alpha joins that into the test version, `try/editor`.
- **Round 1**, `aac16a43e`: in the test version. [Report](report.md), [picture](round-1.webp).
- **Round 2**, `abcabf772`: in the test version too (seen in `1a9697e56`). [Report](round-2.md), [picture](round-2.webp).
- **Round 3**, `78bf4b501`, and the kiss on the cheek and this page after it: with Claude E when this was written. [Report](round-3.md), [picture](round-3.webp), [kiss on the cheek](kiss-on-the-cheek.webp).

**Until round 3 is in the test version,** there is a fault there that round 1 made and round 3 mends. A broad couple's arms press into each other in the kiss.

To see whether a round has arrived: `git fetch origin try/editor && git merge-base --is-ancestor <commit> FETCH_HEAD && echo yes`.

## What was built

1. **Round 1:** arms round a much taller or broader person, heads that fit together, elbows, the scenes' pictures with both heads in.
2. **Round 2:** Hug with her elbow down, a knee up on the sofa, kneeling in front of it. Saved scenes open from People. A night that stopped at a kiss ends in the living room. The scene's name on a phone.
3. **Round 3:** on the lap they hold each other and look at each other. No shin goes through the sofa. Hug and Kiss end without an arm through an arm. The nose is beside the cheek in a kiss on the cheek, not in it.

## Where things are

All in `src/SceneMaker/js/move/`:

| File | What it holds |
| --- | --- |
| `ready.js` | The ready poses (`READY_DO`), and what a join sets right first (`prepare`: on the lap, arm in arm) |
| `spots.js` | Where a hand lies on somebody, for each place |
| `pair.js` | Works out both bodies together: joins, elbows, legs, fingers |
| `play.js` | The way from one pose to the next |
| `starts.js`, `made.js` | The ready-made scenes: how they are made, and the stored copy |

- **A ready-made scene is in two places.** Change `starts.js` and `made.js` together. The stored copy was made for other bodies, so change only what you meant to change there.
- **Never rename or remove a pose, a join or a key:** scenes that players saved use them.
- **Arms that swap sides cannot be mended by their path.** If an arm is over the other one's in one pose and under it in the next, it has to go through. Choose poses where each arm keeps its side.

## How to look at a pose

Run from the repository's folder. Write what you want to see in a file, `/tmp/look.json`:

```json
[
  { "scene": "link:lap:her@sofa", "pair": "usual", "t": 3, "yaw": 15, "pitch": 10, "far": 2.4, "on": [0, 0.3, 0], "say": "on the lap" },
  { "scene": "hug", "pair": "broad", "t": 7.65, "yaw": 240, "pitch": 14, "far": 1.6, "on": [0, 0.3, 0], "say": "hug" }
]
```

```bash
node tools/scene-maker-moves/shot.mjs . /tmp/look.json /tmp/look.png 340 340 4
```

- `scene`: `talk`, `hug`, `kiss`, `dance`, `greet`, `ready:<pose>`, `link:<join>:<him or her>`, and the same with `@sofa`. All of them are in `scenes.mjs`.
- `pair`: `usual`, `tallshort` (a tall man, a short woman), `shorttall`, `broad`. Also `shorts` and `shortstall`: bare legs show what trousers hide. `herhat`, `hishat`, `twohats` wear wide brims.
- `t` is the second in the scene, `yaw` is where the camera stands (0 is in front). `"at": "him.hand0"` looks at a part instead: `head`, `hand0`, `hand1`, `foot`, `knee`.
- Up to 16 pictures a file. Eight take 40 to 80 seconds without a graphics card.
- To compare with an older version, unpack its `src` into a folder, link `public` and `node_modules` into it, and give that folder instead of `.`.

## How to measure

Put `LAB_DIR=<folder>` in front to measure another copy of the game.

| Question | Command |
| --- | --- |
| Which poses look wrong? | `node tools/scene-maker-moves/poses.mjs usual,broad` |
| Does an arm go through an arm? | `node tools/scene-maker-moves/limbs.mjs broad hug,kiss` |
| Does a shin go through the sofa? | `node tools/scene-maker-moves/seats.mjs usual` |
| Is a nose in a face? | `node tools/scene-maker-moves/nose.mjs usual` |
| Does a hand lie on its place? | `node tools/scene-maker-moves/hands.mjs /tmp/h.json around broad sit` |
| Does anything jump, or go into the other one? | `node tools/scene-maker-moves/measure.mjs /tmp/m.json hug,kiss broad .5` |

**Three traps, all of which cost us time:**

- The last number of `measure.mjs` is how often it looks at the drawn bodies. Use `.25` or `.5`. With a large number it looks at one or two moments, and everything seems clean. Round 1 called B-413 gone because of that.
- Its numbers stop at 45 mm and count cloth that touches. Use them to find the moment and to compare before and after, then look at a picture.
- In `hands.mjs` and `measure.mjs` the first word is the file they write.

Tests:

```bash
node --test src/SceneMaker/js/move/*.test.js src/SceneMaker/js/small/*.test.js src/runtime/sceneMoves.test.js src/runtime/smallScenes.test.js
```

More on the tools: [`tools/scene-maker-moves/HANDOVER.md`](../../../tools/scene-maker-moves/HANDOVER.md).

## What is left

Worst first.

1. **Hugging while they sit on the sofa** (Arms round, Round the waist, Round the neck): a shin goes 7 to 31 cm into the seat, in every couple. The sitting poses are clean; it is the pull towards each other that brings the hips back. `seats.mjs` shows it. No board number.
2. **Round 3 and the end of a night at a kiss have not been seen in the built game,** only in tests and the tools' pictures. The second is part of **B-557**.
3. **Letting go after the kiss,** a tall man and a small woman: their arms go through each other for about half a second, at 17 s. No board number.
4. **B-520:** in bed the covers fill nearly half the picture and the buttons lie over their faces. Claude B has changed the bed pictures since; the framing was not looked at again here.
5. **B-413:** as the dance changes pose, at 13.4 s, a short man's and a tall woman's forearms go a little into each other for 0.4 s. The other couples only touch.
6. **Arm in arm** for a tall man or a broad couple, and **laced fingers** for a tall man and a short woman: her elbow sticks out. No board number.
7. **Going into the hug,** the arms cross for a tenth of a second.

**Can be closed on the board, if you agree after looking:** B-330 (a leg through a leg) and B-507 (the nose as a kiss ends).

**Not poses, passed on:** a wide-brimmed hat goes into the other one's forehead in a kiss (hats). A man's shorts are open underneath when he sits, and tear with a knee up; a white square stands up at the tongue of his trainers (clothes).

**For the owner to decide (B-557):** what picture a typed place without a room of its own gets, such as a boathouse. It shows the city flat today. It must not be chosen by matching words.
