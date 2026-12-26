# Scenes: the small known faults

**26 December 2026 · a helper of Claude E · `claude/project-thread-mu52p2`.** Built on `try/editor` `318fb2f54` (check it with `git ls-remote origin try/editor`).

## For the owner
Open mouths look right close up, legs no longer go through legs as two people walk somewhere together, and her far arm in Talk is whole. Three of the seven faults were already gone or can't be seen. One is a question: should people at a café table rest their hands on it? [Now, and an example](table-question.jpg).

## What changed
- **B-145, mouths** ([pictures](mouths.jpg)), `people/expressions.js`, `people/people.js`: the lower teeth go down as one row instead of being pulled into spikes, and stay inside the jaw. The first ring of skin that turns in over the lips is coloured as the inside of the mouth (`lining`), so there is no bright cheek or ragged edge in it.
- **B-330, legs** ([pictures](legs.jpg)), `move/play.js`: two who go the same way close to each other draw apart by up to 20 cm each on the way (`wides`) and are where they were at both ends.
- **B-470, her far arm** ([pictures](talk-arm.jpg)), `move/ready.js`: it wasn't cut off, it was 10 cm inside the back cushions, with her folded knee. "A leg folded up, turned to the other" now turns at most 58 degrees from the way a seat with a back faces.
- **B-218, one long tooth:** already gone. It was the strip between the two rows of teeth, taken out on 25 December (`apart`).
- **B-413, wrists in the dance:** already gone. 0 mm in three couples, 4 mm in one.
- **B-147, tiny folds:** a few triangles in all on 60 heads, the largest 5 mm². Eight of those looked at close up: nothing to see. Nothing changed.
- **B-302, hands at a table:** nothing changed, a question for the owner.
- The drawing tool (`tools/scene-maker-moves`) draws the finer hands and knows which seats have a back. It does not draw the cushions, so look at anything on a sofa with `shot.mjs`.

## Tests
- The near tests: 155, all pass (`move`, `people`, `small`, seats and scene moves). Four are new; each fails on the code as it was. One check in an older test ("the roots go up") was taken out: it held the teeth to the old way of moving them, and the new test checks what it was for.
- Teeth or tongue seen through the skin under the jaw, 1,200 drawings of every face: 265 before, 0 after.
- Share of the time that legs are more than 3 cm inside each other, in the scene where it was worst: 4.6, 2.2, 4.6 and 4.3 % before for the four couples; 0.9, 0, 1.5 and 0.6 % after.
- Not run: the full suite, and the whole game. AI requests: unchanged, nothing here touches them.

## Players see
The notice `2026-12-tidier-scenes`. Saved scenes open as before: no move, pose or key was renamed or taken out. Old scenes made with Talk keep her as she sat; Talk made anew has the cure. The mouths and the legs are better in old scenes too.

## Open
- Knees still brush for about a tenth of a second (second pair of pictures). A short man with a tall woman is the worst: 10 cm for that moment.
- As a pose changes in a hug or a kiss, a forearm brushes the other one by up to 5 cm for a tenth of a second.
- `made.js` still holds Talk as it was. It is only used if Talk can't be made on the spot, and `js/small` starts from it, so it was left alone.
- Whether hands should rest on a café table (B-302).
