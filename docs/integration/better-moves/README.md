# Better ordinary movement in the Editor

**29 December 2026 · branch `looks/better-moves`, from `try/editor` `51b2c9fbb`.** Ordinary, dressed scenes only. Heads, hair and clothes are not touched.

**Where it stands:** walking is made three times. The owner sent the first try back ("constipated") and called the second "weak but getting better" (29 December). The third waits for his yes. The other four are not begun.

## The five that look most stiff or wrong

![The five, as they were](five-faults.jpg)

1. **Walking:** the arms barely swing, and at the wrong moment: out as the feet pass, still at full stride. The shoulders hardly move. At the end of a walk they sink into a crouch.
2. **Standing:** like statues. In 12 seconds his hands move 1 to 2 cm and hers 3, and both arms stay bent about 43 degrees at the elbow, held before the thighs.
3. **Talking and listening:** whoever talks lifts both hands together, low, the same way each time. Whoever listens moves only the head.
4. **Sitting at a table, eating:** both hands lie flat on the knees with the fingers spread, and never come to the table. **There is no eating move in the Editor.**
5. **The hug:** her wrist lies over her own face, his fingers are in her hair with strands through them, and they come close in small steps with bent knees.

## 1. Walking: the third try

[The second try and now, a film](walking.mp4)

- **First try:** only the arms were mended; the legs still shuffled in a squat.
- **Second try:** the step itself made new (`stridesOf`, `rolled` in `play.js`): as many steps as the pace asks for, each foot on the floor for more than half of the time, the hips half way between the feet as one lands, heel first.
- **What was weak in that:** the back leg folded at the knee before it had pushed. And the body's solver (`pair.js`) reckoned the back foot flat while its heel was up, and held the hips up to 8 cm back just then.
- **Now:** the back leg stays straight until the other foot lands, and then the heel drives up and the foot rolls on over the tip of its toes (`tipped` in `rig.js`), so the shoe folds less. The knee comes through higher. Steps are longer and slower, the hips a little ahead, the chest up, and hips, shoulders and arms go further. The body gives a little as each foot takes the weight.
- **After turning on the spot** the back foot turns on its ball with them.
- Held hands, folded arms and hands on hips don't swing, nor arms close beside somebody. Nothing saved changes; saved scenes with a walk in them have the new walk.

| A walk of 3.4 m, him | Real, about | Second try | Now |
|---|---|---|---|
| Thigh, furthest back | 18 degrees | upright | 13 |
| Knee, just before the other foot lands | 6 to 14 | 21 to 31 | 9 to 28 |
| Knee of the leg he stands on, straightest | 5 | 11 | 7 |
| Length of a step | 75 cm at a brisk pace | 59 cm | 72 cm |

(Real: known figures for a brisk walk, rounded, from memory. A stroll like this one has a little less of everything.)

- **Tests:** 253 near tests pass; `walking.test.js` is new and fails on the old walk and both earlier tries. The full suite and the Windows client: not run.
- **Speed:** about the same, 0.2 to 0.3 ms a frame. Without a graphics card; nothing drawn has changed.
- **Looked at:** four couples, long and short skirts, heels, hand in hand, turning, walking to the sofa.
- **Weak:** a short, hurried walk to a seat (1.5 m in little more than a second, with a turn) has a foot and knee that move more suddenly than before (53 mm in a frame at worst, 30 before). A walk in too much of a hurry for strides, a way under 60 cm and going backwards still have the old small steps. So has coming close for a hug, which belongs to number 5.

## Tools

`tools/scene-maker-moves/film.mjs` films a scene as the game draws it. `scenes.mjs` has five more to film: `stand`, `standtalk`, `stroll`, `strollhold`, `cafe`.
