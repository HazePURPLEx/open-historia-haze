# Better ordinary movement in the Editor

**29 December 2026 · branch `looks/better-moves`, from `try/editor` `51b2c9fbb`.** Ordinary, dressed scenes only. Heads, hair and clothes are not touched.

**Where it stands:** walking is made twice; the owner sent the first try back (29 December: "constipated"). The second waits for his yes. The other four are not begun.

## The five that look most stiff or wrong

![The five, as they were](five-faults.jpg)

1. **Walking:** the arms barely swing, and at the wrong moment: out as the feet pass, still at full stride. The shoulders hardly move. At the end of a walk they sink into a crouch.
2. **Standing:** like statues. In 12 seconds his hands move 1 to 2 cm and hers 3, and both arms stay bent about 43 degrees at the elbow, held before the thighs.
3. **Talking and listening:** whoever talks lifts both hands together, low, the same way each time. Whoever listens moves only the head.
4. **Sitting at a table, eating:** both hands lie flat on the knees with the fingers spread, and never come to the table. **There is no eating move in the Editor.**
5. **The hug:** her wrist lies over her own face, his fingers are in her hair with strands through them, and they come close in small steps with bent knees.

## 1. Walking: the second try

[The first try and now, a film](walking.mp4)

- **What was wrong with the first try:** only the arms were mended. Below the waist they still shuffled in a squat: no leg ever went behind them, the knees never straightened, and the steps were short and quick, with a foot on the floor for 44 % of the time where a real one is there for 60 %.
- **Now the step itself is new** (`stridesOf`, `rolled` in `play.js`). As many steps as the pace asks for, each foot on the floor for 61 % of the time, the hips half way between the feet as one lands. The heel lands first, the leg they stand on straightens, and the back foot rolls up on its toes and pushes off.
- **From the first try:** each arm goes with the other side's foot, hips and shoulders turn a little against each other, the fingers are loose. Held hands, folded arms and hands on hips don't swing, nor arms close beside somebody.
- `leg()` in `rig.js`: a foot that lands on its heel is no longer tipped onto its toes.
- Nothing saved changes; saved scenes with a walk in them have the new walk.

| A walk of 3.4 m, him and her | Real, about | Before | First try | Now |
|---|---|---|---|---|
| Foot on the floor | 60 % | not measured | 44 % | 61 % |
| Knee of the leg they stand on, straightest in a stride | 5 degrees | not measured | 20 | 11 |
| Thigh, furthest back | 10 degrees behind | not measured | 16 in front | upright |

- **Smooth:** in the 60 runs the worst knee jump is 33 mm in a frame, as before; hands 19, from 23.
- **Speed:** the same, 0.2 to 0.3 ms a frame. Without a graphics card; nothing drawn has changed.
- **Tests:** 253 near tests pass. `walking.test.js` is new and fails on the old walk and on the first try. The full suite and the Windows client: not run.
- **Looked at:** four couples, side and front, hand in hand, turning, walking to the sofa.
- **Weak:** a walk in too much of a hurry (more than about 165 steps a minute), a short way (under 60 cm) and going backwards still have the old small steps. So has coming close for a hug, which belongs to number 5. A thigh doesn't go behind upright, where a real one goes 10 degrees.

## Tools

`tools/scene-maker-moves/film.mjs` films a scene as the game draws it. `scenes.mjs` has five more to film: `stand`, `standtalk`, `stroll`, `strollhold`, `cafe`.
