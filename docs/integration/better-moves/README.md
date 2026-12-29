# Better ordinary movement in the Editor

**29 December 2026 · branch `looks/better-moves`, from `try/editor` `51b2c9fbb`.** Ordinary, dressed scenes only. Heads, hair and clothes are not touched.

**Where it stands:** walking is mended and waits for the owner's yes. The other four are not begun.

## The five that look most stiff or wrong

![The five, as they were](five-faults.jpg)

1. **Walking:** the arms barely swing, and at the wrong moment: out as the feet pass, still at full stride. The shoulders hardly move. At the end of a walk they sink into a crouch.
2. **Standing:** like statues. In 12 seconds his hands move 1 to 2 cm and hers 3, and both arms stay bent about 43 degrees at the elbow, held before the thighs.
3. **Talking and listening:** whoever talks lifts both hands together, low, the same way each time. Whoever listens moves only the head.
4. **Sitting at a table, eating:** both hands lie flat on the knees with the fingers spread, and never come to the table. **There is no eating move in the Editor.**
5. **The hug:** her wrist lies over her own face, his fingers are in her hair with strands through them, and they come close in small steps with bent knees.

## 1. Walking: mended

[Before and now, a film](walking-before-and-now.mp4)

- **Why:** the arms went by which foot was in the air. In a walk that is nought when the feet are furthest apart, so the arms were out as the feet passed each other. And the body came to the end later than the feet.
- **Now:** each arm goes with the other side's foot; hips and shoulders turn a little against each other, the head stays; the arms are straighter and the fingers loose. The body sets off a little before the feet and has come to where it is going before the last foot is down.
- **What doesn't swing:** folded arms, hands on hips, a hand that is held, and arms close beside somebody (nearer than about 70 cm).
- All of it in `src/SceneMaker/js/move/play.js`. Nothing saved changes; saved scenes with a walk in them have the new walk.

| Four couples, a walk of 3.4 m | Before | Now |
|---|---|---|
| A hand swings, front to back | 18 to 22 cm, at the wrong moment | 35 to 46 cm, with the other side's foot |
| The hips go down, at most: him | 11 to 14 cm | 5 to 6 cm |
| The hips go down, at most: her | 5 to 6 cm | 6 to 7 cm |
| Worst hand jump in a frame, walking and turning | 23 mm | 15 mm |

- **Speed:** the same, 0.2 ms a frame to work out a walk before and now. Measured without a graphics card; nothing drawn has changed.
- **Clipping:** no more than before, four couples. Shoes and floor as before.
- **Tests:** 253 near tests pass, one of them new (`walking.test.js`; it fails on the old walk). The full suite and the Windows client: not run.
- **Weak:** getting up from a seat keeps its old timing, as two who sit side by side would pass through each other's arms. In a walk to the sofa a knee changes a little more suddenly than before (33 mm in a frame at worst, 30 before).

## Tools

`tools/scene-maker-moves/film.mjs` films a scene as the game draws it. `scenes.mjs` has five more to film: `stand`, `standtalk`, `stroll`, `strollhold`, `cafe`.
