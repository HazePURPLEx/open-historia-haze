# Eyes that meet, on the ready-made heads

The ready-made heads had their eyes painted on, looking straight ahead. Two people who talked or stood close looked past each other. Now their eyes go where our own faces' eyes go: to the other's eyes, to the lips when close, and aside for a moment. It is for all 34 heads and for faces put together from several. The owner asked for it on 27 December 2026 and was asleep while it was made.

![Above as it was, below as it is: a talk and the start of a hug, each seen from the front and from the other's place](eyes.webp)

## How it works

- **The eyes, taken apart:** `tools/scene-maker-heads/sight.py` finds each iris on the head's own picture and writes two things into `<key>.rims.bin`: the eye without its iris, and the whole iris with what the lids hid of it filled in. That is about 31 KB a head, 1 MB for all.
- **Drawn:** the skin's shader in `people/heads.js` moves the iris under the lids by `look`. When they look straight ahead that part isn't run and the head is drawn exactly as before.
- **Where to look:** `move/pair.js` measures from eye to eye for each of the two, and how near they are, so the eyes turn in a little when faces are close. `move/play.js` had the glances already, for our own faces; these heads now show them too.
- **Lids** come down with a look down, and shut in an embrace or a kiss.
- **A mixed face** takes this from the head its eyes come from. Eye colour set in the editor goes with it.
- A person on their own in the editor looks ahead, as before.

## A new head

`head.py` does it by itself. Look at `python3 tools/scene-maker-heads/sight.py --look out.jpg <key>`: ahead, to both sides, up and down. The irises should be whole and round, with no ring round them. After `rims.py` has been run again on a head, run `sight.py` on it too: `rims.py` writes the file anew without the eyes.

## What is weak

- An eye turns by moving its picture, not by turning a ball. That holds for the small turns people make in a talk, and it goes no further than that; for more the head turns.
- The light in the eye is part of the picture and moves with the iris.
- Green on eyes that were nearly black looks too bright. That was so before; "Surprise me" doesn't offer it.
- No real graphics card was used.
