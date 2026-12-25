# How quick the scene maker is (job 7, Claude K, 25 December 2026)

Branch `maker/r2-speed`. **There is no graphics card here.** What was timed is the page's own work (JavaScript), which any graphics card needs just the same, on two slow processor cores: an ordinary PC should be quicker. Good for comparing before and now, not for saying how long it takes for him. How long a picture takes to paint on a real card was not measured, and nothing is claimed about it.

"Before" is `try/editor` at `8512dd077`. Milliseconds, the middle one of two or three runs; they wander by a tenth or two.

| | Before | Now |
|---|---|---|
| Opening, first time ever | 5,950 to 6,130 | 5,170 to 5,260 |
| Opening, after that | 5,030 | 4,570 |
| A slider, each step: her jaw | 52 | 35 |
| Her eyes | 60 | 24 |
| Her weight | 101 | 24 |
| Her jaw, with very long hair | 82 | 38 |
| His weight | 67 | 53 |
| A hair style put on for the first time: long waves | 930 | 410 |
| Curls | 920 | 370 |
| Bob | 350 | 100 |
| Hair he has had on before | 250 | 250 |
| A garment for the first time: jumper, coat, T-shirt | 630, 700, 540 | 560, 520, 510 |
| A garment he has had on before | 380 | 390 |
| Two people, each picture: dance, hug, talk | 19, 16, 9 | 16, 15, 10 |
| Getting 13 moves ready to play, together (in node) | 19,900 | 17,000 |

**Not better:** things put on again, and talking. Garments are only a little better.

## Nothing looks different

![The same moments, before and now](same-moments.jpg)

Ten moments photographed in both copies and compared dot by dot: eight are the same to within 2 of 256. In the hug the hands are less than a dot away from where they were (a tenth of a percent of the picture), and a few single dots of long hair on a jumper differ. For every garment and hair style that is packed, on three bodies: which skin it follows is the same to the last figure; where it ends up, and where long hair lies, within a ten-thousandth of a millimetre. Thirteen moves, every thirtieth of a second: the furthest any bone is from where it was is 0.3 mm, in the dance.

## What was changed

- **Which skin a garment or a hair style follows** (`Tie` in `figure.js`): the same search, over numbers in one row. Five to six times as quick.
- **Evening a garment out, and how it lies on a lap** (`ease`, `lap`): who is beside whom is listed once for each cloth. The lap is worked out for the next picture (`#lays` in `people.js`), not at every step of a slider. While a slider is pulled and they stand, it waits until the slider rests.
- **What a face can do** (`#moves`): once for each body, from the triangles round what moves, not for each person from the whole body.
- **The eyelids** (`lids.js`): done again only when an edge has moved by more than can be seen (0.05 mm; 0.3 mm while a slider is pulled, and then exactly once it rests). Each time costs a whole new set of numbers for the graphics card.
- **How thick somebody is and how deep a place lies in them** (`cover.js`).
- **Where long hair lies** (`drape.js`): about a fifth quicker.
- **Opening** (`stage.js`): what draws the room is made ready all at once, not one after another; the room's own light is worked out again only when the place or the furniture has changed.

Nothing in a save, about money or in what the AI is sent.

## What is still slow

In BUGS.md, B-303 to B-307. In short: hair is by far the dearest thing to paint; long hair takes a fifth of a second to lie down whenever clothes change; and getting a move ready.

## To measure again

`PLAYWRIGHT=… CHROME=/usr/bin/google-chrome node tools/scene-maker-speed/speed.mjs [game folder] --runs 3 --w 480 --h 270`. `--profile slider` (or `open`, `dress`, `move`) says where the time went.

For the notice, if one is wanted: "The scene maker opens a little sooner, its sliders keep up better, and a new hair style goes on in about half the time."
