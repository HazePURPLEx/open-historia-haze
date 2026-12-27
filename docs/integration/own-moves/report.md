# Your own moves: a move from a GLB file in the scene editor

**2026-12-27 · the "own moves" thread · `claude/project-thread-si97ir`.** Built on `try/editor` `ed552e2ce`.

## For the owner
In the scene editor, "Add a move" now has "Add one from a file (GLB)". You pick the file, tick the moves you want, name them, see each on your own people and keep them on a list that works in every scene. A move can be deleted from the list again; scenes that already have it keep it. The files stay on your computer.

## What changed
- `src/SceneMaker/js/move/glb.js`: reads the skeleton and the moves out of a GLB. It knows Mixamo's bone names and Meshy's own. The body, skin and pictures in the file are not used.
- `move/fit.js`: lays a move on one of our bodies, as the numbers our bodies already move by. So arms stay out of the body, and clothes, hair and head follow as they do in every other move. Feet that stand are held still. A move that ends where it began is joined end to start.
- `move/own.js`: how a move is packed (about 4 KB a second), checked and played.
- `move/play.js`, `pose.js`, `mover.js`: a pose can hold such a move, like a dance: `act: { key: "own", who, name, clip }`. A scene carries its moves whole, so the game and an exported scene need nothing else.
- `page/bring.js`: the file, the card, the list. `strip.js`, `page.js`, `tools.js`, `style.css`: its places on the page.
- `server/makerStore.js`: one more list, `moves`, beside `scenes`, `people` and `parts`.

## Chosen without asking
- While he watches a move, the camera makes room for the card, and a scene with such a move is seen from the front of the room.
- Whoever does the move lets go of the other one and stands clear, on the nearest free floor. The other one stays as they were.
- A file with several moves has none ticked at first. A file with one has it ticked.
- At most 30 seconds a move and 200 MB a file. A longer move keeps its first 30 seconds.
- A move that ends somewhere else (more than about 35 cm away, or turned round) plays once and stays there.
- The line beside the button: "Use moves you made yourself. Meshy's library moves are only for Meshy's own characters."

## Tests
- `move/own.test.js`, new, 9 tests: bad files and their messages, names, a skeleton lying down and in centimetres, the move itself, feet, one that walks away, two who held hands, a scene saved and opened, one that is too long. Its GLB is made by `move/glbForTests.js`; no one else's move is in the repository.
- All of `src/SceneMaker/js/move`, `src/SceneMaker/js/page`, `sceneMoves`, `makerStore`, and the notice, gradients and catalog tests: 159 pass, 0 fail.
- In the browser, the page alone: two bad files and one too big (the scene stays untouched), cancel, add, add from the list for the other person, delete, bring back, undo.
- With the owner's own file (not in the repository): in "Talking" and "A person stands relaxed" the feet move less than 1 mm, on him and on her.
- Not run: the full suite, the build, and the editor inside the running game with its server.
- AI requests: nothing here is sent. The story is told a move's name and its line, as before.

## Players see
Notice `2026-12-your-own-moves`, a plain card.

## Open
- The mouth doesn't move in a talking move: files like these have no face in them.
- How high the chin is comes from the file. In "A person stands relaxed" she holds it a little high, as she does in Meshy.
- Fingers bend all together, not one by one, as our hands do.
- A move that uses a chair or a wall doesn't know ours: it is played on free floor.
- On a phone the card takes the upper half, and heads can be under it while a move is watched. After adding, all is in view.
- "Mirror" doesn't mirror such a move.
