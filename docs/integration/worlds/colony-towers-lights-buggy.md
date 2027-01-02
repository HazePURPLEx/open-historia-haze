# New colonies: towers, great domes, lights from space, and a buggy one can drive

**2 January 2027 · Claude, "Add colony roads and buildings" · `claude/project-thread-gttijh`.** Rows 3.3 and 3.4 of `SATURDAY.md`, on top of [roads and buildings](colony-roads-and-buildings.md).

> **Changed the same evening:** jj found the large towns too much like the Earth, wanted them cleaned up and joined by roads. The towers, houses and where they stand are new since then: [cities of a red world](colony-mars-cities.md). Where the two differ, that page holds.

## For the owner

In the trial town you can walk up to the parked buggy, press E, and drive it about. Large colonies now have four shapes of towers, 90 to 420 metres high, with gardens on their steps and roofs. Without air the gardens and neighbourhoods lie under glass, with air the town is open streets with trees. At night a colony of any size shows from space: 5,000 people as a point of light, 20 million as a web. The buggy is in the trial one walks in; the large towns and the lights are pictures so far. None of it is in the game yet.

## What changed

- **The buggy** (`colony/trial/drive.js`): gets in, drives, gets out with E; W, S, A, D and Space. Walls, buildings, people and the trial's edge stop it. Nothing can be built on top of it. How it drives is `src/Game/Space/drive/`, **taken over unchanged from `claude/project-thread-3cnyvr`** (without its test and `onMade.js`, which need files this branch doesn't have). Nothing in the game on this branch loads it.
- **Towers** (`colony/grow/towers.js`): `steps`, `round`, `twins`, `slim`, each made at four heights so that storeys are never pulled long. `open` says whether the gardens lie in the open or under glass. The one old tower that stood everywhere is replaced by these.
- **Where they stand** (`colony/grow/towns.js`): the middle of each great dome and some plots of an open town get one in a small park; the large towns have a cluster of high ones. None stands through the glass of a dome.
- **Lights from space** (`shownAs` in `towns.js`): from far off a colony's lights are drawn wider than they are, 3 times, or 6.5 from five million people up, and there is always a point in the middle. Close by everything is as large as it is.

## Tests

- `node --test grow/*.check.js plan/*.check.js` in `colony/`: 20 pass, 0 fail. ESLint on `trial`, `grow` and `drive`: no complaints.
- Played in Chromium: walked to the buggy, got in, up to 15 metres a second, a bend, stopped by the town's wall and at the trial's edge, got out, a building on top of it refused. Then the doors, building, and taking back once more: money and days exact (400,000 credits, 1 March 2094).
- Not tested: a real graphics card, a phone (the buggy has no buttons for driving there, only the left side of the picture as for walking), driving against one of the eleven buildings or over the port's pad, two people near it.
- The full suite (`npm test`) was not run: nothing the game loads has changed. The buggy's own test was not run here, for the reason above.

## Players see

Nothing yet.

## Open

- A town of 20 million is 80 to 130 million triangles whole: fine for a picture, not for the game. It needs plain far shapes first (`new-colonies.md`, "Next", 7).
- The lights have to be put on the game's own globe; the pictures lay them over it afterwards.
- The six-wheeled car and the loader can't be driven: each needs a description of its own (`vehicles.md`), and a look from the owner first.
