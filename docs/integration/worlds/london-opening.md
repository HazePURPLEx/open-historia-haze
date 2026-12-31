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

1. The flat: `prints.py` (all that is printed), `things.py` (things on tables and shelves) and `flat.py` (the room) are written; its light (`light.py`) is being tried for the first time, no picture yet. `look.js` still needs the prints, clear glass and light worked out beforehand.
2. The walk with its shops.
3. A page to walk it: clock at checkpoints, the one-way thought, flash, frozen world.
4. Cost: with 24 people the bridge draws about 17.5 million triangles in all its passes. That is for pictures only: the far people have to become doubles before anybody walks here. A real graphics card has not been tried.
5. A bus and a cab on the bridge.
6. The bridge, third round, people first: raised upper arms swell; the man who jumps has a calm face; the cream coat behind him pokes through his legs as a flat sheet; champagne glasses look grey, not clear; a held-up phone shows a white screen instead of a picture; the thumb is missing from the ring view; the green-tinted tower on the left looks like wallpaper; the shops along the far bank are plain lit boxes.
