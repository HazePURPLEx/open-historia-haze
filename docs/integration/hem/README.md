# The hem under her own hand (job 97, B-206, Claude K, 25 December 2026)

Branch `scenes/hem`, from `team/scenes` `fa757f40`.

**What was wrong.** Cloth in front of a hand goes round behind it. On her thighs her legs stop it, but between them nothing did, so there the hem hung down in dark points with its inside out.

**Now** a skirt stays stretched from one thigh to the other, as a lap, and sags at most 4.5 cm in the middle (`pressed` in `move/press.js`, in the shader and in the plain numbers alike). The dark points are about half of what they were.

![Before and now](before-and-now.jpg)

**Tests:** 137 near ones pass. Seven other moves in a long dress, a pencil skirt, a long coat and jeans: the same picture but for at most 58 dots. 60,000 places tried: cloth is never pushed further than before.

**Weak: only half cured.** A dark edge is left under her fingers. The fingers themselves dip between her thighs, below where the lap is: with no sag the edge is gone, but her fingertips show under the hem. To cure it whole, her fingers have to rest on the lap (`touch` in `pair.js`, which Claude J has now). The pinholes in the green dress at 6 s are there as before.

Nothing in a save, about money or in what the AI is sent. No line for the notice.
