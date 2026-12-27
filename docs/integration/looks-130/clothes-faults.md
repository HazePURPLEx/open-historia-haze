# Looks: the small faults of the clothes (27 December 2026)

Branch `claude/project-thread-kl3xso`. After: [the last group of loose clothes](loose-clothes-4.md). Bugs: B-516, B-525, and most of B-515, B-526 and B-527.

![Before (top row) and after: a long coat over a dress, a dressing gown over a skirt, his vest from behind, a skirt from below](clothes-faults.webp)

## For the owner

Sitting in a skirt, a dress, a long coat or a dressing gown, nobody looks through people any more: no sofa cushion inside a skirt, no torn hem under a hand, no back of a coat hanging between the calves.

Lines for the update notice:

- Sitting at the end of the sofa in a skirt, a dress or a dressing gown, you no longer see the cushion through them.
- A long coat or a dressing gown lies smoothly over the lap, and hands rest on it.
- His vest fits at the arms when he lifts them, and a wide skirt seen from below no longer has a ragged leg under it.

## What changed

- **The loose cushion gives way** (`stage/sitters.js`): inside somebody who sits, the loose cushion behind them is not drawn. Which cushions are loose is written by colour in `rooms.json`.
- **The coat is cut finer over the lap** (`clothes.py`), so that it bends evenly. Under a hand its two sides go each their own way (`press.js`); a skirt goes straight down on to the lap.
- **Its back ends at the edge of the seat** (`Tie.onLap`), and a coat is laid over the skirt as that already lies on the lap (`#lays` in `people.js`), not as it hung before.
- **A dress under a coat or gown** is laid out from where it is under there. It was worked out from its own shape and then added to the pressed one, and stood up in spikes at the back.
- **What nobody should see is left out**: a dress in a coat's armpit and at the hips of a gown, and the gown's back between the thighs.
- **His vest's armhole** no longer takes in a corner of the arm.
- **Under a wide skirt the leg goes on up** for 22 cm above the hem (`flares` in `people.js`).
- `look.mjs` has `LIGHT=1`, `seat` and `set`, for the pictures.

## How to look at it

Photograph somebody at an end of the sofa (`sofa-left`, `sofa-right`), not in the middle, and with the knees apart too (`set: [["footL", "knee", 10], ["footR", "knee", 10]]`). Most of these faults don't show otherwise.

## Tests

All of the Scene Maker: 474 pass, none fail (295 of the people without the head shapes, 144 of the rest, 35 in the four head-shape files). The full suite of the game was not run here.

Not looked at: the built game, and two people touching in these clothes.

## What stays as it is

- B-526: beside a heavy man's thumb a spot of the thumb itself comes through the hem of the vest or hoodie. The hand would have to lie on the cloth and not on the leg. The strap that looks thin for a centimetre was left.
- B-515: the 3 mm nick where collar and lapel meet, and the faint dark step beside the fly, which is there with a T-shirt too. The triangle of shirt through the trousers did not show with the knees at 16 degrees, in jeans or trousers.
- B-523: nothing done. The sarong's knot and the waistband looked right in the pictures taken; the fold at the back of his dress shirt is how it gathers over the belt.
- With the knees wide apart a skirt's hem has small dark folds under her own hand, and a thin sliver of the gown can show over a skirt.
- The denim miniskirt has two torn corners at the back below the hem (older than this).
- In the lighter clothes for weak computers and phones, loose pyjama trousers and hems show dark slivers. Not on the board yet.
