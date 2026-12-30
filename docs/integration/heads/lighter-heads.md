# Heads: what they have in common is kept once

**30 December 2026 · Claude Code · `worlds/lighter-heads`.** Built on `try/editor` `c8cfc00b6`.

## For the owner
Every new face made out of the ones there are is on the same mesh. More than half of its main file said how that mesh hangs together, the same in each of them, and in a file the game has anyway. Now it is there once. A woman is 0.6 MB lighter, a man 0.46 MB, and nothing about them looks different.

## What changed
- `tools/scene-maker-heads/lighter.py` leaves the triangles (`I`) and the places on the picture (`uv`) out of a `.head.bin` where they are those of `shared.her.bin` or `shared.him.bin`, byte for byte, and writes the name of that file into it (`mesh`). `many.py` does it for all heads each time it runs, so nobody has to think of it. A head on a mesh of its own stays as it is.
- `people/data.js` (`openPack`) and `unpack` in `lids.py` put the two back. Whoever opens a head gets what they always got.
- Thirteen heads that are in the game were on that mesh: the twelve women 205 and 209 to 220, and Clara.

## Size
The thirteen: 7.9 MB less. The new faces that wait: 0.6 MB less for each woman and 0.46 MB for each man, once `many.py` has run over them; for about 120 faces that is some 65 to 70 MB.

The first of them that somebody wears fetches the shared file too (0.9 MB for women, 0.7 for men), once. Mixing fetches that anyway.

## Tests
All 69 heads opened from the old files and from the new ones: every number the same. All tests of heads, mouths, necks, extras, beards, mixing, ears and new people pass, with one new: a head on the shared mesh has its triangles from there, and a copy of its own. Two of them drawn in the game's own scene, with an open mouth: right.

Not run: a build, the full suite, the Windows client.

AI requests: unchanged. Players see nothing of it, so there is no notice.

## For whoever joins new heads
Join this first, or after; then run `python3 tools/scene-maker-heads/many.py` once and commit what it changed. A game without this change can't open a lighter head, so never take the head files alone.

## What else could be saved (not done)
In a new woman of 2.0 MB: what mixing needs is 0.77, her ears for others 0.45, her main file 0.42, all pictures 0.3.
- **The ears** of the women have 20,000 triangles each, those of the new men 2,000, and those look good too. About 0.3 MB less for each woman. It changes the shape a little, so it has to be looked at.
- **What mixing needs** says four times how a part is spread over the rest of the face, much finer than one can see. Coarser steps would save about 0.2 MB for each.
- **Smaller pictures** would save next to nothing.
