# The world of hot springs (Procyon IV)

Branch `worlds/hot-springs`, from `try/editor`, with `claude/project-thread-smw9wf` merged in. The owner has approved the look: ivory stone in steps, turquoise pools with amber rims, steam.

## Done
- **Its maps:** `scripts/space-age/springs/bake.py` writes `public/space/worlds/springs/` (about 20 seconds). The stone is darker there than on foot, because the map and the ship both brighten it.
- **The pools:** `src/Game/Space/open/springs.js` cuts the land into basins, one level each, the same from the air down to one's feet. `open/height.js` builds them into the ground, `walk/springs.js` is the look of the stone and the water, `walk/steam.js` the steam.
- **Round a city:** `walk/springLand.js` lays the same pools into the land one walks out into, fine round him, drawn further off.
- **Words and places:** `runtime/space/age/springsWorld.js`. Its places were chosen by reading the map: dry, steep, many pools within 450 metres.
- **Notice:** a page in `2027-01-glass-world`, where new worlds are gathered.

## Next
- Nothing open here. New worlds: a picture first.

## Traps
- `bog` in a world's theme switches on swamp things in many files, so the springs have a key of their own, `springs`.
- The points of the land round a city lie on other lines east to west than north to south (`MIDDLE` in `ground/land.js`). `springLand.js` reads both. `bogLand.js` is given only the first and reads its coarse land beside the place, which can show as a step at the edge of the fine patch.
- `walk/springs.js` changes the text of `walk/groundLook.js` by exact words. Whoever changes that file should run a landing here and look at a town here.
- Sampling the land is dear (about 15 millionths of a second a point), so what was found stays kept: `poolAt` by cell, `springLand.js` by point.
