# Hair for the scene maker

Hairstyles for the grown-up (adult) characters of a 3D scene maker that is part of a PC game. It is ordinary fashion work: make every style look like it was done by a good hairdresser for a photo shoot. Everything needed is in this folder.

## What is here
- `now.png`: the two new faces with the OLD hair on them. The hair is the weak part: broken-up patches on the crown, frayed edges, ragged hairline.
- `head-her.npz`, `head-him.npz`: the heads (numpy). Metres, Y up, facing +Z, origin at the bottom of the skull. `V` points, `N` normals, `F` triangles of head, neck and shoulders. Landmarks: `eyes` (left, right), `hairline` and `brow` (heights at the middle of the forehead), `earOutL/R`, `earLowL/R`, `chin`, `nose`, `neck`, `spine`.
- `old_strips.webp`: the old picture of eight locks side by side, root at the top. Red = how much hair, green = light and dark, blue = which way it leans, alpha = how deep.
- `old_hair.py`, `old_hairstyles.py`, `old/`: how the old ones were made. Only for reference; start again if that is better.

## What to make
Her: long loose waves, long and straight, soft curtain fringe, shoulder-length blow-dry, sleek bob, high ponytail, low bun with loose strands, half-up, pixie cut, natural curls, box braids.
Him: textured crop, side part, slicked back, medium swept, buzz cut, natural curls, tied back.

Each one:
- hair cards (flat strips of locks) in layers over a smooth base that follows the skull, with a clean, soft hairline of fine baby hairs and no bald patches, holes or stray floating pieces from any side;
- at most 22,000 triangles; nothing inside the skin; long hair lies on the shoulders and back;
- one picture of locks for all of them (`strips.webp`, 2048x2048, the same four channels as the old one).

## What to hand back, in the folder `done/`
- `strips.webp`
- for each style `her-<name>.npz` or `him-<name>.npz` with: `V` (n,3), `N` (n,3) soft normals for shading, `T` (n,3) the way the hair runs, from root to tip, `uv` (n,2) into strips.webp, `F` (m,3), `loose` (n) 0 where it is fixed to the head .. 1 at free tips, `depth` (n) 1 outside .. 0.3 deep inside, `rand` (n) one random number for each lock
- `sheet.png`: every style on its head from the front, three-quarter, side and back, in good light
- `make.py` and anything else needed to run it again

Look at every style from all four sides, and fix what doesn't look like a real salon photo, before calling it done. Only your own work or CC0 sources; name them in `done/SOURCES.md`. Push to this branch, `maker/hair`, with ordinary pushes (never force).
