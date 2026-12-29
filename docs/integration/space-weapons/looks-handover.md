# Superweapons: going on with how they look

Branch `claude/project-thread-cjojue`. All twelve weapons are built anew. The first eight and selecting them on the map are in `73dfcc3b7`, meant for 0.0.30. The Rookery, the Errant Moon's gun towers, the Long Winter and the Mirror Shore came after it and go into a later version.

## What is left (looks only)

1. **The Comet Rain's strike** and **the Falling Legion's landing**: still flat flashes. They should look like the Long Stone's strike (`look/strike.js`): a crater, rock thrown up, a wave over the ground, a glow that cools.
2. **The Black Seed's freed hole** should be seen to pull at something: rock, light or gas drawn into it before the star falls in.
3. **The Listening Dark**: asteroids sometimes float through its dish.

What each weapon does, its limits and its numbers are settled. So is the look of a planet that bursts (lava, cracks, flying rock): leave it.

## How a weapon is built

- `src/Game/Space/weapons/look/forge.js` makes hulls out of real shape: `clad` and `loft` lay plates over a face, `windows`, `louvres`, `machines`, `gun`, `mast`, `turned` and `pipe` stand on it. Sizes are in metres. `IS` says what a face is made of.
- `<name>Body.js` is the shape, `<name>.js` the moving thing: `createX({ metres })` gives `{ back, set, order, dispose }`. `metres` above 0 means seen from a ship, with all the fine parts.
- `armour()` is the metal. It needs a `charge` uniform (`head` and `uniforms`), or the shader doesn't compile.
- Acts (12 to 16 seconds each) are in `acts.js`, their cameras in `actStage.js`; on the map `onMap.js`, from a ship `fly/arms.js`. Look at all four, and at the card picture (`public/space-age/works/<key>.webp`, 736 by 336).

## Traps

- Never stretch a scanned model to kilometres: it goes blurry. A scan is only a pattern to build after.
- Lines in a shader must fade by `fwidth`, or they flicker from far off.
- In the cockpit one unit is about 6 km, so the Long Winter is 383 units across half its width at Mars.
- Colours of human ships: white and grey plates, small orange marks, blue light. No gradients in the interface, no purple, no flashing.
- `src/runtime` may not import three.js or anything from `src/Game/Space`.
- Without a graphics card the game draws coarser by itself (`src/Game/Space/sharpness.js`): hold the clock and take stills.
- A new line for players goes into the update entry `2026-12-superweapons-anew`, and into `public/lang/catalog-en.json` in order. Never add to an entry that has gone out.

## Checks

`node --test src/Game/Space/weapons/*.test.js src/Game/Space/fly/*.test.js src/Game/Space/zoom/*.test.js src/noGradients.test.js src/runtime/i18nCatalog.test.js src/Game/GameUI/updates/updateNotices.test.js`

Not tried yet: speed on a real graphics card.
