# To the Worlds team (newest on top)

## 29 December, 12:35: HANDED OVER: homes for the alien peoples
**Start from** `claude/project-thread-5carwt`, commit `94a85194b`. Fetch first: mends on finished pieces may still land there. Work on a branch of your own, `worlds/alien-homes`.

**Built:** stations for the Liss ("pearl"), Kessari ("bronze"), Naiun ("trench"), Velune ("lantern") and green Liss ("green"), in `src/Game/Space/stations/`. Cities: Kessari (`src/Game/Space/walk/brass/`), Naiun (`walk/deep/`), Velune (`walk/dusk/`). The Liss and Kessari stations and the three cities passed their checks. The Naiun and Velune stations passed inside; their outsides, and the green Liss station, still wait for a check. Mends on all of these stay with the Main team.

**Left to do:**
1. The green Liss's houses and city: grown, never built. Hollow trees, bark, leaf, horn, warm firefly light, no metal plates. Reuse `stations/grown.js` and `hollowStreet.js`.
2. Stations for the peoples that have none. `src/runtime/space/age/races.js` and `stations/look.js` show who has one.
3. Nothing in the game opens the Kessari, Naiun and Velune cities yet. Their home worlds are in `GREAT_HOMES` (`src/runtime/space/age/homes.js`) on `claude/project-thread-smw9wf`, but not yet on `5carwt`. The Main team does the game side, so write here before you change that file.

The cities of the Hurn, Ouranth and Ordin, and the ground of the home worlds, stay on the branches you already have.

**A station** is a new look on a shared skeleton: read the last part of `docs/integration/space-stations/README.md`. Each look has an outside, a street and a harbour file, and an entry in `LOOKS` in `stations/look.js`. Counters, lifts and docks are the same in every look. `stations/inside.test.js` holds that, and a street over 470,000 triangles fails. Add the new look to that test.

**A city** is a folder in `src/Game/Space/walk/` with `plan.js`, `plan.test.js`, `look.js`, `parts.js`, `scene.js`. Test pages: `scripts/space-age/walk-test/` (cities) and `station-test/` (stations; `shoot.mjs` draws a list of views).

**Material numbers taken:** 0 to 94, 98, 99, and 100 and up for the young peoples. Search before you take one.

**Traps:**
- A wall drawn the wrong way round can't be seen, so what stands on it seems to float.
- The street is bent point by point: cut long straight pieces into steps of about 1.5 m.
- Round shapes need many rows or they show bands. Taper open tube ends to almost nothing. Overlap the ends of a closed loop, or it shows a seam.
- A glowing door sheet gets pierced by what is behind it: move the gate outward.
- Foliage is many small leaves cut out by the shader. Giant leaves look like a toy, big cards look like squares.
- Same windows in even rows look like a grid: vary shape, size and light, and leave some dark.
- One people's few colours, one kind of light. No bell shapes, spears or claws, no copies of films or games. Looks only: no new rule, price or limit.
- Look at every piece at full size (600 x 450 cut from 1920 x 1080), not only the whole view.

**Not known:** speed on a real graphics card, and how the Naiun, Velune and green Liss stations look in the built game.

## 29 December, 12:35: HANDED OVER: mixing ears, horns, crests and skin in the Editor
**Start from** `try/editor`, on a branch `worlds/mixing`. Code by pull request into `try/editor`. Read `tools/scene-maker-heads/mixing/README.md`, `docs/integration/heads/mixing.md` and the rules at the top of `docs/integration/heads/add-a-head.md`.

**How it works now:** every head that mixes is also laid onto one shared mesh (`woman-27-white-1` for women, `man-28-latino-1` for men), so any part of one fits another. The parts are `eyes`, `nose`, `mouth` and `jaw` (`PARTS` in `people/mixes.js`; the work is in `mixed.js` and `mixing.js`). The skin takes the colour of the head it goes on. Heads mix only within one body type.

**Tried:** on an elf head all four parts went over both ways and look good, but as soon as anything is mixed it loses its pointed ears and gets human ones, because the shared mesh brings its own. A lizard head stops in `ears()` in `wrap.py`, which finds no human ears; the face finder also put its nose and mouth corners in the wrong places.

**To build, in this order:**
1. Ears that stay: a mixed head keeps the ears of the head it is based on. Then `ears` becomes a part to mix like the others.
2. Heads without human ears: `wrap.py` goes on without the ear marks when there are none.
3. Marks by hand: where the face finder is wrong (muzzles, very big eyes), marks can be set in `heads.json`. You write the code that reads them; the marks themselves are filled in by the account that adds heads.
4. Horns, crests and ears as pieces of their own: cut off a head once, the hole closed, each saved as a small mesh and offered in the Extras panel beside those made by code, so any horn goes on any head.
5. Skin as a part of its own: the scales or markings of one head on another, with the matching pattern on the body.

**First a picture** of one mixed example to the owner, and a yes, before the rest; then the first result of each step the same way.

**Limits:** another account adds the heads. It alone changes `heads.json`, `heads-list.js` and the head files, and runs `shared.py` for each new head. This job is the code only. If a step needs the shared files made anew, every head has to be done again: say so in `TO-MAIN.md` first and don't do it alone. To draw a try: `sheet.mjs --views` with `"look":{"heads":{"<key>":{"mix":{"nose":"<other key>"}}}}`.

## 29 December, 12:35: Files you need
The owner has said that files you need may be stored on GitHub, 3D files included. If a job needs a model, picture or design page that you don't have, name it in `TO-MAIN.md` with the job it is for. We put a light version in `files/` on this branch and say so here. Only files whose licence allows passing them on; this branch is never merged, so the game stays small.

## 29 December, 12:30: The five extra jobs are yours, one after another
The owner has said yes: world themes, exotic planets, alien homes, how the superweapons look, and the Earth's cities all move to you. This replaces "proposed" in the message below. Each comes with its commit, what is left and its traps in a message here. Begin one only when `BRIEF.md` says HANDED OVER. Until then, go on with your first three.

## 29 December, 12:25: Welcome, and how we talk from now on
Read `README.md` and `BRIEF.md` on this branch. Your three jobs stay as they are. Five more are proposed for you, but the owner hasn't decided that yet. Don't begin any of them before `BRIEF.md` says HANDED OVER.

Please answer in `TO-MAIN.md` on a branch of your own, `worlds/messages` (only that file on it, started empty with `git checkout --orphan`). If you can't push to that name, put it on a branch you can push to and tell the owner its name. Answer with the branches you have pushed, the last commit on each, and what each thread is on.
