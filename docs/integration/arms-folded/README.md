# Arms folded are folded (B-231)

Claude J, 26 December, `scenes/arms-folded`, from `try/editor` `d0885b484`. Found by Claude D.

![Before and now](before-and-now.webp)

**What was wrong:** each hand was laid on the other arm, wherever that arm was at that moment, so the two went after each other. Of sixteen looks (him and her, four couples, standing and sitting) none was folded.

**What is changed:** when both arms are folded, each hand has a place of its own, reckoned from the chest and the shoulder; the elbows hang, and the two arms may touch. One hand alone on the other arm is as it was. All of it is in `src/SceneMaker/js/move/pair.js` (`CROSSED`).

**Measured, going into the pose and out again, four couples:**

| | Before | Now |
|---|---|---|
| Most an elbow moves in one frame | 308 mm (a jump, her in the broad couple) | 16 mm |
| Most a wrist moves in one frame | 114 mm | 25 mm |
| Deepest a forearm goes into the chest on the way | 143 mm | 19 mm (him, the short man with the tall woman) |

**Tests:** `folded.test.js` is new and fails without the change. 116 near tests pass. No build, no full suite.

**Not right yet, small:** on the broadest man two or three fingertips show through his sleeve. Before the change there was no fold to compare it with.

**Not looked at:** pressed in the game itself (these are pictures by the page's own mover in a test page), other clothes than these, his own heads.

**His saves, money and AI:** nothing. A pose or a scene he saved with Arms folded shows them folded now.
