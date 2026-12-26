# A T-shirt that falls (job 130, number 3 of the list, 26 December 2026)

Begun by Claude D as an example (branch `looks/trial-tee`). The owner said yes to it, and it was finished on branch `claude/project-thread-jo0whl`, to be joined into `try/editor`. **Only her T-shirt is changed;** the other loose clothes are not begun.

![Before and after, standing and sitting](loose-tee.webp)

## What he sees

- The shirt falls from the chest and the shoulder blades instead of going in under the chest and at the waist, with real folds at the back, the side and the sleeves.
- When she sits, the front comes down her belly and lies across her lap in one whole line, over whatever she wears below. (In the example its hem was ragged; before that the jeans went through it.)
- With her arms folded, the jagged end of the upper arm no longer shows below the sleeve. This was there before the example too.

## How

- **The fall:** the shirt is let fall as cloth over her body when it is made (`fall` in `wardrobe.py`), with a tenth more cloth than the shape has. The game does no cloth of its own.
- **The lap** (`Tie.rests` in `figure.js`): once, when she sits or changes what she wears below, it works out where the front should lie on the seated lap and how far each point must move for that. The hem's turned-in strip follows the hem (`Tie.under`). Each point then moves there as she sits down. Used for a loose top with no skirt, belt or jacket pressing it; under those it is held in as before.
- **What is under the hem:** the trousers' front is no longer left out where the seated hem doesn't cover it (`across` in `people.js`).
- **The light:** cloth that is turned over in the lap is lit as the outside, so no thin dark lines (`falls` in `clothMaterial`; only garments marked with it).
- **The sleeve:** the arm is kept further up inside a wide sleeve (`arms=.075` for the tee in `wardrobe.py`; the usual .024 for all others).
- **Costs:** 111 KB and 34 for 115 and 29. About 30 ms once, when she sits. The AI gets nothing more than before.

## Looked at

Old and new side by side: standing, from the front, the side and the back; on the sofa from five sides; legs crossed, stepping, one knee up, kneeling, crouching, on the floor, lying; arms up, hands on hips, arms folded standing and on the end of the bed; under the leather jacket, the blazer and the long coat; with trousers, shorts, a skirt, a belt, and nothing below; on a heavier and a slim build.

With the finer hands in it, 174 scene tests pass, `lap.test.js` among them, which holds the seated hem in one line, level, forward and on the jeans, for three builds. The notice tests pass and the game builds.

## Weak

- With her arms folded, a few fingertips show through the sleeve, a little more than with the old narrow one.
- The front has fewer folds than the back, and the folds go with her body; they don't fall anew when she moves.
- Not touched, and older: the ragged hem of some skirts when she sits (B-206), and the edges of the shorts.
- Not looked at: a real graphics card, and the thinned version for small devices.

## The other loose clothes (about 25), when he wants them

The game's side is done and works for any top. For each garment, in `tools/scene-maker-clothes/wardrobe.py`:

1. let it fall as the tee does (`drape=fall`; `fall` now stands inside `tee`, so move it out first, to be shared), and give it `meta=dict(falls=1)`;
2. wide sleeves: `arms=.075`; finer points where the lap comes: the tee's `dense`;
3. make it again (about 40 seconds each), then look at it standing, on the sofa, arms folded, and under a jacket.

Dresses and skirts lie on the lap in an older way (`Tie.onLap`), so they need the fall but not `falls`; B-206 is best looked at with them. What is cut to be tight stays tight. The men's tops go by the same steps, but the lap has only been looked at on her.
