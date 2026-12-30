# The memory of a colony

Branch `worlds/lighter-colonies`. A landing at a colony held about 960 MB of numbers in the program, whichever planet it is on. Now about 600.

## Why
three.js holds every shape a second time beside the graphics card, for as long as it lives. The houses and the things that stand about were some 430 MB of that.

## What was done
- `src/Game/Space/walk/letGo.js`: once the card has a shape, its numbers are let go, all but those named in `keep`.
- **Houses** (`walk/scene.js`): where the walls stand is kept, since shots (`arms/fight.js`) and walking (`walk/solid.js`) ask for it. Of what each point is made only its kind is kept, one byte (`kinds`).
- **Things that stand about** (`human/things.js`): nothing is kept. What stops one there are simple boxes.
- **If the graphics card loses its memory** (a driver that starts anew), the town is built again and the light of the sky with it. Before, that light was missing from then on.

## Traps
- After the first picture `geometry.attributes.normal.array` and the like of a town's shapes are empty. Only `position` and `index` of the houses may be read. `count` stays right.
- `letGo` is only for a shape drawn by one renderer. A shape or picture that several share (`parts/parts.js`, `human/homeRooms.js`, `human/surfaces.js`) would be asked for again by the next one.
- `makeCity` and `makeFurnished` must give the same town for the same city each time (a test looks after it).

## What is left, in MB
The rooms behind windows 85 and the worn surfaces 59 (shared by all renderers), the places of the walls about 90, things further off than are drawn yet about 77 (they go when he comes near), maps of the world 35, photographs of the ground 17, the seat of government's light 30.
How much the graphics card itself holds has not changed.
