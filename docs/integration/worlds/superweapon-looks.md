**Do not include unrequested features, debug hotkeys, easter eggs, hardcoded bypasses, or undocumented logic.**

# Six new superweapons

Branch `worlds/superweapon-looks`. The owner picked **all six** on 29 December 2026. Their rules, prices and limits are put to the owner in one table, which **waits for a yes: no rules code before it**. Nothing here can be built or ordered in the game yet.

| | Key | In the pictures | Beside a ship | What it does when it strikes |
|---|---|---|---|---|
| The Storm Crown | `storm` | 150 km across | 6 km | winds the weather into a cyclone with an eye and two arms |
| The Knell | `knell` | 200 km high | 7.6 km | three waves run through the ground, which stays split |
| The Maw | `maw` | 190 km long | 7 km | pulls a moon to pieces, eats it, lets ships out |
| The Scythe | `scythe` | 210 km long | 7.4 km | burns a trench from one edge of the world to the other |
| The Grasp | `grasp` | 320 km across | 6.8 km | crushes the moon it holds and drops it |
| The Hush | `hush` | 120 km across | 5.6 km | the daylight goes from under it, then every light |

## Built
- Bodies and looks: `src/Game/Space/weapons/look/<key>Body.js` and `<key>.js`, with what they share in `large.js` (plates, and the shadow a weapon throws on itself).
- Strikes: `weapons/actsLarge.js`, and what they do to the ground in `look/overGround.js`. Cameras in `actStage.js`.
- Where they hang and lie: `onMap.js`, `drawNear.js`, `fly/arms.js`, `zoom/zoomView.js`, `runtime/space/shipSizes.js`.
- Card views (`works/real/card.js`, `index.js`) and card pictures (`public/space-age/works/<key>.webp`).

## Next
1. After the owner's yes to the table: `runtime/space/age/weapons.js`, the numbers on the Rules & AI page, orders, `actsBegun`, words, tests, an update notice with a look of its own.
2. See them in the built game: on the map, from a ship, on their cards.
3. Pull request into `try/editor`.

## How to see one
```bash
node scripts/space-age/superweapon-looks/shootGame.mjs <folder> card all
node scripts/space-age/superweapon-looks/shootGame.mjs <folder> act storm,knell 4,9 960 540
node scripts/space-age/superweapon-looks/shootGame.mjs <folder> ship all 1 960 540
node scripts/space-age/superweapon-looks/film.mjs <folder> storm
```
The first pictures the owner chose from are `build.mjs`, `shoot.mjs` and their files in the same folder.

## Traps
- `armour` in `forge.js` has soot past x 1.72 and stains 2.6 to a length, so a body keeps within about 1 either way.
- `#define` in a shader must begin a line.
- The Scythe must stay one-sided: a crescent with both its horns and a tower looks like a religious sign.
- In `createCyclone` the billows must not follow the arms' winding, or they are drawn out into grooves.
- Triangles in thousands, on the map and from a ship: storm 256 and 670, knell 198 and 665, scythe 150 and 486, hush 283 and 794, maw 317 and 730. The Rookery has 143 and 319.

## Added that nobody asked for
The shadow each weapon throws on itself.

## Not tried
A real graphics card, speed, phones, Reduce motion, and any of them in the built game. All pictures were drawn in Chromium without a graphics card, by the game's own code on a test page.
