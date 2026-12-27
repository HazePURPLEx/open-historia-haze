# Poses for the new bodies: round 1

**27 December 2026 · worker under Claude E · branch `claude/project-thread-p9ldpx`.** Built on the bodies branch (`ec4d0f565`) and joined with `try/editor` `595b229da`.

## For the owner
The people got bigger heads and longer arms, and some held poses no longer fitted. All 104 held poses were gone through with four couples (tall and short, both ways round), and the worst ones are mended. The picture shows seven of them, before above and now below.

![Before above, now below](round-1.webp)

## What changed
- **A kiss on the hand:** the two no longer chase each other across the room while they walk up; they stay where they are. Somebody taller gets the hand offered higher. (`move/pair.js`, `move/ready.js`)
- **An arm round somebody:** a shorter person's arm lies across the back instead of climbing over a shoulder it can't reach. (`move/spots.js`, `move/pair.js`)
- **A hand under the chin:** it comes from below and in front with the fingers under the chin, not hanging down over the face. (`move/spots.js`, `move/pair.js`)
- **A head on a shoulder or chest:** the head rests there and only the eyes look round.
- **Kisses, a head on the shoulder and a hand on the knee, on the sofa:** they sit side by side and turn to each other; her leg no longer goes through his, and the hand between them has a place.
- **On the lap:** she turns towards the one she sits on.
- **Side by side:** two broad people stand a little further apart. (`move/mover.js`)
- **An elbow well above its own shoulder** costs something now, so it is only there when nothing else fits. (`strain` in `move/pair.js`)
- **Tool:** `node tools/scene-maker-moves/poses.mjs [couples] [part of a name]` prints what is off in each held pose. The same poses can be photographed with `shot.mjs` under the names in `HELD`.

- **B-556, his head cut off in the kiss picture on the scene screen:** the three standing pictures there (first kiss, hug, slow dance) now find how high both heads are and stand far enough back. ![Before on the left, now on the right](heads-in.webp) (`src/runtime/smallScenes.js`)
- **B-413:** ~~hands 9 mm or less into each other, can be closed~~ Wrong: that run looked at two moments only. Four times a second it is 23 to 36 mm at 13.5 s, a hand on the other one's back or clothes. See `round-3.md`.

## Tests
- `node --test src/SceneMaker/js/move/*.test.js src/runtime/sceneMoves.test.js`: 53 of 53 pass, after joining with the test version.
- How smooth all the scenes are, four couples, before and now: the biggest hand leap 34 mm, now 23; elbow 35, now 25; head 23, now 25. Scenes where a knee goes over 30 mm: 5, now 4.
- The full suite was not run (near tests only).
- AI requests: unchanged, nothing here is sent.

## Players see
Lines for the notice (not in `notes.js`):
- Poses fit the new bodies: a kiss on the hand, an arm round somebody, a hand under the chin, a head on a shoulder, and sitting close on the sofa.
- On the scene screen, nobody's head is cut off any more in a kiss, a hug or a dance, however tall.

No new strings.

## Open
- **Hug, usual couple:** her elbow still stands at about eye height. It has to go over his shoulder to reach his neck; lower, it is inside him. As good as unchanged. A hand lower on his neck would be the real mend.
- **Kiss on the sofa:** their upper arms still press into each other a little, most with a short man and a tall woman.
- **One foot tucked under on the sofa:** his shoe shows through his own thigh. Not mended.
- **Arm in arm, tall man and short woman, and the broad couple:** his elbow is close to her face. Not mended.
- A 1.98 man bends his knees 7 to 9 cm to kiss a 1.53 woman.
- A kiss with a wide-brimmed hat, and laced fingers of a tall man and a short woman: not done yet, next round.
- Looked at in still pictures of the scenes, not in the built game.
