# The worlds: a trial street of the Ordin

**2 January 2027 · the thread "Build the Ordin street" · branch `claude/project-thread-h3qfo8`.** Built on `claude/project-thread-sd66se` `e0e0edb4f`. Nothing is joined, and nothing in the game opens it yet.

## For the owner
One street of the Ordin in the rain, made with the Fate Engine after target pictures 3 and 1: black towers, a silver tram one can walk into, an armoury behind one long window, and a square with the tree of light. All of it stands upside down in the wet ground. It has a trial page with three places to stand. Only soldiers are there: the Ordin's civilians have no finished bodies yet.

### Not asked for, please look at these first
- The soldiers are the silver soldier of the older Ordin city, not the black armour of the picture. They march in files of four, in step, on one long round through the street and about the tree. One stands at the counter, and the same body stands in the window as armour. You can walk through those that march; they don't stop you.
- It always rains, and the lamps burn by day too.
- The tree's crown leans, and its leaves always drift the same way, like the rain.
- The walk ends at a line of low posts, about 60 metres up the street. What lies beyond is only to look at.
- Nothing says what the tree is for.

## What changed
- `src/Game/Space/made/street/ordin.js`: `openOrdin(...)`. It takes what `createMade` takes, without `say`, and gives the same back. `soldiers: false` leaves them out.
- `ordinPlan.js` where everything stands, `ordinSay.js` the description, `ordinKit.js` the shapes, `ordinWet.js` the ground and the rain, `ordinGlass.js`, `ordinTree.js`, `ordinSoldiers.js`.
- `scripts/space-age/ordin/`: `shoot.mjs` takes the pictures, `tryBuild.mjs` makes the trial page.
- No shared file was touched. The description lies in `street/` and not in `worlds/`: the tests there only know shapes of the shared kit.

## Row for `made/join/`
`ordin-street`: open with `openOrdin` from `made/street/ordin.js`; he stands at `PLACES.street` of `ordinPlan.js`.

## For the engine (section 5 of MASTER.md)
- Polished ground that mirrors true. Now a material of its own that reads the engine's water mirror.
- Rain that stops at roofs.
- Clear glass for any upright pane (`panes` knows domes and covered ways only).
- The mirror leaves out every shape whose farthest distance is 700 metres or less, without saying so. The kit here therefore names 720.

## Tests
- `street/ordin.test.js`: 4 of 4. `city.test.js`, `hours.test.js`: all pass. eslint: clean.
- `made.test.js` (run in parts), `kinds`, `tops`, `prepare` and `plainer`: all pass. `stops.test.js` and `drawn.test.js` started but their results weren't seen; the full suite was not run. No file they test was changed.
- Walk test on the trial page: 120 walks of 20 seconds at a run: nobody stuck, nobody below the ground or past a wall.
- AI requests: unchanged, nothing here speaks to the AI.

### Speed, same machine, maximum graphics
| | triangles | pieces | programs |
|---|---|---|---|
| Liss canal street at dusk, no people, one view | 10.1 million | 162 | 25 |
| Ordin street, with soldiers | 1.1 million | 117 | 23 |

Pictures a second were not measured: there is no graphics card here. The ground looks the mirror up fifteen times for each point and there are 9,000 threads of rain, so that is what to watch on the owner's PC (goal: never under 90).

## Players see
Nothing yet. No update notice.

## Open
- Hosts and Keepers, whose bodies don't exist yet, also on the bridges and galleries, and a clerk behind the counter.
- The tram stands still.
- On low graphics the ground is matt: the engine has no mirror there. On medium a few thin far lights break into dots.
- There is room left for a ship over the street; none is there.
