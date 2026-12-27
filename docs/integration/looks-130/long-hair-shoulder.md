# Long hair over the shoulder (B-530)

Built on Claude E's join `086f6ee41`. Before is that version.

![Before and now, usual and heavy](long-hair-shoulder.webp)

## What was found

- The step was there before the last hair change (`dedb24107` has the same one, on a usual and a heavy body). That change didn't make it worse.
- Cause: hair in the way of the shoulder was moved out within 5 cm of its length, so all its waves were pushed together there into a corner. It was also still lit as it hung before, so the corner showed as a pale line.
- No new hair was needed, only better laying. The ledge in "Shoulder length" on a wide collar was the same fault.

## What changed

- The way each lock takes from her chin to her chest is evened out (`rounder`, drape.js), and hair that has to go far out starts higher up (`sooner`). Only beside her neck and in front of it.
- Laid hair is lit the way it lies (`turned`).
- As before: hair down her back, plaits of every kind, and hair over a hood or a roll neck, except for its light.
- `people.js` belongs to the clothes thread. Three small places in it changed: what `#toLay` passes on, what `#laid` takes back, and the lying-down hair (`#onPillow`), which now reads the light from the laid hair.

## Checked

- 13 long styles, old beside new. The final setting: from the front, side and back, on our own head and on Hazel, head straight and turned, usual and heavy, in a T-shirt, shirt and blouse. A thin body and lying down were looked at with the setting just before it, which rounds a little less; a dress with straps and the hoodie earlier still.
- Hair inside her or her clothes, ten cases on the final setting: none in nine. In the tenth (long loose waves, heavy, T-shirt) it is under 0.05% of the points, the worst 17 mm deep. "Shoulder length" over a T-shirt went from 13% to none.
- 516 near tests pass on the final setting. The 35 head-shape tests and the soak test (nothing grows after 10 people) passed just before the last change, which was one number in `drape.js`. The full suite was not run, nor Firefox.
- New tests in `drape.test.js`: a lock turns over the shoulder in a bend and stays out of it, and laid hair faces the way it lies.

## Weak

- Waves are better, not perfect: "Long loose waves" and "Loose waves" still have a small notch at her left shoulder, most on a heavy body. Three stronger settings did not take it away. The waves were grown to turn just there, so getting rid of it wholly would take new hair for those two.
- With half-up hair a small piece of her neck shows from the side, behind the front lock.
- With her head turned far (50 degrees) the hair on that shoulder still folds sharply, as before.
- Laying takes 5 to 40% longer (20 to 75 ms here), in the worker beside the page.

## Notice line

"Long hair falls more softly over the shoulder, instead of bending in a hard step."
