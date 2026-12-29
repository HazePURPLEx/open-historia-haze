# Better ordinary movement in the Editor

**29 December 2026 · branch `looks/better-moves`, from `try/editor` `51b2c9fbb`.** Ordinary, dressed scenes only. Heads, hair and clothes are not touched.

## For the owner

People in the Editor now walk, stand, talk, sit at a table and hug like people. He said yes to the walk ("well done thats fine", 29 December). The other four were made the same way and wait for him to look. Two things are his to say: whether he wants an eating move (lifting a cup or a fork; there is none, and none was made), and whether this may be joined.

## The five that look most stiff or wrong

![The five, as they were](five-faults.jpg)

1. **Walking:** the arms barely swing, and at the wrong moment: out as the feet pass, still at full stride. The shoulders hardly move. At the end of a walk they sink into a crouch.
2. **Standing:** like statues. In 12 seconds his hands move 1 to 2 cm and hers 3, and both arms stay bent about 43 degrees at the elbow, held before the thighs.
3. **Talking and listening:** whoever talks lifts both hands together, low, the same way each time. Whoever listens moves only the head.
4. **Sitting at a table, eating:** both hands lie flat on the knees with the fingers spread, and never come to the table. **There is no eating move in the Editor.**
5. **The hug:** her wrist lies over her own face, his fingers are in her hair with strands through them, and they come close in small steps with bent knees.

## 1. Walking

[Before and now, a film](walking.mp4)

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

- **Tests:** `walking.test.js` is new and fails on the old walk and both earlier tries.
- **Speed:** about the same, 0.2 to 0.3 ms a frame. Without a graphics card; nothing drawn has changed.
- **Looked at:** four couples, long and short skirts, heels, hand in hand, turning, walking to the sofa.

## 2. Standing

[Before and now, a film](standing.mp4)

They shift their weight from one leg to the other every few seconds, and the free knee gives. They look away for a moment and come back. The arms hang nearly straight, and move a little with the body. In 12 seconds the hips go about 10 cm, where it was 1.5.

New people stand with straighter arms (the elbow about 24 degrees, it was 45). **A pose somebody saved keeps the arms it was saved with.**

## 3. Talking and listening

[Before and now, a film](talking.mp4)

Each time somebody talks, the hands go with it in a way of their own: one, the other, both, or only a little, up to different heights, with a stroke or two on the words. Whoever listens leans in or back, puts the head to one side, and nods in twos and threes.

## 4. Sitting at a table

[Before and now, a film](table.mp4)

Press Sit for somebody at a café table or a desk, and they lean in with both hands on it. When they talk, the hand lifts from the table and goes back to it. Hands and elbows no longer go down through those tables. Only Sit does this: the other ways of sitting, and poses saved before, are as they were.

## 5. The hug

[Before and now, a film](hug.mp4)

The ready-made hug is posed anew. He waits and she walks into his arms. He bends to her, her head is on the side away from her raised arm, and both have their arms round each other's back, below the hair. Afterwards he holds her by the waist, where his hand was a fist in her hair. A much shorter woman lays her head on his chest and holds him round the waist. Going backwards, people take short steps now instead of one huge one.

Hugs saved before keep their old hold.

## What changed, for agents

- `move/play.js`: strides, standing (`stands`, `hangsAt`), talking (`SAYS`, `talkAt`), short steps backwards.
- `move/rig.js`, `pair.js`: a raised heel in a stride; `beneath`, what is under a hand or an elbow, tables too.
- `move/ready.js`: `atTable`, straighter arms in Stand. `move/pose.js`: the same for a blank pose.
- `move/mover.js`: `ctx.then` may be a list. `stage/places.js`, `stage/stage.js`: `board`, a table top for hands.
- `move/starts.js`, `move/made.js`: the hug, and the copy of it that is kept. Only the hug in `made.js` was made again.
- Joined with `try/editor` `dd2195f8f`. One clash, in `rig.js`: another chat had also mended the ankle over a landing heel, more exactly. Theirs stays, with my toe-off beside it.

## Tests

- Near tests: 258 pass, 0 fail. New: `walking.test.js`, and one for hands at a table in `ready.test.js`.
- Full suite, on top of `try/editor` `dd2195f8f`: 17,962 tests, 26 fail. 23 are the known ones (22 language packs, institution translations). The other three fail on `try/editor` without this work too: two in `rules.test.js` (the list of what the AI is told) and one in `skipNights.test.js`.
- AI requests: nothing that is sent to an AI was touched.
- Speed: about the same, about half a millisecond a frame before and now.
- Looked at: four couples, tall and short, broad, long and short skirts, heels.
- **Not checked:** the Windows game, and a real graphics card.

## Players see

The update notice `2027-01-people-move`, and the films above.

## Weak, or not done

- **Dancing** was not one of the five and has no work of its own. In the dance hold the joined hands still look rather like a fist.
- A short, hurried walk to a seat has a foot and a knee that move more suddenly than before (a knee 53 mm in a frame at worst, 30 before), and the standing foot swivels under them as they turn (up to 9 cm, 1 before).
- Ways under 60 cm and backwards don't have the new stride, only steps.
- At a table a hand can lie against the vase or a saucer: things on the table are not felt.

## Tools

`tools/scene-maker-moves/film.mjs` films a scene as the game draws it. `scenes.mjs` has five more to film: `stand`, `standtalk`, `stroll`, `strollhold`, `cafe`.
