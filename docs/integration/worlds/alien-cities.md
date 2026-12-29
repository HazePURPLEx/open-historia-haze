# Cities for the Hurn, the Ouranth and the Ordin

Branch `worlds/alien-cities`, from `claude/project-thread-smw9wf` at `3d3bfc1f7`. Nothing in the game opens these cities yet.

## Where it stands
| City | Folder | State |
| --- | --- | --- |
| Hurn: fortresses cut into a canyon | `src/Game/Space/walk/hold/` | first pictures made, waiting for the owner's yes |
| Ouranth: a dim star half wrapped in an unfinished shell | – | next picture |
| Ordin: one city from pole to pole, lights in perfect lines | – | after that |

## The Hurn's city
One canyon running north to south, about 240 m deep. Five houses hold its ledges, 95 buildings in all; 26 more stand along one street with a channel of molten iron in it. The street ends at the gate of the Great Hold. In front of the city lie a sunken ring and a landing.

- `plan.js`: where everything stands, pure sums. `rock.js`: walls and floor. `parts.js`: buildings. `look.js`: materials (kinds 96 to 105). `many.js`: near and far shapes, chains, smoke, flames. `scene.js`: `createHold`, which answers like `walk/scene.js`.
- It fits the wild canyons of `worlds/home-worlds`: the same list of rock layers, sky, sun and wind. When both are joined, `LAYERS` in `look.js` should be read from `open/canyons.js` instead of standing twice.

## To look at it
`scripts/space-age/walk-test/hold.js` is the test page; it gives `window.shoot({ w, h, ratio, hour, from, to, fov, folk })`.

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
