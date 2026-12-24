# The scene maker by itself

This branch is the maker as it is in the game's test copy on 24 December 2026: the same `js`, `assets`, `style.css` and `CREDITS.md`, with a page of its own to open it on.

- `npm install`, then `node tools/serve.mjs`, then http://127.0.0.1:3300/. Paths in these scripts begin with `/home/claude/maker`: change them to where you are.
- `tools/into-game.sh <game folder>` copies it into the game (`src/SceneMaker`, `public/scene-maker`). Change it here first, then copy it in.
- `tools/shot.mjs` photographs it in headless Chrome.
- `tools/soft-hairline.py` runs once after `fit-hair.py` (below), on his styles: it lays the hair down on the skin at its edge and works out how it thins out there.
- `tools/dump-heads.mjs`, then `tools/fit-hair.py`, lay the 18 hairstyles on the people's heads. They need the hair itself (branch `maker/hair`, `done/`) and the Python beside the people (branch `maker/people`, `work/a1`).
