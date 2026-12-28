# Ages and marks: a wrong age from the AI

**2026-12-28 · Claude (thread "Drop age requirement for JAX") · `claude/project-thread-rlgiaq`.** Built on `df1793704`. NOT JOINED: waits for the coordinator, the owner and a careful read by Claude F and Alpha.

## For the owner
If the AI says by mistake that a recorded adult is 17, the game now ignores it, whatever model is used. If such a slip got in earlier, FIX > with their name puts back what was recorded before, where the game still has it.

## What changed
- `src/runtime/ageSlips.js` `withoutAgeSlips`: the records before a reply are compared with those after. What makes a child of a recorded adult is left out, and the rest of the line stands. It runs on Advisor replies, private chats, scenes, his Actions, whole skips and their events, texts and calls, and scene write-ups.
- **A recorded adult** has a birth date or an age in years, 18 or over, and nothing written against it. An Adult mark alone, with no age, is not enough: an age under 18 still beats it, as before.
- `withAgesPutBack`: FIX > was only words for the AI until now, and the game refused the new age. Now the game does it, before the AI is asked. It finds the change that made them a child in the history of changes and puts back what stood before. It takes no age from his message.
- A record line he types himself is his word and is filed as before.
- **No words to the AI changed.**

## Where an AI can write an age, and whether a wrong one sticks
| Where | Recorded adult | Nobody's age known yet |
|---|---|---|
| Card: age, born, Child mark | left out | sticks |
| Card words (role, title, notes, feels, relationship) | left out | sticks |
| Profile, PROFILE card, girlfriend, bride, lover, contact, cult member | left out | sticks |
| A skip's lines and events | left out | sticks |
| Texts, calls and scenes (how they feel) | left out | sticks |
| Story text or Advisor prose with no record line | writes nothing | writes nothing |

## Still so, on purpose
- **Somebody new whose first age is wrong** stays under 18: there is no adult record to go back to, and neither FIX > nor the form changes it. Undo on that reply, or on that turn, takes the age or mark away whole, and they are as they were.
- **How far back FIX > sees:** the newest 12 changes that can be undone. A skip's own change keeps no copy, so a slip made in a skip is found only if a change from before it is still there.

## Please read with care
This narrows B-590: words under 18 that the AI writes beside an adult birth date used to block, and are now left out. Words already there, or typed by the player, still block. A child of his is never touched by it.

## Tests
`ageSlips.test.js` (new) files replies that ignore every rule, on every kind of record, and checks Undo and FIX > both ways. The 419 test files that touch these records: the only failures were tests that read the source or stand in for it, mended and passing; and the known language packs. Not done: a full suite, a build, a play in the browser, a real AI.
