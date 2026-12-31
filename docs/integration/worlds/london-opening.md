# London: the opening scene

State: pictures. Nothing of this is in the game, and nothing in the game was changed. Test page only.

## What it is

The start of the game on foot, in three places with cuts between them: a flat above a shop on Kingsland Road, a stretch of the walk with its shops, and London Bridge at midnight on New Year's Eve, where time stands still.

## Where things are

- `src/Game/Space/london/`: what draws it. `look.js` one shader for everything solid (skins, lamps, rain on it, what it mirrors), `place.js` a place put together (mirrors for the ground and the river, what is seen all round, shadows once while time stands still), `sky.js` night and fireworks, `water.js` the river, `rain.js` drops falling or standing still, splashes, beads, `folk.js` the game's own people in one pose each, `bridge.js` who stands on the bridge.
- `scripts/space-age/london/`: what makes the files. `skins.py` ten materials, `mapped.py` the real town out of the open map, `forms.py` the shapes and how they are saved, `bridge.py` the bridge and what one sees from it, `shots.js` and `shoot.mjs` for pictures.

```bash
python scripts/space-age/london/skins.py <folder>
python scripts/space-age/london/mapped.py <folder>
cd scripts/space-age/london && python bridge.py <folder>
node scripts/space-age/london/shoot.mjs <folder> <pictures> few,ring,rail 1280 720
```

Needs python with numpy, scipy, shapely, mapbox_earcut, mapbox-vector-tile and Pillow.

## To know

- The town comes from OpenStreetMap through OpenFreeMap. Whoever ships it writes "© OpenStreetMap contributors, OpenMapTiles, OpenFreeMap" in the credits.
- The map is of today. What was built after 2015 is left out by hand (`LATER` in `mapped.py`), other changes may have been missed. Heights nobody has written down are guessed.
- The show over the river is an invention: the real one is further up the river, at the big wheel.

## Next

1. The crowd, a bus and a cab on the bridge; close pictures of cloth, rail, paving and ring.
2. The flat, with light worked out beforehand.
3. The walk with its shops.
4. A page to walk it.
5. Cost: triangles, pieces, download; a real graphics card has not been tried.
