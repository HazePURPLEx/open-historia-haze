# Cities for the Hurn, the Ouranth and the Ordin

Branch `worlds/alien-cities`, from `claude/project-thread-smw9wf` at `3d3bfc1f7`. Nothing in the game opens these cities yet.

## Where it stands
| City | Folder | State |
| --- | --- | --- |
| Hurn: fortresses cut into a canyon | `src/Game/Space/walk/hold/` | first pictures made, waiting for the owner's yes |
| Ouranth: a dim star half wrapped in an unfinished shell | `src/Game/Space/walk/shell/` | first pictures made, waiting for the owner's yes |
| Ordin: one city from pole to pole, lights in perfect lines | `src/Game/Space/walk/kept/` | first pictures made, waiting for the owner's yes |

## The Hurn's city
One canyon running north to south, about 240 m deep. Five houses hold its ledges, 95 buildings in all; 26 more stand along one street with a channel of molten iron in it. The street ends at the gate of the Great Hold. In front of the city lie a sunken ring and a landing.

- `plan.js`: where everything stands, pure sums. `rock.js`: walls and floor. `parts.js`: buildings. `look.js`: materials (kinds 200 to 209). `many.js`: near and far shapes, chains, smoke, flames. `scene.js`: `createHold`, which answers like `walk/scene.js`.
- It fits the wild canyons of `worlds/home-worlds`: the same list of rock layers, sky, sun and wind. When both are joined, `LAYERS` in `look.js` should be read from `open/canyons.js` instead of standing twice.

## The Ouranth's city
It stands on the shell's open edge, as on the top of a wall: up is where the next plates were to go. The star lies to the north, half under the horizon, as wide as it is from space (0.4 of the shell, `homesGl.js` look 17), and never moves, so there is no evening. The houses are made like their own bodies and hang over the ground. A way leads through a hall of ribs, between the beds of the sleepers, to the ring in which the one who is awake keeps watch.

- `plan.js`, `parts.js`, `look.js` (materials 210 to 217), `scene.js` (`createShell`) as in `hold/`; `heaven.js` draws star, shell and ribs behind everything. `many.js` is taken from `hold/`.
- The sleepers are `ouranth-far.glb`, held still and drawn many times; the test page hands them over with `asleep(net, skin)`.
- About 3.3 million triangles in 41 calls, from far and in the street.

## The Ordin's city
The world of `p:r235-8:3`. One plan for all of it: squares 144 m apart, and heights that go by one rule (`standsAt`: one step higher for every time a square's number can be halved), so it looks the same from every crossing. Some squares hold cut trees or water. The machines stand at posts, 36 m apart. The only warm light comes from open doors: halls kept ready for builders who never came back.

- `plan.js`, `parts.js`, `look.js` (materials 220 to 226), `scene.js` (`createKept`) as in `hold/`. The ground is one flat sheet; its look says what is water, stone or a line of light.
- What the ground shows is a true picture: the city is drawn first from under the ground, at half the size (`mirror`). A setting for weak computers should leave that out.
- About 5.4 million triangles in 55 calls, half of them for the reflection. The far towers can be made simpler.
- The Ordin's two other worlds (black drums with fire; one great mind) have no city yet.

## To look at it
`scripts/space-age/walk-test/hold.js` and `shell.js` are the test pages; they give `window.shoot({ w, h, ratio, hour, from, to, fov, folk })`.

## Checked
Drawn in Chromium without a graphics card, by day, evening and dusk, with no errors. ESLint is clean. About 4.7 million triangles in 83 calls from far off, 6.5 million in 195 calls in the street.

## Not checked
Speed on a real graphics card, walking through it, the full test suite. There are no tests of its own yet.

## Next, after a yes
1. `plan.test.js`: one can walk the street, the ring, the landing and up to the gate.
2. Fewer triangles in the street; a lighter setting for weak computers.
3. Open it from the game, join it to the wild canyon, an update notice, a pull request.

## Traps
- `hour` in `shoot` only counts in the first shot of a page: take evening pictures in a page of their own.
- The canyon has two shadows, one near and one for all of it. The second light has no brightness of its own; `look.js` swaps them in the light's sums.
- In three.js r188 the surface colour in the light's sums is `material.diffuseContribution`.
- `Math.cos` just over a quarter turn is below zero, and a power of that is no number: keep the `Math.max(0, …)` in `tusks`.
