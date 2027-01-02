# Space weapons: steering them, and taking over a resting fleet

**2 January 2027 · the thread "Finish the steerable superweapons" · `claude/project-thread-frjojk`.** Two pieces of 29 December (`claude/project-thread-cjojue` `f62ed0509`, `claude/project-thread-7awtm1` `45b5dbbe9`) brought onto `try/editor` `0df7aec03`, with their looks moved onto the Fate Engine.

## For the owner
Press a superweapon on the map of space, then **Take control**: you sit on its bridge, fly it and fire it yourself. It goes for ten of them. The same button is on a fleet that rests at a planet. They are sharper and lighter than before, and throw a real shade on themselves. Waiting on the owner: a look at the pictures, and a yes.

## What changed
- `src/Game/Space/made/ships/forge.js` (moved from `weapons/look/`), `armour.js`, `ownShade.js`: plates, their surface and light, and the shade a hull throws on itself, in the Fate Engine for every ship. They stand beside `look.js` of the battles' ships, and use the same light.
- All ten steerable weapons wear it. The six newer ones (storm, knell, maw, scythe, hush, grasp) go through the same surface. They can't be steered.
- `fly/weaponCraft.js`, `fly/deed.js`, `weapons/bridgeSaid.js`, `age/weaponHelm.js`: how each is flown, what it does from its bridge, and the words. The order given is the one of the card, in `age/weapons.js`.
- `near/TakeControl.jsx`, `age/helm.js`: a fleet that rests at a world of the Sun or of another star.
- `SpaceMap.jsx`: what one did from the bridge isn't shown a second time over the cockpit.

## Mended while playing
- Sitting down in another ship straight from the map of the last gave no picture (`FleetFlight.jsx`, a picture of its own for each).
- Coming back from the map in a cockpit at another star closed the map of space with a fault (`FleetFlight.jsx`).
- At a small world one sat down with that world hidden under the bow. One whose bridge is high over its bow stands farther off now. (Left: from the Long Winter's bridge a moon as small as Titania still lies below the picture; V shows it.)
- On sitting down the ship turned to where the mouse had last been, on the button, before the player moved it.
- The Flare Hook's fire came in with a straight cut edge. It is a ball of fire now.
- At a giant the text named the giant while the arrow pointed to its moon. Both name the moon now.
- The card of a chosen superweapon had lost its name under the new card's buttons (`near/near.css`).

## Open
- The explosions and the strikes (`look/effects.js`, `impact.js`, `overGround.js`) are still their own shaders, not the engine's. "Build space battles" has them on the engine on `claude/project-thread-1slwja` `c8df67f89` (`made/battle/gas.js`, `fire.js`, `sparks.js`, `shots.js`, `made/ships/wreck.js`). Move these once it has joined.
- `fly/battle/scene.js` has two small lines of this work. The battles' version changes that file a lot: put them in again after it.
- In software drawing only: how smoothly it runs on a real graphics card isn't measured. Windows' shader compiler takes under a second for each.

## Look at it
`scripts/space-age/superweapon-looks/shootCraft.mjs <folder> <weapons|all> <side,close,bridge>` takes each at full size.
