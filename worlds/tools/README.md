# Scripts for playing the new worlds in the built game

As they were used, so mind the paths: they expect builds in `/tmp/r/old` and `/tmp/r/new`, saves and pictures in `/tmp/play`, and the play browser of `scripts/space-age/play/` on port 4600 with `helpers.js`. Not tried again since they were copied here. They read and write nothing outside the machine.

- `in-the-game/`: the Moon and planets. `serve.sh` starts a build, `go.sh` opens a save and stands in the ship, `out.sh` gets out and walks, `mine.sh` cuts ore, `round.sh` looks about, `jump.mjs` and `room.mjs` measure stops and memory, `hook.js` counts what the graphics card is given, `dolly.mjs` compares two builds from the same eyes. `planets/` does the same for worlds with air.
- `in-the-city/`: the Liss' city through its station. `liss.mjs <world.json>` puts the player of a test game into the station above the Liss, with money; `go.sh` opens it there; `c1.txt` to `c18.txt` are the steps that were played, one after another (lift, beam, shops, train, club, back).
- `empty-planets/`: `page.sh` builds the page with several planets, `try.mjs` walks on it.
