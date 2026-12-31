# The insides of the Liss' city: state, what is next, and how to go on

Branch `claude/project-thread-mfzfm4`, on top of the city (`claude/project-thread-7gh6fi`). No pull request: all worlds change in one update.

## Done
- **Food shop and clothes shop**, furnished, lit, with floating goods; walls, counters and tables stop whoever walks.
- **The train**: two carriages (`car0` with a nose, `car1`), one looks into and through them. Within about 28 m the real one is drawn, farther off a simple shape (`kitCanal.js`, `train`).
- **Furnished rooms** behind all windows upstairs and in the towers: eight rooms, turned round and lit differently, each lies deep behind its pane.
- New arcade columns, and the street's furniture (`src/Game/Space/made/street.js`): benches, lamps, lanterns, the halt's sign, the teleporter.
- **The weapon shop** (`inside/arms.py`, file `arms`): a hall as wide as a house. It stands in the city's branch, and waits for the owner's yes to its pictures. The real weapons hang in it (`ARMS_SHOWN` in `doings/liss/rooms.js`, `showArms.js`). The old room can be had back from the commit before.

## Next, in this order
2. **Restaurant, then the club**, the way the weapon shop was made: a `HALLS` entry shaped in the house's own measures, `halls` in `worlds/liss-city.js`, and `build` in `doings/liss/doings.js` without a `solid` of its own. Keep every place in `doings/liss/venues.js`, `city.js` and `solid.js`, or move both together. The club's lights move with the music: those (rings, rays, floor, wall of water) stay in `doings/liss/rooms.js`; only what stands still is shaped beforehand.
2b. **Bought straight from the display** in the food shop and the clothes shop: `wares: [{ id, at, size }]` (see city-life.md) for what lies there, with new goods for `cityGoods.js`.
3. **Train**: passengers (real near by, simple far off) and doors that slide open while it stands. `made.aboard` and the older carriage room in `doings/` can go: the carriage carries its own inside (floor 1.02 over the rail's points, free to walk x ±0.95, z ±8.9, doors at z -6, 0, 6).
4. **The other houses along the street**: medicine, ship parts, a tea bar with seats; the clothes shop at the first houses of the east bank.
5. Flower beds and soil; fewer triangles.

## Not tested
A real graphics card, how smooth it runs, daylight, low and medium graphics, a phone, Windows.

## How a shop is made
All in `scripts/space-age/made-worlds/inside/`. Needs `pip install bpy numpy pillow`.
- `clay.py` shapes (sheets, turned things, tubes, boxes), `parts.py` holds goods and furniture, `art.py` paints the one sheet of pictures, `liss.py` has the shops (`SHOPS`), `train.py` the carriages, `rooms.py` the rooms behind windows.
- A quick look with a ray tracer: `python bake.py liss food <folder> --samples 24 --look out.png "0,1.7,-3" "0,1.4,6" --fov 70`
- Lay the light in: `python bake.py liss food <folder> --samples 40` (2 to 5 minutes). It is finished when the line with "MB" comes; only then copy `food.bin`, `food-light.webp`, `food-round.webp`, `food-seen.webp`, `food-whole.webp` to `public/space-age/made/inside/liss/`. (What moves, as the carriages, has no `seen` and `whole`.)
- The rooms: `python rooms.py <folder>` (all, about 3 minutes) or `python rooms.py <folder> 0` (one). Copy `rooms.webp` to the same place.
- Look at one shop in the game's own way, in seconds: `node scripts/space-age/made-worlds/inside/shoot.mjs <folder> <shop>`; in the whole city: `node scripts/space-age/made-worlds/shoot.mjs <folder> <views.json> '<names>'`.

- A hall (`arms.py` `HALLS`): `sheet` is how large its picture of light is (2048), `box` its walls for what smooth things mirror and `near` until where it is seen. It has no panes. Its light takes about 6 minutes.

## How it is shown
- `src/Game/Space/made/inside/insides.js`: whole within 18 m, the real front and a flat pane with depth to 44 m, one pane to 270 m. No lamps or shadows of its own.
- `inside/stops.js`: what stops whoever walks (`SHOP_SOLIDS`: x, z, r as placed). A new shop needs its list there.
- `furnished.js` loads the rooms, `fine.js` (`furnished`) looks into them; only with medium and maximum graphics.
- Which house has which shop: `SHOPS` in `worlds/liss-city.js`; carriages: `insides.cars`; rooms: `insides.rooms`.

## Another people
It needs its own `<people>.py` with `SHOPS` and `build(name)`, its own painted sheet, and rooms of its own; `bake.py <people> …` and the folder in its world's `insides` do the rest. Keep its own shapes and colours: the Liss are white, gold, turquoise and dark glass with soft curves.

## Traps
- Never copy baked files while the bake still runs.
- A light that lies close to a wall draws rags on it: use the material `line` in place of `glow`.
- A bent ring that isn't flat can twist: give `tube(..., about=<its middle>)`.
- Smooth things with many points need `evened(..., 10)` (carriages have it: `apart`).
- Everything must be loaded in `ready()`, before he walks.
