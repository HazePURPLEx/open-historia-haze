**Do not include unrequested features, debug hotkeys, easter eggs, hardcoded bypasses, or undocumented logic.**

# Six new superweapons

Branch `worlds/superweapon-looks`. The owner picked **all six** and then approved the full list of their rules, prices and limits word for word (29 December 2026). They are built, and being tried in the built game.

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

- Rules: `runtime/space/age/weapons.js` (`WEAPONS`, `withWork`, `withDrop`, `worked`), the numbers in `runtime/rules/numbers.js` (`n-storm…` to `n-grasp…`), what is swept or eaten in `gone.js` and `record.js`. Tests: `weaponsSix.test.js`.
- Buttons and cards: `weapons/AtWork.jsx`, `Weapons.jsx`, `Picked.jsx`, `mover.js`. Where each hangs over the Earth: `rests` in `onMap.js`.
- The update notice `2026-12-six-superweapons`, with its own look (`updates/themes/SixWeapons.jsx`).

## Where it stands
1. Tried in the built game (Chromium, no graphics card): all six on the map, the picked card, the Sun's card, Storm Crown over Germany, Hush over France, the Grasp carrying Mars's moon, the Scythe on Mars, the notice (also at phone width).
2. Still to try there: Knell, Maw (moons, field, pirates), the Grasp dropping a moon, a movement's war, a skip without Dev mode, from a ship.
3. `claude/project-thread-smw9wf` and `try/editor` are merged in. Then: the whole suite once, that the AI is sent nothing more, and the pull request into `try/editor`, with "Tells the AI:" and "Blocks or limits:" at the top of "Not asked for".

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
- The shadow each weapon throws on itself.
- The Grasp has a movement of its own for carrying a moon off.
- Io and Enceladus are gone in flight too once the Maw has eaten the moons of Jupiter or Saturn.
- "Your last order" says what a strike did, where it said only that the weapon had moved (all superweapons).

## Not tried
A real graphics card, speed, Reduce motion on the map, phones but for the notice.
