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

- The step in "Loose waves, side parting" and half-up hair is still there, as it was.
- With her head turned far (50 degrees) the hair on that shoulder still folds sharply, as before.
- Laying those four styles takes 5 to 40% longer (20 to 75 ms here), in the worker beside the page.

## New hair for "Long loose waves"

![Before and now](long-loose-waves.webp)

- Grown again with the tool that made it (`tools/scene-maker-hair`; unchanged, it gives the hair in the game back to within 0.6 mm). The same locks go forwards as before, but they start higher up and hang in front of her shoulder, in one soft wave. The hair down her back is grown as it was. Same length, colours and number of points (`her.hair-wavy.bin`, 288 KB, was 289).
- Two tries. The first was soft in front but lined up the waves across her back. The second changes only the front locks, and gathers them in fewer groups, because two groups crossed in a zigzag when she turned her head.
- Looked at beside the old hair: close up on a usual, heavy and thin body, from the front and 35 degrees to both sides; head turned; from the side and behind; in a T-shirt, shirt, blouse and hoodie; lying down, with a change of top while she lies there. On our own head. Imani, Astrid and Hazel, other colours, a hat and a roll neck were looked at with earlier settings of the same idea, not with the last one.
- Hair inside her or her clothes: none in twelve cases (four tops, three bodies). 516 near tests pass.
- "Long and straight" and "Half up" built with the changed tool come out the same as before, point for point. No other style in the game was touched.
- Weak: from the side a triangle of her neck shows between the front locks and the back. With her head turned far to one side the lock still folds, less than before. The front locks are a little slimmer at the ends.

## Notice line

"Straight and shoulder-length hair falls softly over the shoulder, instead of bending in a hard step."

## Checked by Claude F

- Looked at close up beside `086f6ee41`: shoulder length, long and straight, straight fringe; usual, heavy and thin. The loose waves are as they were.
- One line mended in `people.js` (`#onPillow`): with her clothes changed while she lay in bed, hair that isn't rounded was lit as if turned twice (its directions up to 248 of 254 off, now 0). The Scene Maker's near tests: 490 pass, 0 fail.
