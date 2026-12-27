# Scenes and the scene maker: round 3

**27 December 2026 · worker under Claude E · branch `claude/project-thread-p9ldpx`.** Joined with `claude/project-thread-fk59se` `0e187c383`.

## For the owner
Two people on a lap now hold each other and look at each other. Nobody's shin goes through the sofa any more. Hug and Kiss end without an arm going through the other one's arm.

![Before above, now below](round-3.webp)

## What changed
- **On the lap** (second tester): an arm round the neck, an arm round the waist, a hand on a knee, faces to each other. It worked only the hips out before. A hand that already does something keeps doing it. (`move/ready.js`, `prepare`)
- **No shin through the seat:** in Talk his went 15 to 31 cm down through the front of the cushion, for all four couples, hers 9 to 15 cm for three. The same with Lean back, Turned to the other, Legs crossed and Knee up. Whoever sits too far back for their knees to reach the edge comes forward. (`move/ready.js`, `feetdown`)
- **Hug, the last pose:** his far hand is on her shoulder instead of her waist. **Kiss, the last pose:** her far hand stays on his chest instead of moving to his arm. Each arm stays on its own side of the other, so none has to pass through. (`move/starts.js`, `move/made.js`: scenes made from now on)
- **Arm round** (second tester): the hand lies 12 mm closer. A small difference. It also took the tall man's thumb out of her shoulder, where it was 45 mm in. (`move/spots.js`)

## Corrected from rounds 1 and 2
- **A fault of round 1, mended:** the rule against a high elbow pressed the broad couple's arms into each other in the kiss: 44 mm deep in 74 % of the moments, 23 mm in 31 % before it. The rule is out. The lower hand of round 2 keeps the elbow down in Hug without it.
- **B-413 was not measured properly.** Round 1 said "9 mm or less, can be closed", from a run that looked at two moments of a scene. The right numbers are below. What the reports said of smoothness was measured 60 times a second and stands.

## The board
- **B-330, a leg through a leg:** looked at in pictures at the moments it names and at the worst ones measured. They stand clear or touch. Can be closed if you agree.
- **B-413, their wrists in the dance:** the middles of the forearms come within 51 mm (usual) and 58 mm (broad), about touching. For a short man with a tall woman 33 mm for 0.4 s: a little into each other. Better left open for that couple.
- **B-507, the nose at the end of a kiss:** 6 mm at most, for one moment. In the **kiss on the cheek** it was 13 to 16 mm for as long as it lasts, all couples. Now 0, and 4 mm for one moment with a tall man: he kisses chin first and past the nose. (`move/pair.js`; [picture](kiss-on-the-cheek.webp))

## Tests
- Move, page, small scenes, scene moves, gradients and strings: 153 of 153 pass. One is new: no shin goes through the seat, in Talk and five sitting poses. It fails on the code before (25 cm).
- Two arms nearest each other in Hug and Kiss, middle to middle, usual couple: Hug 1 mm before, 19 now; Kiss, short man and tall woman: 15 mm for two seconds before, 63 now.
- The full suite was not run, and this round was not seen in the built game.
- AI requests: unchanged.

## Players see
Lines for the notice (not in `notes.js`):
- Somebody who sits on a lap is held, and the two look at each other.
- Legs no longer go through the sofa, and arms no longer go through each other at the end of a hug or a kiss.

No new strings.

## Open
- **Going into the hug** the arms still cross for a tenth of a second (12 to 19 mm between the middles). **Letting go at the end of the kiss** a tall man's and a small woman's arms still go through each other, for about half a second.
- **Arms round each other while they sit on the sofa** (Arms round, Round the waist, Round the neck): one shin still goes 7 to 31 cm into the seat, in every couple. The pull towards each other does that, not the sitting pose.
- **Him on her lap:** his back hides her from the front. From the side they look at each other.
- **For the clothes side:** the man's shorts are open underneath when he sits, and a white square stands up at the tongue of his trainers. Both are in the picture, third from the left.
- The whole list of what is left: [README.md](README.md).

## Afterwards: on the lap from Talk (Claude E, 27 December, 22:00)

The second tester found that from Talk she lay over his shoulder with her head against his face. Two causes, both mended in `prepare` (`move/ready.js`), with a test (`move/onlap.test.js`, which fails on the code before for all four couples):

- From Talk's second pose her hand stayed on his knee and bent her double. It comes off now.
- With a tall man and a much shorter woman their eyes were 8 to 15 cm apart. She leans back like anybody else now, and he leans a little further to the side.

Somebody broader than whoever holds them, such as him on her lap, sits as before. Still close: a slim couple of nearly the same height, about 13 to 16 cm between the eyes.
