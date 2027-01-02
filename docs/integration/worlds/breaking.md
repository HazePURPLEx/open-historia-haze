# Breaking things: a part of the Fate Engine

**2 January 2027 · branch `claude/project-thread-l8k7dr`.** A trial. Nothing of it is in the game, and nothing joins before the owner has played it and said yes.

## For the owner
A rocket breaks a rock into pieces along cracks. The pieces fall, roll and stay where they come to rest, with fresh stone where they broke, and the ground gets a crater. Bullets and the laser sword crack a rock first, then take pieces off it. Ice, salt, trees, wood, metal and buildings each break in their own way. Any world made with the Fate Engine can use it.

What waits for the owner is under "Rules to decide".

## What changed
All of it is in `src/Game/Space/made/breaks/`:
- `kinds.js`: what breaks and how, one row of numbers a kind. **What is not in the list does not break.**
- `cut.js`, `mesh.js`, `breakAsked.js`: cut a shape into pieces, in the engine's worker, so the picture doesn't wait.
- `tumble.js`: how pieces fall, knock against one another and come to rest.
- `pieces.js`, `gravel.js`: how they are drawn. All pieces of one thing are one draw.
- `dents.js`: craters in the ground. One stands in them, and shots meet them.
- `breaks.js`: what holds it together. `LAW` has the numbers.

Shared files, each with additions only: `made/scene.js`, `shots.js`, `drawn.js`, `asked.js`, `law/gun.js` and `first/onMade.js` (an option `breaks`; without it nothing is different), `arms/impact.js` (`open`), `arms/blast.js` (`bits`, `dusts`).

## How to use it in a world
```js
const breaks = createBreaks({ made, keeps: (name, [x, y, z]) => false, broke: ({ name, at }) => {} });
const first = createFirst({ made, walker, …, breaks, first: breaks.first });
breaks.dresses(first.gun); await breaks.ready(x, z); breaks.warm(() => made.render());
// Each picture:            breaks.step(seconds)
// Anything else that hits: breaks.blown([x, y, z], { wide, power })
// Only a crater:           made.breaks.dents({ x, z, wide, deep, burnt })
```
`keeps` says what must stay whole. To make a thing of the kit breakable, give it a row in `kinds.js`. A world's own things (those given to `createMade` as `shapes`) go into `createBreaks({ …, kinds: { myShape: { inside: "stone", back: 300 } } })`, by their full name; only what differs from a rock need be said.

What it tells a world: `broke({ name, at })` when something breaks, `back({ name, at })` when something rare stands there again, `hit({ at, way, name, harm })` for each shot or blade that met something breakable, `hit({ at, way, wide, power })` for each blast, wherever it went off.

What is broken is gone from `made.solid()` and `made.standing()` at once. Once its pieces lie, they are solid as they lie, but they aren't in `standing()`.

It works on worlds drawn by `made/scene.js`. The older round ground, `land/scene.js`, has neither this nor craters.

`back`: seconds after which a rare thing stands there whole again (the owner's word of 2 January: about five minutes). The trial's wreck does so.

## Rules to decide
The owner has said (2 January): things can be broken, and rare ones come back after about five minutes. Still open:
1. Whether anything can never be broken. Proposed words: "The ground under a ship and a building with people in it can't be broken."
2. What happens when one breaks something that is somebody's. Proposed words: "Whoever owns it wants it paid for. If people see it, the city's guards come."
3. How long it stays broken. Proposed words: "What you break stays broken for good, apart from rare things. Each world remembers the last 300 things and the last 64 craters." In the save that is a name and two numbers a thing, and five numbers a crater: about 15 kB for a world where all of it is used (worked out, not measured).

Now it stays broken as long as one is there. Nothing is saved. `breaks.remembers()` and `made.breaks.dents` are what a save would use; loading it again is not built.

## Chosen without being asked
- How hard each kind is to break, and into how many pieces (`kinds.js`).
- A rocket's crater is about 3 m from rim to rim and half a metre deep.
- The laser sword does three times as much to stone as an ordinary blade.
- At most 150 pieces move at once, and 40 broken things are drawn. Past that the oldest stop moving, or go.
- A large piece that is hit by another rocket breaks again.
- Trees, crates, ice, salt, a rover, a house and a wreck stand on the trial page only to be tried.

## Tests
- `node --test src/Game/Space/made/breaks/breaks.test.js`: 7 pass.
- The tests of the weapons, the first-person parts and the engine's shared files all pass (`arms`, `first`, and in `made`: shots, drawn, made, tops, stops, shapeAsked, prepare, hours, kinds, law, planet, join, finds, travel), also `noGradients` and `i18nCatalog`. `drawn` and `kinds` ran before the last additions to `breaks.js` and `scene.js`.
- The full suite was not run.
- AI requests: unchanged. Nothing here talks to an AI.
- Speed, on a shared computer without a graphics card: cutting the largest rock takes about 1.1 s beside the page, and the blast itself waits 2 ms. Working out 60 falling pieces takes 5 ms a picture in the middle, 9 ms in the slowest twentieth, 25 ms once.
- Windows' shader compiler, run here: 4.5 s for the pieces, about as long as the engine's own things take (measured side by side, 6 s each). It happens while the world loads.

## To see it
`node scripts/space-age/made-worlds/breakBuild.mjs <folder>` makes the page, `breakPlay.mjs <folder> <pictures> rock|twice|chips|sword|ice|tree|…` plays and photographs it.

## Open
- Not tried: a real graphics card, a person with a mouse, sounds by ear.
- Weapons that shoot a lasting beam should heat stone until it cracks, by the same path as bullets. Not tried.
- For the first-person interface: `arms/surface.js` doesn't see the rocks standing about on a planet, so a shot's mark can land on the ground behind one. With `breaks`, `gun.js` asks for itself.
