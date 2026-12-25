The scene maker on a page of its own, with a pretend AI (Claude G, job 6). Ordinary clothed scenes only.
1. Copy `scene-maker-try.html` into the top of a checkout (don't commit it) and run `npx vite --port 5199 --host 127.0.0.1` there. Make the folder `/tmp/maker-try`.
2. `node walk.mjs talk pose,body,clothes`: every button and slider once, each undone. `s1` to `s7`: saving and files, broken files, the pretend AI and typing, dragging and six people, windows of any size (`node s5.mjs 800 560`), storage full and quick presses, the game's server (`GAME=<checkout>`, with `OH_ALLOW_CROSS_ORIGIN=1 OH_DATA_DIR=<an empty folder> PORT=3000 node server/server.js` running).
Playwright is looked for in `/opt/npm-tools/node_modules` (`lib.mjs`, first line).
