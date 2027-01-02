# The worlds: a trial street of the Ordin

**2 January 2027 · the thread "Build the Ordin street" · branch `claude/project-thread-h3qfo8`.** Built on `claude/project-thread-sd66se` `e0e0edb4f`. Nothing is joined, and nothing in the game opens it yet.

Second version, after the owner's words of 2 January, 16:06 to 16:08 (needs improvement; bland surfaces; clipping).

## Third version, one corner first
After the owner's words of 2 January, 17:51 (streets look "super basic", more and better detail like the Liss city). ONE corner is made anew, to be judged before the rest of the street follows: the first seven bays of the armoury, its counter, the roof edge over it, the wall before it, the ground. Everything else is the second version.

Changed without being asked:
- **The silver soldier is gone from this street.** In his place stands the owner's own "Steel Sentinel", made black, in the whole street, not only in the corner. His orange marks are taken out.
- The racks hold the owner's own two Ordin rifles (4 and 14).
- The Keeper behind this counter has the Hosts' face, dark lenses and round plates instead of ears. The other Keepers keep their plain mask.
- The signs are in an invented script without meaning.
- The ground of the whole street got the grain of real granite.

How it is made:
- `scripts/space-age/ordin/corner/`: `model.py` and `shapes.py` the shapes with rounded edges, `keeper.py` the Keeper (his coat is cloth that fell over him in Blender), `soldier.py` the Sentinel (four finenesses, three poses), `rifles.mjs` the rifles, `bake.py` works out light and soft shade in Blender's Cycles and packs it all. `bake.py <tmp> light 24 4096` takes about 20 minutes on four cores. Blender comes by `pip install bpy`.
- `src/Game/Space/made/street/ordinCorner.js` draws it: photographed surfaces (`real.js`, made by the Hurn street's thread, CC0), worn edges, smudges and runs of water, and two mirrors taken once in the running street.
- `real.js` and `public/space-age/made/real/` are taken over unchanged from `claude/project-thread-s7558d` `c4e16ee8b`.

## For the owner
One street of the Ordin in the rain, made with the Fate Engine after target pictures 3 and 1. The same trial page as before, now with a fourth place, "At the armoury". New: brushed steel, cast stone and black glass in place of plain grey; the tram, armoury, bridges, galleries and the tree built anew; Hosts and Keepers, who walk, wait, ride the tram and serve at the counter; a day that is clearly brighter than dusk and night.

### Not asked for, please look at these first
- Hosts (pale clothes, a calm white human face) and Keepers (dark coat, smooth mask) are drawn for this street after the target pictures. The Hosts all share one face: the shape of the scene maker's own adult head, no photograph, no real person. They say nothing and can't be spoken to.
- Those who walk step aside for you. Those who stand are walked round.
- Soldiers walk in files of four, in step, on one long round.
- The street is 1.6 metres narrower, and far towers close the view.
- It always rains, and the lamps burn by day too. The walk ends at a line of low posts.
- Nothing says what the tree is for.

## What changed
- `src/Game/Space/made/street/ordin.js`: `openOrdin(...)`. It takes what `createMade` takes, without `say`, and gives the same back. `folk: false` leaves everybody out (it was called `soldiers`).
- `ordinPlan.js` where everything and everybody stands, `ordinSay.js` the description, `ordinKit.js` the shapes, `ordinSkin.js` the surfaces (new), `ordinFolk.js` Hosts and Keepers (new), `ordinWet.js`, `ordinGlass.js`, `ordinTree.js`, `ordinSoldiers.js`.
- `public/space-age/made/street/ordin/host-head.bin` (173 KB), made by `scripts/space-age/ordin/bakeHead.mjs`.
- `scripts/space-age/ordin/`: `shoot.mjs` takes the pictures, `tryBuild.mjs` makes the trial page, `clips.mjs` looks for clipping (new).
- No shared file was touched.

## Clipping, measured
`clips.mjs` walks over the whole street, not only what is seen from the three places:
- Flat sides lying on each other in one plane, which flicker: 1,946 found, 0 left.
- Bodies cut by anything, standing or anywhere on their way: 8 found, 0 left. Before that, by eye: armour cut by the window's posts, soldiers standing in the counter.
- Who comes nearest to whom in twenty minutes: nobody nearer than half a metre.
`ordin.test.js` asks for the same each time. Not measured: shapes of the street that run through each other on purpose, such as a rail in its post, and soldiers brushing one another.

## Row for `made/join/`
`ordin-street`: open with `openOrdin` from `made/street/ordin.js`; he stands at `PLACES.street` of `ordinPlan.js`.

## For the engine (section 5 of MASTER.md)
- Polished ground that mirrors true. Now a material of its own that reads the engine's water mirror.
- Rain that stops at roofs.
- Clear glass for any upright pane (`panes` knows domes and covered ways only).
- The mirror leaves out every shape whose farthest distance is 700 metres or less, without saying so. The kit here therefore names 720.

## Tests
- `made/*.test.js` and `made/street/*.test.js`, with the Fate Engine `094ec09c2` merged in: 320 of 320. eslint: clean. The full suite was not run.
- On the trial page: 120 walks of 20 seconds at a run: nobody stuck, below the ground or past a wall. Low, medium and maximum graphics looked at.
- AI requests: unchanged, nothing here speaks to the AI.

### Speed, same machine, maximum graphics
| | triangles | pieces | programs |
|---|---|---|---|
| Liss canal street at dusk, no people, one view | 10.1 million | 162 | 25 |
| Ordin street with the new corner and everybody (97) | 3.9 to 4.1 million | 138 to 154 | 24 |

Pictures a second were not measured: there is no graphics card here (goal: never under 90). To watch on the owner's PC: the ground looks the mirror up fifteen times for each point, and the steel works out its own reflections.

## Players see
Nothing yet. No update notice.

## Open
- The rest of the street in the corner's way, once the owner likes it.
- The picture's big faces close to the front, drops on cloth and skin, and bridges over the square.
- The tram stands still. On low graphics the ground is matt: the engine has no mirror there.
- Ouranth's thread has made a hook for a street's own surfaces in the shared engine (`claude/project-thread-nvq2ja` `a34bf9a9c`). This street doesn't need it, but whoever joins both may prefer one way.
