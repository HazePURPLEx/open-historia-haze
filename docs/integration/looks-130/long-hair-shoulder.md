# Long hair over the shoulder (B-530)

Built on Claude E's join `086f6ee41`. Before is that version.

![Before and now, close up at her left shoulder](long-hair-shoulder.webp)

**After Claude F's check:** only "Shoulder length", "Long and straight", "Long, straight fringe" and "Very long" are laid the new way. Close up, waves looked cut across and torn at the bend, which my pictures were too far off to show. Every other style is laid as at `086f6ee41`.

## What was found

- The step was there before the last hair change (`dedb24107` has the same one, on a usual and a heavy body). That change didn't make it worse.
- Cause: hair in the way of the shoulder was moved out within 5 cm of its length, so all its waves were pushed together there into a corner. It was also still lit as it hung before, so the corner showed as a pale line.
- For straight hair better laying is enough. Waves turn just where they meet the shoulder, and evening them out there tears them: they would need new hair. The ledge in "Shoulder length" on a wide collar was the same fault.

## What changed

- The way each lock takes from her chin to her chest is evened out (`rounder`, drape.js), and hair that has to go far out starts higher up (`sooner`). Only beside her neck and in front of it.
- Laid hair is lit the way it lies (`turned`).
- As before: every other style, hair down her back, and the shape over a hood or a roll neck. Which four styles: `ROUNDED`, people.js.
- `people.js` belongs to the clothes thread. Three small places in it changed: what `#toLay` passes on, what `#laid` takes back, and the lying-down hair (`#onPillow`), which now reads the light from the laid hair.

## Checked

- Close up at the shoulder, old beside new: ten long styles from the front and from 35 degrees, usual and heavy. The new way helped four. "Long, curtain fringe", "Tousled bob" and "Soft fringe" were worse with it, and "Sleek, middle parting", "Wild loose waves" and "Natural curls" no better. The four were looked at from both sides, in a T-shirt, shirt and blouse, and on a heavy body; all but "Long, straight fringe" also on Hazel, thin, with her head turned.
- Nine other styles (both loose waves, half up, curtain fringe, tousled bob, middle parting, box braids, wild loose waves, curls), on a usual and a heavy body in a T-shirt, are laid the same as at `086f6ee41`, number for number. The rest go the same way through the code but were not measured.
- Hair inside her or her clothes, seven cases of "Shoulder length" and "Long and straight": none. "Shoulder length" over a T-shirt had 13% before.
- 516 near tests pass. The 35 head-shape tests and the soak test passed before the last changes, which touch only how hair is laid. The full suite was not run, nor Firefox.
- New tests in `drape.test.js`: a lock turns over the shoulder in a bend and stays out of it, and laid hair faces the way it lies.

## Weak

- The step in half-up hair is still there, as it was.
- With her head turned far (50 degrees) the hair on that shoulder still folds sharply, as before.
- Laying those four styles takes 5 to 40% longer (20 to 75 ms here), in the worker beside the page.

## New hair for the two loose waves

"Long loose waves":

![Long loose waves, before and now](long-loose-waves.webp)

"Loose waves, side parting":

![Loose waves, before and now](loose-waves.webp)

- Grown again with the tool that made them (`tools/scene-maker-hair`; unchanged, it gives "Long loose waves" in the game back to within 0.6 mm). The front locks start forwards higher up and hang in front of her shoulder in one soft wave, so that nothing has to bend on top of it. Same length, colours and number of points; the files are about as large as before.
- **"Long loose waves"**, two tries. The first was soft in front but lined up the waves across her back. The second changes only the front locks and gathers them in fewer groups, because two groups crossed in a zigzag when she turned her head. Afterwards the locks just behind them were brought a little forward, to cover more of her neck from the side.
- **"Loose waves, side parting"**, two tries. This one sent hair forwards from much further back (128 degrees round her head, now 105). With all of that kept, her left side still climbed over the shoulder; with less of it, both sides hang in one wave. So her front locks are slimmer and there is more hair down her back.
- **Her neck from the side.** Smaller now on "Long loose waves", most on her right. On "Loose waves" two ways of closing it spoilt the front, so it stays open there.
- Both looked at beside the old hair: close up on a usual, heavy and thin body, from the front and 35 degrees to both sides; with her head turned; from the side and behind; and in a T-shirt and shirt. In bed with a change of top, and over a hoodie: "Long loose waves" before the last touch at the neck, "Loose waves" in bed only. From further off, in five colours, with a blouse, a slip, a roll neck and a hat: "Long loose waves" on Hazel, "Loose waves" on Imani.
- Hair inside her or her clothes: none in 18 cases (two styles, three tops, three bodies). "Loose waves" had a point 19 mm deep before, on a heavy body in a shirt.
- 516 near tests and the soak test pass (nothing grows after 10 people). The head-shape tests, the full suite and Firefox were not run on this.
- "Long and straight" and "Half up" built with the changed tool come out the same as before, point for point. No other style's file was touched.
- Weak: a triangle of her neck shows from the side, clearly on "Loose waves". With her head turned far to one side the lock still folds, less than before. The front locks are slimmer at the ends.

## Notice line

"Straight and shoulder-length hair falls softly over the shoulder, instead of bending in a hard step."

## Checked by Claude F

- Looked at close up beside `086f6ee41`: shoulder length, long and straight, straight fringe; usual, heavy and thin. The loose waves are as they were.
- One line mended in `people.js` (`#onPillow`): with her clothes changed while she lay in bed, hair that isn't rounded was lit as if turned twice (its directions up to 248 of 254 off, now 0). The Scene Maker's near tests: 490 pass, 0 fail.
