# The Liss' ring of docks, and what defends their world

State: look only. Pictures and the proposal for how the defences behave are with the owner. Branch `claude/project-thread-vqimf0`, on top of `claude/project-thread-0bim5m` (the planet). No pull request: all worlds change in one update. Nothing here changes a rule, a number of the game or a word for its AI.

## What there is

One ring, drawn from one plan, in three places: the flight, the map of space, and the sky over every island.

- `src/Game/Space/made/planet/ring/plan.js`: where everything lies (126 pieces, seven gates, six fleets, seven watch posts). Pure. Lengths: 1000 is half the planet's width.
- `clay.js`, `kit.js`, `warships.js`: the shapes. `look.js`: the shaders. `many.js`: many of one thing in three finenesses.
- `ring.js`: `shapesReady()` makes every shape once (about 3 seconds in small steps, 15 MB), `createRing()` hangs it all up.
- `defences.js`: 28 folded cannons, watch posts, fleets, the patrol that comes out of a gate every 48 seconds, the shield. `act()` shows them in action. Nothing in the game calls it, only the test page.
- `solid.js`: one can't fly through the ring, as through no other station: `stations/solid.js` works out the space round each kind of piece from its own shapes (0.6 s in steps of 3 ms as he flies, from the first picture on), `stations/near.js` keeps his ship, rocks and what he sees from behind it out. The gates are open.
- `onMap.js`: over the map of space (`zoom/zoomView.js`). `fly/places.js` `docks` and `fly/scene.js` `dock`: in the flight.
- `onSky.js`, `skyCode.js`: in a sky. It is drawn once as he arrives, from the place where the island lies, and costs one look into a picture after that. `AIRS`: what the air makes of it by day, at dusk and by night. It is drawn a quarter as thick as it is (`thin`): at its true size it looked like a bridge near by, and at half of it the gate over Oravel looked like a skull. By day it is bright and sharp, so that it doesn't pass for a cloud.
- `made/kitGuard.js`: the cannon that rises from the sea: `battery` (asleep), `batteryopen`, `batteryfires`. In the kit `isles` and all made from it. Asleep, two each lie off Auralis, Oravel and Seyara: `made/planet/guard.js`, checked by `guard.test.js` (100 m from the landing, clear of boats and buoys, the foot on the ground). After moving one, run `folk.mjs` for that town. Nothing opens one.

A new island gets the arch with `docks: { at: placeOf("its key").at }` in its `sky`. A night of its own (not from `lissHours.js`) also needs `docksFrom: [-24, way]`: where the suns are below the horizon.

## Tools

- `node scripts/space-age/liss-planet/ring.mjs <folder> <shots.json> [names]`: the ring by itself, before the planet.
- `node scripts/space-age/liss-planet/ring-in-game.mjs <folder> <shots.json> [names]`: the game's own map and flight.
- `node --test src/Game/Space/made/planet/ring/ring.test.js`

## Cost

In the flight: 27 to 60 draws, 390,000 to 850,000 triangles, about 0.5 ms of the processor for each picture. On an island: nothing but the one picture (up to 3072 x 3072 points, about 50 MB on the graphics card). Not measured on a real graphics card.

## Not done, not tested

- Solid is what the ring is built of. The ships that lie or fly at it, the leaves of the folded cannons and the fleets are not, and shots fly through it, as at the stations.
- A moon that passes before the ring on the map lies behind it.
- The way down to the ground through the ring was not looked at from start to end. Windows, a phone, a real graphics card.
- A stretch of the ring to walk on: no yes from the owner yet. A piece is 72 parts of 1000 long (about 500 m as the flight has it), so there is room.

## NEXT

1. The owner's yes to how the defences behave (the proposal). Until then `act()` stays out of the game.
2. Measure on the owner's computer.
3. The colours are in `clay.js`: the portals of the solar system take theirs from there.
