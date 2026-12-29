# Heads: mixing one that has no human ears

**29 December 2026 · the Worlds team's Claude · `worlds/mixing-heads-without-ears`.** `claude/project-thread-smw9wf` `fdfe6ae6c` and `try/editor` are merged in.

## For the owner
A head with a muzzle, scales or spikes can now be mixed in the Editor like the others: it can wear anybody's ears, nose and mouth, and lend its own face to humans. Its spikes stay on. There is no such head in the Editor's list yet, so nothing changes on screen until the first one is added.

## What changed
- `people/horns.js` (new): sets the horns and spikes of a head back on its skull when its face is put together. The shared mesh is too coarse for them.
- `people/ears.js`: ears on a head that has none take its colours and scales, fewer of them towards the tip. Its own bare side is sewn on as ears are.
- `people/mixed.js`: scales end one by one where they meet smooth skin. A scaly nose, mouth or jaw on a human's skin isn't chalk white. No human nostrils are painted on a head that has others.
- `people/mixes.js`: a head without ears isn't offered for its ears.
- `tools/scene-maker-heads/mixing/`: `horns.py` (new) makes the files of the horns; `marks.py` reads marks set by hand in `heads.json` (`marks`); `wrap.py` lays a muzzle by its own form; `ears.py` cuts the bare side; `shared.py` measures the scales. `many.py` writes `ears: "bare"` and `horns: true`.
- For whoever adds such a head: [the guide](../../../tools/scene-maker-heads/mixing/README.md#a-head-that-isnt-human). How it works: [mixing.md](mixing.md).
- `heads.json` and the shared files are as they were. No head has to be made again.

## Tests
- The scene maker's people and Editor pages: 741 tests, none fails. Nothing outside the scene maker changed, so the rest of the suite was not run again.
- New ones: a head without ears wears another's and is not asked for its own; ears take the skin they go on; scales end one after another; a light scale on human skin; horns go along with the skin under them.
- Human heads come out as before: one laid out again with the old and the new tool was the same to the last number, and so were the pictures of a mixed human face.
- In Chromium, in the Editor run from source, with a lizard head put into the list for the trial only: ears chosen, "Her own", a human's nose, Undo, a human with her eyes. All mixes were looked at from the front, the side and behind.
- AI requests: unchanged. Nothing here touches what is sent.

## Players see
Nothing yet, so there is no update notice. It comes with the first head of this kind.

## Open
- A human's nose or mouth on a scaly head stays smooth. That belongs to the next step, skin as a part of its own.
- Not checked: the built game and the Windows application, a real graphics card, a man's head without ears (only a woman's was there to try), hats over spikes.
