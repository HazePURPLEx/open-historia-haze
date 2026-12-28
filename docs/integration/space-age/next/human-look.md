# How human places look

Written 28 December 2026 by the thread "Make humanity look amazing". One look for everything human: white and grey plates, orange marks, blue light, and all of it used: worn, stained and lived in. Looks only. No rule, no number and nothing the AI is told belongs to it.

## The files, all in `src/Game/Space/human/`

- `surfaces.js`: seven photographed surfaces (colour, how they lie, how dull they are) that load once, 2.8 MB, and lie under the kinds of `walk/stuff.js`. Until they are there everything is drawn as it was before. `scripts/space-age/human/surfaces.mjs` makes them.
- `homeRooms.js`: the rooms behind the windows of homes, worked out in the shader for each dot of the pane. They cost no shapes.
- `furnish.js`: goes round the houses of `walk/city.js` and gives them doors, sills, frames, pipes, cables, signs and lamps, and says what stands before them. The same city is furnished the same way each time (`hash`). It leaves out the night quarter, the garden and the estates. The lamps over the doors go to `talk/night.js` with those of the streets.
- `pad.js`: the same for a landing field: the tower's door, ladder, gallery and roof, the two houses, containers, fuel tanks, cargo and rovers. Nothing stands nearer than 43 metres to the middle, so ships have the room they had.
- `things.js`: draws what stands about out of `public/space-age/parts/` (`parts/parts.js` reads it), only near him, and gives `walk/solid.js` its outlines, so one can't walk through a crate.
- `rover.js`: the parked rover, 5.4 metres long. It can't be driven yet.

`scripts/space-age/walk-test/shots.json` has the pictures to look at: `human-door`, `human-rover`, `human-close`, `night-door`, `night-rover`, and `pad-tower`, `pad-house`, `pad-cargo`, `pad-foot`, `pad-tanks` for the landing field.

## What the pictures and things are made from

All from Poly Haven (polyhaven.com), CC0: free for any use, no naming needed. Named all the same:

| Used for | Theirs | By |
|---|---|---|
| Printed walls | Concrete Layers 02 | Rob Tuytel |
| Plastered walls | Painted Plaster Wall | Amal Kumar |
| Plates | Blue Metal Plate | Rob Tuytel |
| Paving | Concrete Pavement | Charlotte Baglioni |
| Floors | Hangar Concrete Floor | Dimitrios Savva |
| Cast concrete | Concrete Wall 008 | Dario Barresi, Charlotte Baglioni |
| Lawns | Leafy Grass | Charlotte Baglioni |
| Utility box | Utility Box 02 | James Ray Cock |
| Bin bag | Trashbag | Benny Weimer |
| Crate | Plastic Crate 02 | Fabi_G |
| Bin | Industrial Plastic Container | Galo Benivegna |
| Barrel | Barrel 02 | Jorge Camacho |
| Box | Wooden Crate 02 | James Ray Cock, Jurita Burger |
| Hand truck | Hand Truck | Mutanzom3D |
| Planter | Planter Box 01 | James Ray Cock |
| Manhole | Water Manhole Cover | Raunox |
| Gas bottle | Propane Tank | Slinc |
| Power box | Power Box 01 | Rico Cilliers, Yann Kervran |
| Pot plant | Potted Plant 04 | James Ray Cock |
| Air unit | Exterior Aircon Unit | Monsta3D |
| Camera | Security Camera 01 | Alexander Otterbeck, Yann Kervran |
