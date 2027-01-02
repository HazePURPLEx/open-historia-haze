# How the superweapons strike (looks only)

Branch `worlds/superweapon-strikes`, from `claude/project-thread-cjojue` at `676da36ae`. Handed over in `docs/integration/space-weapons/looks-handover.md`. What the weapons do, their limits, and the look of a bursting planet stay as they are.

## Built, and the owner has said yes to the looks
- **The Comet Rain's strike**: `src/Game/Space/made/strikes/impact.js` (`createImpacts`). Craters with a rim and walls, a molten floor that cools, thrown rock, a curtain of dust, and a wave over the ground. However many craters, they are three draws.
- **The Falling Legion's landing**: the same, up to 90 small ones, each where and when a pod comes down in the picture (`lands` in `look/legion.js`). `fallen` there and `PATH` in its shader must say the same.
- **The Black Seed's freed hole**: `look/drawnIn.js`. Rock turns round it and falls in, the star is drawn out on that side and its fire runs over in a stream. `createFalling` has `to` and `pull` for that.
- **The Listening Dark**: no asteroid floats in its dish or before it when seen from a ship (`bare` and `clear` in `fly/arms.js`, held by a test). On the map the weapons are always drawn over the asteroids, so nothing had to change there.

## Added or changed that nobody asked for
- The Black Seed's act is 19.2 seconds, 3.2 longer, so that the pull can be seen. The hole goes beside the star first, then into it. The thin line of light behind the hole is gone.
- The pods of the Falling Legion drift a little off their rows as they fall, or their craters would lie in a grid.

## Looked at in the built game (Chromium, no graphics card)
- The Comet Rain over Mars on the map, the Falling Legion over the Earth on the map and in its own picture, the Black Seed at Tau Ceti: each from its card's button, See it at work.
- The Listening Dark on a page with the game's own cockpit scene, not in the built game.
- The update entry `2026-12-superweapons-anew` has a second page for these strikes, and its strings are in the word list.

## Next
The pull request into `try/editor`. It carries the commits of `claude/project-thread-cjojue` up to `676da36ae` too, which aren't in `try/editor` yet.

## Open
- On the map the Falling Legion comes down wherever the Earth is turned to him, often on the sea, not on the country he chose. It was so before; only the craters make it easier to see.

## Traps
- An act's ground must be drawn under its weapon: it is the first of its `parts` (`acts.js`). Don't put it in a `Group`, whose `renderOrder` counts before that of its children.
- `modelMatrix` isn't there in a fragment shader: hand over what is needed from the vertex shader.
- In `impact.js` all lengths are in the crater's own size (`wide`), so that one look serves large and small.
- Where the Black Seed's star is taken away stands in `actStage.js` too (`goes`): it is the act's `IN`.

## Not tried
- Speed on a real graphics card, the Windows application, phones, and Reduce motion in the built game.
