# Wading and swimming

Part of the Fate Engine: `src/Game/Space/made/water/`. Nothing in the game uses it yet; the trial page does (`scripts/space-age/made-worlds/waterBuild.mjs`).

## How a place gets it

1. `createWalker({ …, sea, wades: true })`. Without `wades` the water's edge stops him as before. Don't give it where the sea is lava or anything else that hurts.
2. `const water = createInWater({ made, walker, stuff: first.gun.hold.stuff, gravity })`, once the world is ready; `water.warm(render)` before it is shown.
3. `water.step(dt)` after each step of the walker; `water.show(dt, { own, empty })` in each picture, once the camera is where his eye would be on land, and before `first.show`. `empty`: nothing is in his hands. `water.wake()` at his first click.
4. What he holds is put away while he swims: `free: !walker.me.swims` in what the host tells `first`.
5. Animals, people, things that fall: `water.stirs(dt, x, z, { wide, speed })` and `water.plunges(x, z, big)`.
6. A body seen from outside: `createSwimmer({ made, base })` (the suit), or the rows `wades` and `swims` of `strokes.js` for any body of the scene maker's, over `goes` of `arms/gait.js`.
7. Anything with a material of its own that stands in water: `wetting(material, made.all)`.

## Rules and numbers (`wade.js`)

- Walking keeps 76% of its speed in 35 cm of water, 60% in 60 cm, 46% in a metre. Running loses more.
- From 1.42 m on the water carries him and he swims: 1.1 m/s, with Shift 1.9 m/s. He can't sink or dive, and nothing tires or harms him.
- No jumping while he swims. He climbs banks up to 2.6 steep until he is 1.1 m above the water, so that no pool holds him.

## Files

`wade.js` numbers · `strokes.js` where hands and feet are · `arms.js` his own arms · `swimmer.js` a body from outside · `ripples.js` rings and foam · `spray.js` drops · `sounds.js` sounds, made without files · `wetting.js` things under water · `inWater.js` all of it together.

## Not checked

A real graphics card; the sounds by ear; animals and other people in water (the calls are there, nobody uses them). The great swamp is hardly ever deep enough to swim.

Tells the AI: nothing. Blocks or limits: slower in water; what he holds is put away while he swims; no jump while he swims.
