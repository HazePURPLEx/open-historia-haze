# How human places look

Written 28 December 2026 by the thread "Make humanity look amazing". One look for everything human: white and grey plates, orange marks, blue light, and all of it used: worn, stained and lived in. Looks only. No rule, no number and nothing the AI is told belongs to it.

## The line: printed from the ground, finished from Earth

Agreed with "Give every world its own theme" on 29 December. Walls are cast from the ground of the place itself: `human/tones.js claysOf` takes their colours from `soilOf(place)`, so a colony on another world gets its own by itself. What came by ship is the same everywhere: white and grey plates, orange marks, thin blue lines of light, cool lamps outside and warm rooms inside. Only what grows is green. No wood and no other painted colours. The world's dust lies along the foot of everything.

## The files, all in `src/Game/Space/human/`

- `surfaces.js`: seven photographed surfaces (colour, how they lie, how dull they are) that load once, 2.8 MB, and lie under the kinds of `walk/stuff.js`. Until they are there everything is drawn as it was before. `scripts/space-age/human/surfaces.mjs` makes them.
- `homeRooms.js`: the rooms behind the windows of homes, worked out in the shader for each dot of the pane. They cost no shapes.
- `furnish.js`: goes round the houses of `walk/city.js` and gives them doors, sills, frames, pipes, cables, signs and lamps, and says what stands before them. The same city is furnished the same way each time (`hash`). It leaves out the night quarter, the garden and the estates. The lamps over the doors go to `talk/night.js` with those of the streets.
- `abroad.js`: what shows that it is another world: a rack with spacesuits or a growing wall before the window beside some doors, two air pipes with a valve and a dial, and one screen with arriving ships in each quarter. `builder.hold(line)` makes a place nobody can stand in without drawing anything.
- Where people stand: `furnish` gives `meets` (by a door, at the screen, two beside the rover), and `talk/spots.js streetSpots` takes the nearest of them first. As many people are about as before.
- `walk/stuff.js`: `mirrors` (0 none, 1 houses and sky, 2 with the ribs of a dome) is what panes show of the street, `dusted` how much of the world's dust lies along walls and paving. Whoever makes a material without them gets neither (stations).
- `tones.js`: the colours of all of it.
- `pad.js`: the same for a landing field: the tower's door, ladder, gallery and roof, the two houses, containers, fuel tanks, cargo and rovers. Nothing stands nearer than 43 metres to the middle, so ships have the room they had.
- `cargo.js`: crates, barrels and cases as people leave them, some on pallets with straps; the small cases are drawn there (`smallCase`, `twoCases`). Its pieces are the sets `cargo` and `gear` of `parts/parts.js`: ten things of the owner's Cargo and Machinery Set, taken out by `scripts/space-age/parts/pick.py`, made light and repainted by `light.py ... cargo`, cut by `make.mjs`. People's places use these, not the olive set `crates`.
- `quarters.js`: the same for the quarters where people work (works, farm, water, power, lab, air, garrison, shipyard, mine, building site, camp). `walk/city.js` keeps the large shapes; this gives gates, pipes, ladders, railings, roofs, lamps, cargo and rovers. A plot has two nets: one seen from far off, and a fine one drawn within `FINE` metres (`scene.js`). It uses the sets `works` and `wall` of `public/space-age/parts/`, which no place used before.
- `crops.js`: where a farm's beds lie (`bedsOf`, for `city.js` and `quarters.js` alike) and what grows in them, planted when he comes within 95 metres.
- `things.js`: draws what stands about out of `public/space-age/parts/` (`parts/parts.js` reads it), only near him, and gives `walk/solid.js` its outlines, so one can't walk through a crate.
- `guns.js`: the gun tower on a landing field and in a garrison, five pieces of the owner's own turret set on each other. It only stands there: it doesn't aim or shoot, and one can't walk through it.
- The robots that go round the streets (`walk/machines.js`) have the body of the owner's own patrol robot, `public/space-age/parts/robots*`. `scripts/space-age/parts/light.py` made it light and white and took its lettering off; until it has loaded, the plain body of `machineShapes.js` is seen.
- `walk/calmShadows.js`: soft edges of shadows without the fine weave three.js puts in them.
- `yards.js`: for the mine and the building site: cut rock, heaps, the frame over a shaft, conveyor bands, a lorry, a crane, scaffolding, wheel tracks. The machines only stand there.
- `firstCamp.js`: the first camp: round huts, the tunnel between them, the ship the first people came in, solar panels. `ground/buildings.js` has the mine, the building site and the camp the same way from above.
- `rover.js`: the parked rover, 5.4 metres long. It can't be driven yet.

`scripts/space-age/walk-test/shots.json` has the pictures to look at: `human-door`, `human-rover`, `human-close`, `night-door`, `night-rover`, and `pad-tower`, `pad-house`, `pad-cargo`, `pad-foot`, `pad-tanks` for the landing field, and `quarter-works` to `quarter-shipyard` for the quarters where people work.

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
| Hand truck | Hand Truck | Mutanzom3D |
| Manhole | Water Manhole Cover | Raunox |
| Gas bottle | Propane Tank | Slinc |
| Power box | Power Box 01 | Rico Cilliers, Yann Kervran |
| Air unit | Exterior Aircon Unit | Monsta3D |
| Camera | Security Camera 01 | Alexander Otterbeck, Yann Kervran |

## Where it stands, 29 December 2026

The street, the landing field, the working quarters, the mine, the building site and the first camp are finished. Paving takes the colour of the world it lies on (`tones.js pavingOf`). Ground light (`thrown` in `walk/scene.js`) keeps faces in the shade readable by day. Still to do: suits, vehicles and rooms, and the owner's finds for them. Launch sites on Earth belong to the globe.
Not measured: the speed on a real graphics card.

## Handed over, 29 December 2026: what is left and what it is meant to be

Everything human has to look as good as the best alien people do: detailed close up, lived in, and all of one kind. Nothing random beside it. The places people live and work in are finished; these are not begun:

1. **Suits.** What people wear outside without air: one family of suits for workers, pilots and guards, white and grey plates over dark cloth, small orange marks, thin blue light. They hang beside some doors already (`abroad.js`), as a shape only.
2. **Vehicles.** The rover (`rover.js`, parked) and the lorry (`yards.js dumper`) set the look. Wanted: a few more that stand about, and light, real wheels up close. Driving isn't part of this.
3. **Rooms.** What the inside of homes, the government building and shops needs to match the streets: `walk/shopRoom.js`, `human/homeRooms.js`.
4. **The owner's own models for humans**: a throne with lions and a crown with an eagle for the hall of whoever rules, evening clothes for a singer, leather for pilots, a police car for Earth's streets. All badges, mottos, number plates and lettering come off the car, and its front must be its own. They are heavy (hundreds of thousands of triangles): `scripts/space-age/parts/light.py`, then `make.mjs`.

**The order that worked:** picture of what is there, build one piece fully, look, mend, then the next. From the test page in half a minute, then once from the built game, close up and from above. The same place must look the same from above (`ground/buildings.js`) as on foot.

**How to look at it**

- `node scripts/space-age/walk-test/shoot.mjs <folder> '<pattern>'` draws the pictures of `shots.json` whose names fit. `quarter-camp`, `quarter-lander`, `quarter-mine`, `quarter-pit`, `quarter-site`, `quarter-crane` stand in a small colony made for this (year 2020 in `cast.js`).
- In the built game: `playing.md`. The camp only stands while a colony has no homes; a building site while something is being built.

**Traps**

- `sheet` and `lathe` show one side only. A thing that looks smooth, dark or hollow is most likely seen from behind: turn the order round.
- `bar` has no ends. A cut end that can be seen needs a small disc.
- Colours come from `claysOf` and `pavingOf`, never typed for one world, or it is wrong on all others.
- What is seen from far off goes to `b`, small things to `f` (within 150 metres). The nearest check on speed is `triangles` in what `shoot.mjs` prints; nobody has measured a real graphics card.
- Nothing may lie outside its plot (`furnish.test.js` looks), and a landing field keeps 43 metres free.
- `open/scene.js` changes lines of `walk/groundLook.js` by their exact words; `open/scene.test.js` catches it.
- Don't build and take pictures at once: the browser dies for want of memory.
- Towers, shops, parks, the government building and the walking robots are made elsewhere; ask before changing `walk/towers.js`, `walk/shop*.js`, `walk/plant.js`, `walk/walkers.js`.

**Not seen by anybody yet:** the patrol robot on the Moon in shade, and the gun towers of a garrison in the built game.
