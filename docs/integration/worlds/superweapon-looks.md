**Do not include unrequested features, debug hotkeys, easter eggs, hardcoded bypasses, or undocumented logic.**

# Six new superweapons: pictures only

Branch `worlds/superweapon-looks`, from `claude/project-thread-smw9wf` (`3d3bfc1f`). Nothing here is in the game: no rules, no words, no code under `src/`. The owner picks from the pictures which are built.

## Done
- The stage: a world of the game's own, its sky, and the weapon at true size (`scripts/space-age/superweapon-looks/stage.js`).
- 1, the Storm Crown (`storm.js`): 150 km across, winds a storm up under it.

## Next
- 2, the Knell: a fork 60 km high that shakes a world.
- 3, the Maw: a worm of steel that swallows moons and fleets.
- 4, the Scythe: a crescent that cuts a burning trench.
- 5, the Grasp: a claw that closes round a moon.
- 6, the Hush: a pyramid under which every light goes out.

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
