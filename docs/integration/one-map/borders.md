# Borders that broke off (B-491)

By Claude F, 26 December. Branch `map/borders`, from `regions/europe` `ba84e9101`. [Before and after: Austria, Afghanistan](borders.webp).

**What was wrong:** 23 borders were in the map's shapes twice, once for each neighbour, with a gap of nothing to 170 metres between them. The map took each for a coast: no line there, and it didn't know the two were neighbours. Austria showed it most; Afghanistan, Macedonia, Croatia with Hungary, Syria with Turkey and Belize with Guatemala had it too.

**Now:** each is there once. `scripts/maps/close-gaps.mjs` does it, and `build-province-shapes.mjs` calls it, so a map made again has it right. `public/maps/fate-provinces.json` is done anew with it: 21 areas have another line on one side, every outline still closes, and no area is more than 10 square km bigger or smaller.

**The same as before:** who holds what, the regions, saves, his AI. Lakes and seas are left alone.

**Checked:** the near tests for the map, the regions and the wars, with a new one; the pictures. **Not checked:** the game itself, a war along one of these borders.
