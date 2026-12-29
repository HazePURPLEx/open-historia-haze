# Heads: ears that stay, and ears to choose

**29 December 2026 · the Worlds team's Claude · `worlds/mixing`.** `try/editor` `987e00fad` is merged in.

## For the owner
In the Editor, under Face, a mixed face now keeps the real ears of the head it began with, and "Ears" is a new choice beside Eyes, Nose, Mouth and Jaw. 41 of the 42 heads that mix have ears to give. Signe's are not offered: the skin over her ears stands out, and on another head that shows as a crease. Pointed ears aren't in the list yet; they come with a head that has them.

## What changed
- `people/ears.js` (new): takes the shared mesh's own ears off and sews a head's real ones on, turned and sized to the place, in the colour of the skin there.
- `people/mixes.js`, `mixed.js`, `newcomer.js`, `anyhead.js`: ears as a part. New people and "Surprise me" keep the ears of their head.
- `people/heads.js`: hair is laid behind ears that stand out much further than a human's.
- `page/tools.js`, `page/heads.js`, `style.css`: the choice in the panel. The camera goes to the side for it, and only heads with ears to give are shown.
- `heads-list.js`, rewritten by `many.py`: `ears: true` for the heads that have the files.
- `tools/scene-maker-heads/mixing/ears.py` (new) makes the files, `wrap.py` leaves out a collar that came along with a neck.
- Files: three for each of the 40 heads and two for the shared meshes, about 9.5 MB in all, 0.1 to 0.45 MB for each head, fetched when it is mixed.
- How it works: [mixing.md](mixing.md). What a new head needs: [add-a-head.md](add-a-head.md).

## Tests
- Everything outside the scene maker: 16,948 tests, 27 fail, all of them known: 22 language packs, institution translations, "no secret rules" and the three that look for replaced sentences (`foundPeople`, `rules`, `skipNights`).
- The scene maker: 795 tests, none fails.
- These ran before `987e00fad` was merged in. After it: the Editor page, ears, mixing, new people, notices, no gradients and the word list, 231 tests, none fails; and the ears were chosen once more in the Editor. The built game was not built again.
- In Chromium, in the Editor: ears chosen, taken back with Undo, given back with "Her own", at desktop and phone width.
- In the built game, in a new game: a man given another man's ears, the scene saved, the game loaded again, the ears still there; the update notice on screen.
- Every head's ears looked at from the side and from behind.
- AI requests: unchanged. Nothing here touches what is sent.

## Players see
The first line of the update notice `2026-12-more-new-faces`, and the new choice in the panel. The pictures are with the owner, not in this public repository.

## Open
- The mixing files (`.mix`) of Linnea, Signe and Ylva are made again with the mended `wrap.py`, and each was looked at beside its original, unmixed and mixed: the dark creases under and over the ears are gone. Celeste's own mixing files were good as they were; she only got her ears.
- Not checked: a real graphics card and the speed there, the Windows application, hats on pointed ears.
