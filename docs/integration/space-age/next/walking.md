# Walking in a city of yours (a trial, not in the game)

28 December 2026. Nothing in the game opens this yet. The owner said yes at 17:33 to the first step, the walk as a test page for the owner's PC. A home up there, a partner, meeting people, days while time runs live and any new words for the AI wait for the next yes.

## What there is

`src/Game/Space/walk/` draws a colony at the size of somebody walking through it, out of the same plots and bars as the map of space. A plot is 70 m from its middle to a corner. Every house stands where the map has it, as high as the map has it: `plan.js` uses the sums of `ground/buildings.js` and `ground/land.js`.

| File | What it does |
| --- | --- |
| `plan.js` | What stands where, in metres. Pure, tested. |
| `shapes.js` | Solids, all in one net of points a plot. Each point says what it is made of (`KIND`). |
| `city.js` | Houses, towers, works, farms, the port, streets, domes, the passages between them. |
| `stuff.js` | One material for all that is built. Rooms behind windows are worked out in the shader; nothing stands there. |
| `green.js` | Trees, bushes and grass, set down many times. |
| `air.js` | The sky for how much air there is, and how the distance fades into it. |
| `finish.js` | Soft shade in corners, a little glow, tone. |
| `solid.js` | What stands in his way, worked out from the shapes that are drawn (between 0.3 and 1.85 m up, and the edge of water); where there is air while the domes stand. Pure, tested. |
| `walker.js` | Walking (2 m a second) and running (6), sliding along walls, the shore, slopes too steep to climb. Pure, tested. |
| `scene.js` | `createWalk({ canvas, city, … })`: the land, sun, shadows, sea, stones, and the camera. `follow(x, z)` takes the shadows, the whole trees and the grass along with him, `solid()` gives solid.js, `set({ full })` draws it fuller or lighter at once. |

Nothing is kept in a save and nothing is told to the AI.

## Pictures

```bash
node scripts/space-age/walk-test/shoot.mjs <folder> [names] [first until]
```

`shots.json` holds the pictures: `city22`, `city28`, `city66` (one place, three ages), `in22`, `in28`, `in66` (in the street), and the walk of 2066: `land`, `street`, `park`, `meet`. With `first until` it draws those pictures of the walk, 24 to a second. `SHIPS=<…>/src/Game/Space/fly/ships.js` puts the Kestrel on the pad; it is on the flying branch, `7f4636b06`.

## The test page

```bash
SHIPS=<…>/src/Game/Space/fly/ships.js node scripts/space-age/walk-test/build.mjs <folder>
node scripts/space-age/walk-test/try.mjs <folder> <folder for pictures>
```

`build.mjs` makes a page of its own: pick the year (2022, 2028, 2066) and fuller or lighter drawing, then walk with W, A, S, D, Shift and the mouse; Esc stops. It writes how many pictures a second it draws, and the average and the slowest second of a walk afterwards. `try.mjs` presses the keys and moves the mouse in Chromium. `cast.js` holds the three ages, the ship and the people, who breathe, blink and talk to each other but can't be spoken to. `people.json` lists the scene maker's files those people need; after changing who is there, build with `ALL=1` and run `try.mjs` with `LIST=1`.

In 2022 and 2028 the domes and the passages between them are all there is to walk in; the locks to the outside are shut. In 2066 he starts at his ship and can go anywhere but into deep water, up steep rock or through what is built.

## What it costs

| | 2022 | 2028 | 2066 |
| --- | --- | --- | --- |
| Triangles | 0.9 million | 0.9 million | 1.6 million |
| Shapes in memory | 14 MB | 22 MB | 52 MB |

A person of the scene maker adds about 200,000 triangles. The pictures it is drawn on take about 200 MB at 1920 × 1080 (worked out, not measured), 64 MB of it the shadows. **The speed on a real graphics card isn't known.**

## Traps

- **People away from 0.** `PeopleSkeleton` keeps each bone's turn in the last row of its matrix. Whole heads use three.js's own skinning, which adds that row in, times where the person hangs: at 58 metres from 0 the head is somewhere else. The test page hangs the meshes at 0 (`bindMode = "detached"`). In the scene maker everybody stands near 0, so it never shows.
- The land lies 4 m under the paving in the map's sums. `createLand` lifts it to the city's edge.
- The ship's materials are for space, without shadows or a sky. The test page gives it three.js's own.

- **Leaves shine.** With three.js's own shine a field of grass seen against the Sun turns white. `leafStuff` takes most of it out.

## Not made yet

Going in, people who walk about or can be spoken to, the square's monuments, space suits, evening and night (the lamps are there: `lamps`), other worlds than Mars (it takes their soils; not looked at).
