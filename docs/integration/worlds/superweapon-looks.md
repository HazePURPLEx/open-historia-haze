**Do not include unrequested features, debug hotkeys, easter eggs, hardcoded bypasses, or undocumented logic.**

# Six new superweapons: pictures only

Branch `worlds/superweapon-looks`, from `claude/project-thread-smw9wf` (`3d3bfc1f`). Nothing here is in the game: no rules, no words, no code under `src/`. The owner picks from the pictures which are built.

## Done
- The stage: a world of the game's own, its sky, and the weapon at true size (`scripts/space-age/superweapon-looks/stage.js`).
- Six pictures, 1920 by 1080, sent to the owner on 29 December 2026. **None is picked yet.**

| | File | Size | What it does |
|---|---|---|---|
| The Storm Crown | `storm.js` | 150 km across | winds a world's weather into one storm |
| The Knell | `knell.js` | 200 km high | shakes the ground of a world until it rolls |
| The Maw | `maw.js` | 190 km long, its mouth 16 | eats moons, rings and fleets, and builds from them |
| The Scythe | `scythe.js` | 210 km long | cuts a burning trench across a continent |
| The Grasp | `grasp.js` | 320 km across, round a moon of 190 | crushes a moon or carries it off |
| The Hush | `hush.js` | 120 km across | puts out every light and engine under it |

## Next
Nothing before the owner has picked. Then, for each one picked: ask about its rules, price and limits first (they go on the Rules & AI page), then build it.

## How to draw one
```bash
node scripts/space-age/superweapon-looks/build.mjs /tmp/looks/site
node scripts/space-age/superweapon-looks/shoot.mjs /tmp/looks/site /tmp/looks/pics storm 1920 2
```
Width, then how much finer it is drawn before it is made smaller. A last argument changes the stage, as JSON: `'{"eye":[70,30,180]}'`. Pictures go to the owner in the chat, not into the repository.

## Traps
- `armour` in `forge.js` has two things in it that only fit the Sunderer (soot past x 1.72, stains 2.6 to a length). `metal` in `stage.js` takes both out again.
- A shape is in kilometres; `metre` in the forge says how large its plates are, so a machine 150 km across has plates of 4 km.
- The shadow a weapon throws on itself is new (one more picture from the star). It isn't in the game yet; the picks need it there, or they look flatter than their pictures.
- The shapes have 0.7 to 4 million triangles: only the version seen from close by. Each one picked needs a light one for the map, as the Sunderer has.
- A crescent with both its horns and a tower in the middle looks like a religious sign. The Scythe is one-sided for that reason; keep it so.

## Not tried
A real graphics card, speed, movement, or any of them inside the game. The pictures were drawn in Chromium without a graphics card.
