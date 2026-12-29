# How the superweapons strike (looks only)

Branch `worlds/superweapon-strikes`, from `claude/project-thread-cjojue` at `676da36ae`. Handed over in `docs/integration/space-weapons/looks-handover.md`. What the weapons do, their limits, and the look of a bursting planet stay as they are.

## Built, each waiting for the owner's yes
- **The Comet Rain's strike**: `src/Game/Space/weapons/look/impact.js` (`createImpacts`). Craters with a rim and walls, a molten floor that cools, thrown rock, a curtain of dust, and a wave over the ground. However many craters, they are three draws.
- **The Falling Legion's landing**: the same, up to 90 small ones, each where and when a pod comes down in the picture (`lands` in `look/legion.js`). `fallen` there and `PATH` in its shader must say the same.
- **The Black Seed's freed hole**: `look/drawnIn.js`. Rock turns round it and falls in, the star is drawn out on that side and its fire runs over in a stream. `createFalling` has `to` and `pull` for that.
- **The Listening Dark**: no asteroid floats in its dish or before it when seen from a ship (`bare` and `clear` in `fly/arms.js`, held by a test). On the map the weapons are always drawn over the asteroids, so nothing had to change there.

## Added or changed that nobody asked for
- The Black Seed's act is 19.2 seconds, 3.2 longer, so that the pull can be seen. The hole goes beside the star first, then into it. The thin line of light behind the hole is gone.
- The pods of the Falling Legion drift a little off their rows as they fall, or their craters would lie in a grid.

## Next
1. After the owner's yes: look at all of them in the built game, on the map too.
2. The update entry `2026-12-superweapons-anew` if it hasn't gone out, else a new one, and the word list.
3. A pull request into `try/editor`.

## Traps
- An act's ground must be drawn under its weapon: it is the first of its `parts` (`acts.js`). Don't put it in a `Group`, whose `renderOrder` counts before that of its children.
- `modelMatrix` isn't there in a fragment shader: hand over what is needed from the vertex shader.
- In `impact.js` all lengths are in the crater's own size (`wide`), so that one look serves large and small.
- Where the Black Seed's star is taken away stands in `actStage.js` too (`goes`): it is the act's `IN`.

## Not tried
- The built game, and speed on a real graphics card.
