# Ordinary planets

Branch `worlds/ordinary-planets`, holds `try/editor` at 29c335abc. The owner said yes to the look for all ordinary planets on 2026-12-30. State: built; see "Still to do".

## Why they looked alike

`open/height.js` laid the same hills 2 to 4 km round every landing place, even where nothing is built. So every world without a theme had the same hill, crater and stones, only in another colour.

## What there is now

An ordinary world is one without a theme, that is nobody's home, no giant's moon and not round our Sun. Its kind (`world/worldTypes.js`) says what land is possible, its own name chooses. Nothing is saved.

| Kind | Land |
|---|---|
| Ice | uneven peaks, broken ridges, crevasses, swept blue ice |
| Salt | flat plates with raised rims, low ridges, pools |
| Lava | crater lakes, rivers of lava, lobes with broken walls, glowing cracks |
| Black rock | dark volcanoes, set lava, glowing spires |
| Iron | sharp red peaks |
| Slate | blades and ravines |
| Sea | bays, cliffs and rocks in the water, the sea in sight from the landing place |
| Green | valleys with a stream, outcrops, trees that aren't the Earth's |
| Deserts, copper, layered canyons | table mountains, pillars, canyons, dunes |

- `open/ordinary.js`: `ordinaryOf(place)`, which land, colours and things a world has. `withLand` puts it into the look, for flights and landings alone (`fly/places.js`).
- `open/landforms.js`: the shapes. Each landing place has a landmark on one side (`way`) and clear ground right where one comes down.
- `open/embers.js`, `open/saltpan.js`, `open/glacier.js`: the ground of lava and black rock, salt, and ice. `ownGround.js` chooses.
- `open/scene.js`, `swell`: waves and surf on the sea of such worlds only.
- `walk/scatter.js`: the things that stand about. Three new light models in `public/space-age/wild/`: `darkrock`, `spires`, `icefall`.
- `open/ordinary.test.js`: only the right worlds, no two alike, dry and level landings, sea and lava near by, dry towns, no water over the land.

## Costs and tests

Counted in Chromium without a graphics card, standing on the ground: 1.1 to 1.8 million triangles on most worlds and about 2.1 million in a green wood, where it was 1.2 to 1.5 million before. That is not speed: the real speed is not measured.

Tested: the server's tests (none fails), the tests of `ordinary.test.js`, the linter.

Still to do: the whole suite on the final state, compile times of the final grounds in Windows' own compiler on a quiet machine (an earlier state took 0.5 to 0.7 s), a landing in the built game, the pull request. Not tested: a real graphics card, a phone, a settlers' town looked at on such a world.

## Traps

- Landing places keep their number, names, ids and uses: only the land round them is new.
- Don't read `ordinary.js` from `world/worldLook.js`: that pulls 470 files into the view of a world from space and breaks `world/turning.test.js`.
- Dark splinters in the sky of a picture: the camera was set down inside a large stone. The walker himself is kept out of it (tried from eight sides).
- `spires` needs `skin` 0.0045 in `light.py`, or its far shapes stay as heavy as the near one.
- Compile times taken while other things run come out several times too high.

## Not asked for

Tells the AI: none.
Blocks or limits: nobody walks through the big rocks, the pieces of ice and the trunks of the new trees (`solid` in `walk/scatter.js`).

Added beyond "assets": land of its own in place of the shared hills, new ground for ice, salt, lava and black rock, waves on the seas of these worlds, loose stones in the planet's own colour, and trees from other worlds on green ones.
