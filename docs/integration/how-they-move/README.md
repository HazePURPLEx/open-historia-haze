# How the scene maker's people move

**25 December 2026 · Claude B · `maker/r1-moves`.** His words: "make sure clipping can be avoided where possible and improve general animation quality".

## For the owner

- **Hands lie on the other's back and clothes,** where they used to sink in.
- **Nothing leaps any more in an ordinary move:** an elbow could jump 42 cm in one frame.
- **An arm round the shoulders, arm in arm, and hands folded** look like what they are.
- **Arms hang straighter** when somebody just stands. In a turn the eyes and head go first.

![Before, above; after, below](before-and-after.jpg)

![In the game](in-the-game.jpg)

## Numbers

Fifteen ordinary scenes, four couples: 60 runs, before and after. "Jump" is how much a movement changes in one frame at 60 a second.

| | Worst before | Worst after | Runs over 30 mm, before | after |
|---|---|---|---|---|
| Hand | 144 mm | 33 mm | 26 | 1 |
| Elbow | 425 mm | 35 mm | 27 | 2 |
| Fingertip | 144 mm | 74 mm | 31 | 9 |
| Knee | 58 mm | 61 mm | 12 | 8 |
| Foot | 56 mm | 54 mm | 7 | 3 |
| Hips | 44 mm | 33 mm | 4 | 1 |

- **Speed:** 0.46 ms a frame before, 0.44 after. Working a move out beforehand takes about a sixth longer (a hug 1.4 to 1.6 s, a dance 2.8 to 3.5 s), in small bites while it already plays.
- **The clipping numbers hardly moved** (a hand in the other: 82 % of moments before, 75 % after), and I don't trust them for hands: they still say 45 mm where the picture shows the hand lying on the cloth. The pictures are what I went by.

## What changed

- `play.js`, `pair.js`, `rig.js`: an elbow is kept by the way it points. It was kept as an angle from a line that itself turns over when an arm passes a certain way.
- `play.js`: where the place a hand rests on suddenly changes, the hand goes over in half a second.
- `drawn.js`, new: how far out the drawn clothes are under a hand, looked up beforehand and never while it plays.
- `dance.js`: a change of weight that begins before the last one is through goes on from there.
- `rig.js`: a foot landing on its heel no longer snaps flat.
- `pose.js`, `ready.js`, `mover.js`: arms at rest, arm in arm and hand in hand, for poses made from now on.

**Saved scenes** keep every number they have. They do look a little different: hands lie further out, and folded hands and an arm round the shoulders are drawn the new way.

## Round 2, the same afternoon (`maker/r2-moves`, from `maker/r1-join`)

![Before, above; after, below](round-2.jpg)

- **A long dress goes round his legs whole.** It used to tear, half of it on each side of his leg. All the cloth his leg meets now goes one way, away from him, and her own legs stop it (`press.js`, in the shader and in plain numbers).
- **Hands neither sink nor hover, and fingers close on the cloth.** Round 1 moved some hands out twice over, up to 6 cm off. That was my mistake, and it is put right (`drawn.js`, `play.js`).
- **Hurried steps** are fewer and longer, one foot off before the other is down. The worst foot jump went from 54 to 31 mm.
- **A hand that holds** can no longer flicker for one picture, and one that turns right over goes more evenly.
- **Lips** shut at half the speed when they talk, as Claude E asked.
- **Heads and hair in a hug:** looked at close up from three sides in six moments. A head rests in the other's hair, and I saw no face go through another. Nothing was changed for it.

| Worst jump, 60 runs | Before it all | After round 1 | Now | Runs over 30 mm now |
|---|---|---|---|---|
| Hand | 144 mm | 33 mm | 31 mm | 2 |
| Elbow | 425 mm | 35 mm | 35 mm | 2 |
| Fingertip | 144 mm | 74 mm | 72 mm | 7 |
| Knee | 58 mm | 61 mm | 63 mm | 8 |
| Foot | 56 mm | 54 mm | 31 mm | 1 |

A frame takes the same time to work out as before. What the dress costs a graphics card was not measured.

## Still wrong

- A knee still jerks in very hurried steps (over a metre in about a second).
- A few hands that turn right over still flick their fingers once.
- Now and then a hand on a waist or a shoulder still hovers, a few centimetres at worst.
- Getting up from sitting on the floor to kneeling, a foot dips under the floor for a moment.
- The intimate moves were not opened, photographed or worked on. What was put right for every arm, foot and skirt holds there too, unlooked at.

## Tests

50 near tests pass, none of them new. The game was built after round 1, not after round 2. Ten moments were photographed in a real browser, five of them after round 2; the scene maker's own page was not opened and clicked through.

## Words for the notice

"In scenes, hands now rest on the other person where they used to sink in, elbows and hands no longer jump, a long dress goes round his legs, and standing, hugging and walking look more natural."
