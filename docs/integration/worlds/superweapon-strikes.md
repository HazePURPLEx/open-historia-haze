# How the superweapons strike (looks only)

Branch `worlds/superweapon-strikes`, from `claude/project-thread-cjojue` at `676da36ae`. Handed over in `docs/integration/space-weapons/looks-handover.md`. What the weapons do, their limits, and the look of a bursting planet stay as they are.

## Done
- **The Comet Rain's strike**, as an example: `src/Game/Space/weapons/look/impact.js` (`createImpact`), used in `comets` in `acts.js`. A crater with a rim and walls, a molten floor that cools, thrown rock, a curtain of dust, and a wave over the ground. Waits for the owner's yes.

## Next
1. The Falling Legion's landing, in the same way: many small ones.
2. The Black Seed's freed hole is seen to pull at rock, light and gas before the star falls in.
3. Asteroids keep out of the Listening Dark's dish.
4. After the owner's yes: the update entry `2026-12-superweapons-anew` if it hasn't gone out, else a new one, and a pull request into `try/editor`.

## Traps
- An act's ground must be drawn under its weapon: name those parts in `under` (`acts.js`), and don't put them in a `Group`, whose `renderOrder` counts before that of its children.
- `modelMatrix` isn't there in a fragment shader: hand over what is needed from the vertex shader.
- In `impact.js` all lengths are in the crater's own size (`wide`), so that one look serves large and small.

## Not tried
- The map in the built game, and speed on a real graphics card.
