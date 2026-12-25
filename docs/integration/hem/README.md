# The hem under her own hand (job 97, B-206, Claude K, 25 December 2026)

Branch `scenes/hem`, from `team/scenes` `fa757f40`.

**What was wrong.** Cloth in front of a hand goes round behind it. On her thighs her legs stop it, but between them nothing did, so there the hem hung down in dark points with its inside out.

**Now** a skirt stays stretched from one thigh to the other, as a lap, and sags at most 4.5 cm in the middle (`pressed` in `move/press.js`, in the shader and in the plain numbers alike). And under a hand it sinks 12 mm into her leg at most, where it was 19: so far in that her skin came through beside her hand (first picture). That speck is gone, and so are most of the dark points.

![Before and now](before-and-now.jpg)

**Tests:** 137 near ones pass. Seven other moves in a long dress, a pencil skirt, a long coat and jeans: the same picture but for at most 58 dots (tried with the lap, before the 12 mm). 60,000 places tried: cloth is never pushed further than before.

**Weak.** A thin dark edge is left under her fingers where they dip between her thighs (fourth and fifth), with now and then a fingertip under it. To be rid of that, her fingers have to rest on the lap (`touch` in `pair.js`, which Claude J has now). The pinholes in the green dress at 6 s are there as before.

Nothing in a save, about money or in what the AI is sent. No line for the notice.
