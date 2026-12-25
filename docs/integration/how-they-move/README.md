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

## Round 3, the same evening (`scenes/moves`, by Claude J, job 15)

![Her hand as she turns on her side: before, above; after, below](round-3.jpg)

- **A hand no longer flicks as it turns right over** (B-135). The worst wasn't on the list: 114 mm in one frame, lying down and turning on her side. Smoothing a near half turn went one way before the middle and the other way after it. Now it goes one way, the way the forearm can turn (`evenTurns`, `followed` in `play.js`).
- **Knees in hurried steps** (B-134): the hips sink into a long step beforehand and rise out of it (`foresee`), feet roll less from heel to toe, and the heel comes up sooner.
- **No foot goes through the floor** from sitting on it to kneeling (B-137): `leg()` in `rig.js`.
- **The hand at her waist in a dance** (B-136) was already right after round 2: 1 to 2 cm at worst. Nothing was changed for it.
- **Heads and hair in a hug:** drawn from three sides for all four couples, one moment each. No head goes through another. Nothing was changed.

| Worst, 60 runs | Before | Now | Runs over 30 mm, before | now |
|---|---|---|---|---|
| Hand | 31 mm | 25 mm | 1 | 0 |
| Elbow | 36 mm | 36 mm | 2 | 1 |
| Fingertip | 114 mm | 39 mm | 5 | 3 |
| Knee | 63 mm | 40 mm | 8 | 2 |
| Foot | 31 mm | 36 mm | 1 | 1 |
| Hips | 30 mm | 13 mm | 1 | 0 |
| Foot under the floor | 74 mm | 13 mm | | |

- **Still poses are as they were:** of 4,080 places compared, 8 moved more than 1 cm. The most is 46 mm, her hand on her own neck, and it looks the same.
- **Speed:** a frame takes about a tenth longer to work out (0.29 to 0.32 ms), a move about a twentieth longer to make ready. On a machine without a graphics card.
- **New tools:** `jumps.sh` measures all 60 runs in a minute and a half, `trace.mjs` shows one leg or hand picture by picture, `hover.mjs` how far resting hands are from the clothes.

## Talking and listening (`scenes/talk`, by Claude J, job 21)

![She listens, above; he listens, below](listening.jpg)

- **Whoever listens has a face that answers:** half a smile that comes and goes, a brow or both at what is said, and once in a longer turn the eyes leave for about half a second and come back. It goes on top of the face he chose for them, and never over a frown or a sad mouth.
- **Lips shut gently:** the lower lip going under the teeth went from 0.23 of its way in one frame to 0.18, lips pressing from 0.18 to 0.14, the jaw from 0.10 to 0.07.
- **Eyes that go far blink on the way:** 12 of 20 far glances in the talk on the sofa, from 3 of 14. The others are a new pose, where the head goes too.
- `play.js` only. Bodies move just as they did, and nothing is saved that wasn't. `faces.mjs` measures all of it.
- **Weak:** the lower lip is still the quickest thing in the mouth. Seen in single pictures, not as a film.

## A new move ready sooner (`scenes/ready-sooner`, by Claude J, job 31)

- Six moves took 11.5 s in all to be ready, now 6.6: a hug 1.4 to 0.8 s, a dance 3.8 to 1.9. Best of three, on a machine without a graphics card.
- **The very same movements:** a million numbers from 24 runs, none different.
- `depth` (`cover.js`) works out a part of the body only where it could be the nearest one; fitting a finger (`touch` in `pair.js`) no longer asks for answers it threw away. `ready.mjs` measures it.
- Left: `depth` is still a third of it, asked by fingers and elbows.

## A hand on somebody's arm (`scenes/sleeve-hand`, by Claude J, job 38, B-308)

![Above before, below now](sleeves.jpg)

- **Why it was wrong:** while a move played, her hand was put where his arm would have been before his elbow was moved out of the way: up to 15 cm off, and then pushed 9 cm out through the sleeve. In the pose itself it was nearer.
- **Now** the hand goes to where the arm is, and palm, thumb and every finger lie on the sleeve as it is drawn (`onArm` and `round` in `drawn.js`). Fingers go round the arm.
- **Measured** while it plays, over a rolled shirt, T-shirt, jumper, smart shirt or blouse, jacket, leather jacket and long coat, him and her both ways, two couples (28 each). How deep the hand is in the arm, middle one and worst: at the elbow 16 and 44 mm before, 4 and 10 now; on the upper arm 8 and 48 before, 1 and 11 now. Three of the 56 still say 42 to 47 mm (his hand on a very short woman: blouse, coat, T-shirt), for 1 % of the hand or less: I drew those from six sides and nothing is in the arm, so it is the measuring. Nowhere more than 3 mm off it. `sleeves.mjs` measures it; `draw.mjs` draws it.
- **On a shoulder** the measuring can't be trusted near collars (28 and 59 mm now, 40 and 60 before), so I went by the drawings: it lies better there, up to 6 mm off.
- **The places are the same**, and nothing saved changes. Only a hand on an arm or a shoulder lies differently (in hugs and dances up to 2 to 3 cm, once 8). Every other move is the same to the millimetre, folded arms too.
- As smooth as before; six moves are ready in 6.9 s, from 6.8.
- **There is no place on the wrist** to choose; "Arm in arm" lies on the forearm just under the elbow.
- **Weak:** a very short woman's hand on a very tall man's shoulder doesn't reach, goes to the front of his armpit as before, and is about 2 cm in. A tall man's last two fingers stand off a very thin arm.
- **Found on the way (B-312):** every arm is drawn 1 to 3 cm beside where it was reckoned. Allowed for here, for a hand on an arm; not put right for the rest, as it would move every hand in every scene a little.

## Every other place a hand can lie (`scenes/feet-hands`, by Claude J, job 90)

![Above before, below now: under his chin, to their own chins, fingers laced (twice), a dancer's hold, a hand kissed, a hand on a cheek](other-hands.jpg)

- **One way for every hand:** the one that lays a hand on a sleeve (job 38) now lays it on a head, a neck, a trunk and legs as they are drawn. The two older ways are gone from `drawn.js`. Fingers close to touch, and open only to be clear.
- **Hand to the chin:** fingers came out through the lips. Now they are under the chin.
- **Hands that hold** lie on each other, with the fingers round and not through; laced ones stay laced (`inHand` in `pair.js`).
- **A kissed hand comes to the lips:** at most 9 mm off or in, where it was up to 58 off. One that can't turn its palm up gives its back.
- **A hand that turns right over** goes the way a forearm can (B-333, `otherWay` in `play.js`): on the tall man's neck 22 degrees in a picture, from 84. Turning over in bed is better by it too: 12 to 14, from up to 116.
- **Measured** (`hands.mjs`, 118 hands: every place, standing and sitting, him and her, the usual couple and the tall and short one): hands with 3 % or more of them over 5 mm deep went **from 57 to 15 while it plays, and from 81 to 13 as a pose is being made.** The other two couples were measured before and not after.
- `hidden.mjs usual,tallshort hug,dance,talk`: 0, 0, 0 and 0, 3, 0 hands, where it was 0, 0, 0 and 0, 3, 2. Six moves are ready in 8.4 s, from 8.5. As smooth as before.
- **Weak:** his hand on her back or waist when her own arm hangs there goes through that arm (it can't make room). Laced fingers touch 6 to 8 mm deep. A fingertip still shows through her wrist in a dancer's hold. Folded arms are as they were. In a dress that lies over the lap, a hand on the knee lies on the leg and so 1 to 2 cm in the dress (the tall and short couple).

## Feet (`scenes/feet`, by Claude J, job 90, B-336)

![Above before, below now: only the shoes, twice in a dance, once in a hug, and walking](feet.jpg)

- **Nobody dances in the other one's shoes.** A step that would come down on a shoe comes down beside it, both giving way by 7 cm at most, and a foot on its way swings as wide as it has to. Where a pose puts a foot, it stays.
- **Soles stay on the floor, and toes where they are.** A foot rolled over a point on the floor below its joint, and not in the joint, so its toes were pushed down and forward at every step.
- **Measured** (`feet.mjs`, walk, two dances, hug, hands and greet, four couples). In a dance the shoes were in each other for 19 to 20 % of the time, up to 5 cm; now 1 %, up to 1.2. In the usual couple's hug 39 mm, now 6. Through the floor: 18 mm and up to 36 % of the time, now 7 (12 once, in `greet`) and up to 13 %. Toes slide 13 mm at most in a walk, from 41.
- **Weak:** when a couple changes from one way of holding hands to the next in under a second, one shoe still goes 4 cm through another for a moment. A leg through a leg (B-330) is not touched.
- **My mistake:** I first wrote that a tall man and a short woman are in each other's shoes for 30 % of a hug. They never were: the measuring was fooled by her open heels. `feet.mjs` goes by outlines now.

## Still wrong

- One foot moves a little more suddenly than before in the shortest man's longest hurried step (36 mm).
- A hand on its way to a neck or a shoulder can stand 5 cm off for up to a second before it lies down.
- The intimate moves were not opened, photographed or worked on. What was put right for every hand, leg and foot holds there too, unlooked at.

## As it was left after round 2

- A knee still jerks in very hurried steps (over a metre in about a second).
- A few hands that turn right over still flick their fingers once.
- Now and then a hand on a waist or a shoulder still hovers, a few centimetres at worst.
- Getting up from sitting on the floor to kneeling, a foot dips under the floor for a moment.
- The intimate moves were not opened, photographed or worked on. What was put right for every arm, foot and skirt holds there too, unlooked at.

## Tests

50 near tests pass, none of them new. The game was built after round 1, not after round 2. Ten moments were photographed in a real browser, five of them after round 2; the scene maker's own page was not opened and clicked through.

## Words for the notice

"In scenes, hands now rest on the other person where they used to sink in, elbows and hands no longer jump, a long dress goes round his legs, and standing, hugging and walking look more natural."
