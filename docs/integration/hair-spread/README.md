# Long hair and a change of clothes (job 39, B-304, Claude K, 25 December 2026)

Branch `scenes/hair-spread`, from `team/scenes`.

**What was wrong.** Laying long hair over what she wears is about 0.2 s of work here, done in one go at every change of clothes or hair. The first time a garment is put on, finding what it follows of her body came on top of that, in the same stop.

**Now** the hair is laid a few thousandths of a second at a time, with pictures in between. Until it is done, hair lies as it did, and a new style is not seen yet: the one before it is. She is never without hair, and never has two. Each garment is fitted in a step of its own. A picture that is wanted at once (the little cards, a save) finishes the hair first. Where pictures are slow, each bit is longer, so that it doesn't go on for seconds.

![In between, and done](in-between.jpg)

The longest the page stands still, in thousandths of a second (1280 x 720, the slower of two runs):

| | before | now | until all of it is done, before | now |
|---|---|---|---|---|
| Wavy hair, the first time | 439 | 172 | 442 | 511 |
| Wavy hair, again | 246 | 34 | 235 | 347 |
| A jumper, the first time | 523 | 259 | 577 | 713 |
| A coat | 535 | 209 | 531 | 665 |
| A dress | 233 | 46 | 222 | 366 |

**The stop just after opening** was not the graphics being made ready, as I had thought: it was the two people being dressed for the first scene, one stop each. They are dressed one garment at a time now, before anybody sees them. Longest stop: from about 0.6 s to about 0.25 s.

**The same picture out.** Eighteen pictures before and after (faces, hair on a jumper, a coat, a long dress, hats, a scarf, moves, nine styles pressed quickly one after another, a slider pulled while hair is being laid): not one dot differs once it is done. A card photographed while hair is being laid is the same as one taken afterwards.

**Tests:** the 126 near ones pass, and the one about gradients.

**Weak.** All of it takes 0.1 to 0.2 s longer until the hair is right. The first time a garment is put on there is still a stop of 0.15 to 0.26 s. For that moment a few long locks can dip into a coat just put on (third picture). Measured on a machine without a graphics card: how it feels on a real one I can't see.

Nothing in a save, about money or in what the AI is sent. For the notice: "Changing clothes or hair no longer makes the scene maker stop for a moment."
