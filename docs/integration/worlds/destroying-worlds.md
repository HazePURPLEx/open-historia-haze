# The world breaker: destroying a moon or planet from the ground

**2 January 2027 · Claude, thread "Create a planet-destroying weapon" · branch `claude/project-thread-mghpdu`.** Built on the first-person interface, `claude/project-thread-w93320` at `6ef9761b2`.

## For the owner

You carry one weapon that is made for one thing: you look up at a moon or planet, aim, and shoot it. It breaks apart with the destroy-planet animation the superweapons have, seen from where you stand, and it stays destroyed. There is a page to try it on. Nothing is in the game yet.

## It is part of the Fate Engine

The trial page only calls these. Any made world with something in its sky can use them as they are.

| Part | Where |
| --- | --- |
| A world in the sky that can be destroyed, whatever way it ends | `src/Game/Space/made/ends/index.js` `createSkyWorld` |
| One way a world ends: it breaks apart | `made/ends/breaks.js` |
| The shot that goes up, the falling stars afterwards | `made/ends/shot.js` |
| Anything made for the view from a ship, seen through the air of another world | `made/ends/onSky.js` `hung` |
| A flare in the sky that lights the land and throws shadows | `made/scene.js` `flares(way, much, colour)` |
| The weapon's shape; its charge, recoil and sounds | `arms/breaker.js`; `breaker` in `arms/feel.js`, `hold.js`, `sounds.js` |
| What it is and does | `runtime/carriedArms.js` `UNIQUE` |
| The record: gone for good, and what is told of it once | `runtime/space/age/ends.js` `endWorld` |

```js
const say = withoutBody(skyAfter(madeOf(place), (other) => isGone(game, other)), body);   // what is gone hangs in no sky
const sky = createSkyWorld({ made, body, world: { name, far: "279,000 km away" }, gone: isGone(game, body.place), calm, sounds: first.gun.sounds,
  ended: () => { const { world, told } = endWorld(game, body.place, { date, by: "Your world breaker" }); } });
const first = createFirst({ …, skyward: (shot) => sky.shoot(shot), world: () => ({ …, sees: sky.sees() }) });
await sky.ready(() => made.render());   // so that nothing stops at the shot
sky.show(dt);                           // once a picture, after the camera is set
```

`gone: true`, or `sky.is(true)` later, shows the rubble at once; `sky.is(false)` brings the world back whole (Undo).

## Another way for a world to end

Say, it is warped out of existence. Everything else stays: the weapon, the shot, the light on the land, the record.

1. Copy `made/ends/breaks.js` to `made/ends/warps.js`. It gives `{ group, told, begin, after, whole, set, dispose }`; what each does stands over `createBreaks`. Its few settings are at the top.
2. Add it to `ENDS` in `made/ends/index.js`: `warps: { make: createWarps, look: LOOK }`.
3. `createSkyWorld({ …, end: "warps" })` and `endWorld(…, { how: "warps" })`.

Another weapon for it is a line in `UNIQUE` (with `worlds: true`), one in `feel.js`, and a shape.

## Staying destroyed

One record for both, the one the superweapons write: `gone` in the space record (`runtime/space/age/gone.js`), so saves, skips and Undo carry it as they do anything else. Looked at, each place that asks it:

- lists of places to go, orders for fleets, free land, colonies, others' bases, governors, whose home a world is;
- the map of space and flying: a belt of rubble where it was, as after a superweapon;
- **new:** the other of two worlds that circle each other still hung in the sky of its twin, from a ship, on the ground, in a colony's streets, from a station and from a ship's windows. Now it doesn't (`twinGone`);
- **new:** skies of made worlds (`skyAfter`).

People there are dead, as the owner said; they don't move to the nearest world as they do with the Sunderer's rule on. Factions think less of you by the same number as after a superweapon.

`endWorld` gives `told` once: which world, whose home it was, his colonies and their people, others' bases, who did it, how, which day. **The consequences the owner wants ("MAJOR", "relative to the species and there thoughts on it") are not built. They are to be built on `told`, when their rules are agreed.**

## Shared files touched

- `fly/blast.js`: two options, `whole` and `pictures`; without them it is as it was. Of the thread that owns destroying.
- `fly/twins.js`, `places.js`, `Flight.jsx`, `FleetFlight.jsx`, `walk/Walk.jsx`, `stations/StationWalk.jsx`, `aboard/Aboard.jsx`, `made/join/afield.js`: `alone`, the twin that is gone.
- `first/onMade.js`, `face.js`, `first.css`, `icons.js`: `skyward`, `sees`, a sign; and the point in a weapon's sight is made ready at loading too (it was made at the first aim).
- `runtime/space/age/weapons.js`: `withGone` takes `out`.

## Tells the AI

Nothing new. A destroyed world is told in the space record with the superweapons' own sentence, the weapon's name in it.

## Blocks or limits

- It charges for 4 seconds and shoots once in 7.
- The Earth can't be destroyed, by the superweapons' own check.
- Only what is a place of its own in the game can be destroyed.

## Measured

- Windows' own shader compiler: 16 of its 18 programs under 0.3 s each, two at 1.9 and 2.6 s (the breaking ball and the fire in it, as they are in `fly/blast.js`; their loops are written out). All are made while the world loads.
- At the shot nothing is made or loaded any more (programs counted from before the aim until after the burst).
- Not measured: a real graphics card. Sounds not heard by anyone yet.

## Tests

- New: `src/runtime/space/age/ends.test.js` (gone from lists, orders, land, colonies, skies; after a year's skip and a save; told once; the Earth can't be).
- The whole run: no failure that isn't there without this work. 23 are the known language ones; the other four fail the same on the first-person branch alone: two in `rules.test.js`, the skip's line, and `markdownImages.test.js` (`first/scope.js`, told to its thread). The slow tests of the Editor's heads had not ended when this was written; nothing here touches the Editor.
- The whole game builds.

## Trial

```bash
node scripts/space-age/made-worlds/breakerBuild.mjs <folder> [picture]
node scripts/space-age/made-worlds/breakerPlay.mjs <folder> <folder for pictures>
```

Van Maanen's Star III, with its real neighbour in the sky, drawn 2.5 times larger than it is. What is destroyed is kept by the browser; "Bring it back" stands for Undo.

## Open

- The owner plays it and says yes or what to change.
- How one comes by the weapon; how often it shoots; what debris does where one stands (now it is only to be looked at); moons in skies that are no places of their own yet.
- Not in the game: needs a shared way in for hosts that walk on made worlds, and its update notice with the pull request.
