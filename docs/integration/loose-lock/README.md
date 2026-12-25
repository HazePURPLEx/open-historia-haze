# The loose tuft of hair (job 97, B-334, Claude K, 25 December 2026)

Branch `scenes/loose-lock`, from `team/scenes` `e05a1f416`.

**What was wrong.** Long hair is laid over what she wears while she looks straight ahead. Then she turned her head, and all of it went with her neck, so what lay on her chest was drawn through her top: a tuft that hung on nothing.

**Now** hair that comes down to her shoulders goes with her head at the top and, from the chin down, more and more with what it lies on (`following` in `people/drape.js`). A lock that ends above her shoulders goes with her head, as before.

**And the black loops** beside the loose style, on every top: eight of its 336 locks were grown inside her chest, and were pushed out 7 cm to the side to get clear. They lay under the others anyway, and are left out (`aside`). No other style has any, on four builds.

![Before and now](before-and-now.jpg)

**Measured:** five long styles over a T-shirt, ten postures (head left, right, up, down, tilted, sitting, leaning, twisted): hair inside her top was up to 10 % of what is near it, now 0. Over a blouse and a coat my measure is fooled by the collar, so I looked at photographs instead: no tuft in any. Looked at too: a hug, a dance, lying down, and from behind.

**Tests:** the near ones pass, two of them new (`locks.test.js`).

**Weak.** With her head turned right round to one side (60 degrees), a wavy lock folds rather sharply between chin and shoulder (last picture). Hair does not slide over her chest as real hair would: it stays where it was laid. The hair is right about 0.08 s later after a change of clothes than it was, in small steps, so nothing stands still for it.

Nothing in a save, about money or in what the AI is sent. For the notice: "Her long hair lies on her clothes whichever way she turns her head."
