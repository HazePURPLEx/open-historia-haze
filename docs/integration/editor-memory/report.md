# The scene editor's memory and speed

**2026-12-27 · branch `claude/project-thread-si97ir`, joined with `try/editor` `60d88ef66`.** First on the list for a more stable editor.

## For the owner
The scene editor can now be used for as long as you like without its memory growing. "Surprise me" takes about half the time it did. Everybody looks the same as before. Somebody new also stands right at once: until now they could stand with their knees bent till you changed something.

## What grew, and why it was slow
- Every garment and every mixed face ever shown was kept, with its pictures. It would only have levelled off once the whole wardrobe had been seen.
- Each head left four small pictures behind on the graphics card when it was taken away.
- A new person was shaped several times over: with the last one's head, for their face, for their own head and for their heels.
- Mixing a face stopped the page for a third of a second or more.
- Without a graphics card, most of a press was drawing: the camera's glide took as many pictures as on a fast machine, and the finest picture was drawn while the new person was still on the way.

## What changed
- `people/spare.js`, `people.js`: 16 garments and 2 heads that nobody wears are kept, the ones used last. What is worn, or about to be, is never dropped. Something dropped is fetched again when it is next wanted.
- `people/mixing.js`, `mixing-worker.js`, `mixed.js`: faces are mixed in a worker, twice as fast, with the same numbers. It keeps the files of the last 6 heads. Without a worker the page does it, as before.
- `people.js`, `page.js`: somebody new is shaped once.
- `heads.js`: a head gives all its pictures back.
- `page.js`: where pictures are slow, the camera arrives in its own time in fewer of them, and the finest picture waits for whoever is coming.
- `move/mover.js`: the pose is laid out with the new person's own legs. Before, it used the last person's until the next change.

## Measured
All here, without a graphics card, before and after on the same machine.

| | Before | After |
|---|---|---|
| Memory after 10 / 24 people | 447 / 583 MB | 323 / 311 MB |
| Pictures on the graphics card after 10 / 24 | 123 / 209 | 73 / 78 |
| A press, all of it (mean of 5) | 6.4 s | 3.1 s |
| A press with the drawing left out (mean; 6 presses before, 8 after) | 2.0 s | 1.35 s |
| Of that, the page itself at work | 1.25 s | 0.69 s |
| The longest stop in a press (mean) | 0.92 s | 0.50 s |

On a PC with a graphics card, expect something nearer the lower rows: about a third off the wait, and stops about half as long.

**The same looks:** nine people (six women with Meshy heads, three men with our own face) drawn by the old and the new version, two pictures each: identical to the pixel, once both had been posed a second time (because of the knees). The shapes are the same too, but for two bone weights of 225,868 on two of the heads, off by 1 in 255.

## The soak test
`node tools/scene-maker-speed/soak.mjs` (about a minute and a half; it needs Playwright). 24 people one after another, always the same ones, with undo and redo, saving, and two scenes in the old form opened in between. It ends with 1 if memory, pictures or shapes grow after the tenth, if something undone, saved or opened isn't what it was, or if the page reports an error. The new version passes. The old one fails, on memory and on pictures. Give it another folder to test another copy of the game.

## Tests
- All tests of `js/people`, `js/page`, `js/stage`, `js/move` and `js/small`: 463 pass, 0 fail, before joining the newest `try/editor`. After it, the soak test, and the tests of the last four folders with five files of `js/people`: 238 pass, 0 fail.
- New: what is given back and when, that a head gives its pictures back, that the faster mixing equals the plain sum, and that somebody new stands right at once (it fails without the mend).
- Vite builds the new worker (tried by itself). Not run: the full suite and the whole build.
- AI requests: none touched. The form of saves: not touched.

## Open
- Not tried on Windows or with a real graphics card, and the new version not in Firefox.
- The first press soon after opening is slower than the rest, as before: the other places are still being made ready.
- Going back to clothes seen more than 16 garments ago fetches them again: a moment from the disk, longer on a slow line.
- What is left of a press is mostly the mixing itself (0.4 to 0.8 s, beside the page). Making the next person ready beforehand would hide it, but would cost memory and work nobody asked for, so I left it.

## Notice line, for whoever writes the shared one
"The scene editor stays quick however long you use it, and "Surprise me" brings somebody new in about half the time."

No visual change, but for the knees.
