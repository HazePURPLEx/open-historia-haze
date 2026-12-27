# Hands: clean fingertips, longer fingers, a loose hand at rest (27 December 2026)

Built on `try/editor` `be65550c5`. "Before" is that version.

![Before and now](hands-2.webp)

## What was wrong

- What was sent in are the finer hands, not the old ones. The lighter setting isn't the cause: Firefox 162 (the real one, on Linux) says it has 4 processors, also with its strictest privacy setting, and never tells how much memory there is, so `weak()` says no there.
- **Dark, jagged fingertips:** the body has each nail in a pit with a rim standing up round it. The rim threw the dark marks, and the nail ran out in a beak past the finger.
- **Clawed, spread fingers:** they fanned out over 35 degrees and were bent sideways at each joint; the last joint bent as in a fist; and beside a skirt or a leg only the last two fingers straightened, so the first was more bent than they were.
- **"Spread" and "Flat" did the opposite:** the turn that spreads the fingers had its sign the wrong way round. Nobody saw it because the fingers fanned out by themselves.

## What changed

- **Fingertips** (`roundEnds`, hands.js): every point at the end of a finger is put on one smooth round end, then the nail is lifted a little off it. Her nails are longer, as they were very short.
- **Longer fingers** (`longer`, hands.js): fingers 7% longer, straight, 19 degrees of fan. The palm is shorter by as much, so the hand is as long as it was from wrist to fingertip. Her palm is 6% narrower and her fingers 7% slimmer, his 3% each. The middle finger, from the fold between the fingers to its tip, is 47% of her hand (45 before) and 43% of his (41 before).
- It is put into what a body always has, as her shorter neck is, so the bones, gloves, watches and whatever is held go along. No file with a body was changed, and `figure.js` and `heads.js` weren't touched.
- **At rest** (`HANDS`, rig.js; `touch`, pair.js): fingers together, a little more bent towards the little finger, the thumb beside them. Fingers that have to give way beside a skirt or a leg open together.
- `tools/scene-maker-moves/bodies.mjs`: the measuring of hands had measured nothing since the finer hands came. It does again, on the hands as drawn.

## Checked

- Close pictures beside the old hands: hers and his at rest, from the back and both sides, every finger close, every shape a hand can be given; holding hands, two hugs, a kiss, a dance, on the sofa, a hand on the chin; dark skin, a heavy and a thin body, gloves, a watch.
- Every place where a hand can lie or hold, 252 cases of four couples: how deep a hand is in the other, on average 2.8 mm before and 1.9 now for the usual couple, 6.7 and 4.7 for three uneven ones. Fourteen cases got worse, most for a tall man with a short woman (his hand on her back, his own chin). Looked at three of those: they look as good as before or better.
- 559 near tests pass. Four new ones in `hands.test.js`. The head-shape tests, the full suite and a real graphics card: not run.
- Costs 0.15 s more, once for all women and once for all men.

## Weak

- **The whole hand is small:** 15 cm from wrist to fingertip on her, where a real woman's is about 17; his 18, where a man's is about 19. That was to stay as it is.
- Laced fingers still go into each other by about 1 cm for a tall man and a short woman (as before, a little more now), and weren't looked at.
- The tip of a finger that lies just on the edge of a dress can have a thin dark line beside it.
- Saved scenes that use "Spread" or "Flat" look as those words say now, so a hand there can look different.
- Seen beside it, not touched: a patch of skin through his jeans at the right hip, under a T-shirt.
- On the lighter setting, the hands have the new shape but not the clean fingertips.

## Notice line

Hands look like hands: clean fingertips and nails, longer fingers, and they hang loosely at rest.
