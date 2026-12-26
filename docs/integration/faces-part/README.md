# Faces that part after a kiss (B-507)

Claude J, 26 December, `scenes/nose`, from `team/scenes-130` `3f73de8ce`.

![Before and now, with Sophie](before-and-now.webp)

**What was wrong:** where two faces are is worked out beforehand and smoothed, and while it plays they were held apart only weakly. They part from a kiss quicker than that can follow, so his nose went into her cheek for a moment, most with Sophie.

**What is changed:** face against face holds firmly while it plays too, in `bodies` of `move/pair.js`: most in moves with a kiss or with faces laid together, less everywhere else.

**Deepest nose, brow, chin or (over 6 mm) lips in the other's head, through the whole move:**

| | Before | Now |
|---|---|---|
| Kiss, usual couple: our own head, Sophie, Hazel | 11, 17, 11 mm | 6, 8, 6 mm |
| Kiss, broad couple: the same three | 8, 17, 8 mm | 4, 9, 4 mm |
| Hug, broad couple, Sophie | 16 mm | 12 mm |
| Greetings, usual couple, Sophie | 17 mm | 13 mm |
| Greetings, tall man and short woman, Sophie | 14 mm | 14 mm |

Every other one of the 36 (three heads, four couples, three moves) is as it was or better. Lips still meet as before in a kiss.

**No leaps:** all fifteen scenes and four couples, before and after (`jumps.sh`): no hand, elbow, knee or head moves more than 3 mm further in a frame than it did. The time a picture takes is the same.

**Tried and left out:** the tip of the nose as a point of its own. It gave little, and made his hand leap 5 cm on the sofa. Holding faces as firmly everywhere made a head start in the broad couple's dance.

**Tests:** 77 near ones pass; no new one, as the bare skeletons the tests use have only a rough head and can't tell the difference. No build, no full suite.
