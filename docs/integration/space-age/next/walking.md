# Walking in a city of yours (a trial, not in the game)

28 December 2026. Nothing in the game opens this yet. It waits for the owner's yes to the plan "Life on your colonies".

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
| `scene.js` | `createWalk({ canvas, city, … })`: the land, sun, shadows, sea, stones, and the camera. |

Nothing is kept in a save and nothing is told to the AI.

## Pictures

```bash
node scripts/space-age/walk-test/shoot.mjs <folder> [names] [first until]
```

`shots.json` holds the pictures: `city22`, `city28`, `city66` (one place, three ages), `in22`, `in28`, `in66` (in the street), and the walk of 2066: `land`, `street`, `park`, `meet`. With `first until` it draws those pictures of the walk, 24 to a second. `SHIPS=<…>/src/Game/Space/fly/ships.js` puts the Kestrel on the pad; it is on the flying branch, `7f4636b06`.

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

## Not made yet

Walking with the keyboard, walls that stop you, going in, people who move, the square's monuments, space suits, evening and night (the lamps are there: `lamps`), other worlds than Mars (it takes their soils; not looked at).
