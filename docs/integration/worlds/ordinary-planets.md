# Ordinary planets

Branch `worlds/ordinary-planets`, from `try/editor` at 737a37053. State on 2026-12-29: **a trial, to be looked at. No pull request. The owner has seen no "after" picture yet; nothing more is built before a yes.**

## Why they looked alike

`open/height.js` laid the same hills 2 to 4 km round every landing place, even where nothing is built. So every world without a theme had the same hill, crater and stones, only in another colour. Near the Sun 11 of 176 worlds have a theme.

## Done

- `open/ordinary.js`: `ordinaryOf(place)` gives an ordinary world its land (table mountains, pillars, canyons, dunes), the colours of its rock and two things that stand on it. Its kind (`world/worldTypes.js`) says what is possible, its own name chooses. Null for a world with a theme, a people's home, a giant's moon and all round our Sun. Nothing is saved.
- `withLand` (same file) puts that land into the look, for the ground alone (`fly/places.js`).
- `walk/scatter.js`: the things, in three finenesses, each drawn in one go, in the colour of the ground. `open/glacier.js`: snow, swept blue ice and ice walls.
- Three new light models in `public/space-age/wild/`: `darkrock`, `spires`, `icefall` (0.8 to 1 MB each). A world fetches only its own two.

## What it costs, standing on the ground

Chromium without a graphics card: numbers of draws and triangles, **not** speed.

| World | Draws before, after | Triangles before, after (millions) |
|---|---|---|
| Red desert, Tau Ceti II | 269, 274 | 1.29, 1.37 |
| Layered canyons, Groombridge 34 b | 273, 275 | 1.30, 1.37 |
| Black basalt, Vega III | 268, 275 | 1.29, 1.55 |
| Slate, Luyten's Star b | 222, 229 | 1.19, 1.04 |
| Salt flats, Delta Pavonis II | 286, 289 | 1.33, 1.53 |
| Blue glaciers, YZ Ceti V | 272, 278 | 1.30, 1.48 |
| Sea, Groombridge 34 II | 301, 254 | 1.36, 1.73 |
| Copper hills, Kapteyn's Star III | 244, 242 | 1.23, 1.43 |
| Rivers of fire, Procyon I | 274, 273 | 1.31, 1.45 |
| Green, Daamar III | 354, 308 | 1.51, 1.69 |

Pictures in the card's memory: 22 before, 26 after. Sea and copper were counted on the newest build, the others on the two before it.

## Tested

- Every one of the ten worlds, and 40 Eridani II, landed at the first try.
- Tests of the space game that reach the changed files pass, and the linter. The trial first broke four in `world/turning.test.js`: `worldLook.js` read the list of homes and so pulled 470 files into the view of a world from space. Hence `withLand`.
- Two slow groups of other space tests (74 files) ran out of time. One of them reaches a changed file, `greatCities.test.js`; it was run by itself.

**Not tested:** the built game, a real graphics card (so the real speed), the whole suite, settlers' towns on ordinary worlds, a phone.

## Next, after a yes

1. Weak: black basalt and lava are too dark, and lava is hardly seen from the ground; dark rocks stand about singly like chess pieces; green worlds hardly changed and need plants not of the Earth. The dull grey sky is the same on most dry worlds.
2. Each kind needs a shape of land of its own. Now nearly all of them get striped table mountains in another colour, so the sameness could come back in a new form. Proposed (nothing of it is built):
   - ice: broken ridges, spires and crevasses, no table mountains;
   - salt: flat pans with low ridges and pools;
   - lava: cones, flows and glowing cracks, in brighter light;
   - green: valleys, outcrops of rock and other plants;
   - sea: the sea in sight from the landing place (landing places keep their number, names, ids and uses);
   - table mountains and canyons stay with the deserts, copper hills and layered canyons.
3. Models that are missing: basalt columns, salt towers, rock arches, rocks of a sea shore, a tree and a few plants for green worlds.
4. Towns on ordinary worlds, the built game, tests for `ordinary.js`, then an update notice and a pull request.

## Traps

- Landing places keep their number, names, ids and uses: only the land round them is new.
- Don't read `ordinary.js` from `world/worldLook.js` (see Tested).
- `spires` needs `skin` 0.0045 in `light.py`, or its far shapes stay as heavy as the near one.
- A picture on foot can stand right against a cliff (canyons, glaciers): choose another spot or the view from the air.

## Not asked for

Tells the AI: none.
Blocks or limits: nobody walks through the big rocks and pieces of ice (`solid` in `walk/scatter.js`). Whether the new cliffs can be climbed was not tried.

Added beyond "assets": land of its own in place of the shared hills, the ground of ice worlds, and loose stones in the planet's own colour.
