# The Liss' ring of docks, and what defends their world

State: look only. Pictures and the proposal for how the defences behave are with the owner. Branch `claude/project-thread-vqimf0`, on top of `claude/project-thread-0bim5m` (the planet). No pull request: all worlds change in one update. Nothing here changes a rule, a number of the game or a word for its AI.

## What there is

One ring, drawn from one plan, in three places: the flight, the map of space, and the sky over every island.

- `src/Game/Space/made/planet/ring/plan.js`: where everything lies (126 pieces, seven gates, three fleets, seven watch posts). Pure. Lengths: 1000 is half the planet's width.
- `clay.js`, `kit.js`, `warships.js`: the shapes. `look.js`: the shaders. `many.js`: many of one thing in three finenesses.
- `ring.js`: `shapesReady()` makes every shape once (about 3 seconds in small steps, 15 MB), `createRing()` hangs it all up.
- `defences.js`: 28 folded cannons, watch posts, the patrol that comes out of a gate every 48 seconds, the shield. `act()` shows them in action. Nothing in the game calls it, only the test page.
- `solid.js`: one can't fly through the ring, as through no other station: `stations/solid.js` works out the space round each kind of piece from its own shapes (0.6 s in steps of 3 ms as he flies, from the first picture on), `stations/near.js` keeps his ship, rocks and what he sees from behind it out. The gates are open.
- `onMap.js`: over the map of space (`zoom/zoomView.js`). `fly/places.js` `docks` and `fly/scene.js` `dock`: in the flight.
- `onSky.js`, `skyCode.js`: in a sky. It is drawn once as he arrives, from the place where the island lies, and costs one look into a picture after that. `AIRS`: what the air makes of it by day, at dusk and by night. It is drawn a quarter as thick as it is (`thin`): at its true size it looked like a bridge near by, and at half of it the gate over Oravel looked like a skull. By day it is bright and sharp, so that it doesn't pass for a cloud.
- `made/kitGuard.js`: the cannon that rises from the sea: `battery` (asleep), `batteryopen`, `batteryfires`. In the kit `isles` and all made from it. Asleep, two each lie off Auralis, Oravel and Seyara: `made/planet/guard.js`, checked by `guard.test.js` (100 m from the landing, clear of boats and buoys, the foot on the ground). After moving one, run `folk.mjs` for that town. Nothing opens one.

A new island gets the arch with `docks: { at: placeOf("its key").at }` in its `sky`. A night of its own (not from `lissHours.js`) also needs `docksFrom: [-24, way]`: where the suns are below the horizon.

## Tools

- `node scripts/space-age/liss-planet/ring.mjs <folder> <shots.json> [names]`: the ring by itself, before the planet.
- `node scripts/space-age/liss-planet/ring-in-game.mjs <folder> <shots.json> [names]`: the game's own map and flight.
- `node --test src/Game/Space/made/planet/ring/ring.test.js`

## Who is under way

`sailing.js` says who and where, as sums of the time alone, so the flight and the map show the same. It uses the traffic's ways (`fly/traffic/lanes.js`), which see to it that no two meet. All of it begins anew after 720 seconds.

- **Three fleets** of 11 (a flagship, four wardens, six small ones). Each cruises as one round the ring, over it and under it by turns, once in six minutes. Every ship sways a little by itself and leans into its bends; now and then a small one leaves for a round of its own.
- **Great liners and freighters** from harbour to harbour. A small ship turns before the quays, goes in stern first, lies there 40 seconds and leaves. A great one lies across the end of the middle quay.
- **Through the portal**: two great ships and four freighters come out of it, go to a harbour and back into it. `openAt(seconds)` opens it twelve seconds before one is there. What is behind the door isn't drawn (`door` in `look.js`).
- **Through the gates**, along the inner side of the ring, round every watch post, and round the station he comes to (`HOME`, with the loops of `fly/traffic/plan.js`).
- The hand-made `liss-*` ships of `fly/traffic/` no longer fly here (`here.js`); with them went the police ship that came to look at his.
- **Light**: ships have a shadow map of their own, made anew with every picture, round the nearest great one (`ring.js` `shadeShips`), and a plume behind each engine that grows as it gets quicker.
- **Solid**: `shipSolid.js` (all but the ferries), `made/system/worksSolid.js` (portal, yard, mirrors, lens). Small ships turn aside for his. Towns on the ground and the gatherers over the giant are not solid.
- `sailing.test.js` holds all of this. Pictures and films: `scripts/space-age/traffic/shoot.mjs` (`pan`, with `by`: `ring 20`, `ship lance 1`, `door`).

## Cost

In the flight: 27 to 60 draws, 390,000 to 850,000 triangles, about 0.5 ms of the processor for each picture. On an island: nothing but the one picture (up to 3072 x 3072 points, about 50 MB on the graphics card). Not measured on a real graphics card.

With the ships under way (31 December, 1920 x 1009): 95 to 127 draws for the whole flight and as many triangles as before from five places (650,000 to 950,000); 1,440,000 in the middle of a fleet, for its shadows and because rough shapes come in 1.6 times farther off. The ring's own work for each picture: 0.42 ms, was 0.55. Working out the ways: 0.25 s once, in small steps.

## Not done, not tested

- The ferries that lie in the gates and the leaves of the folded cannons are not solid, and shots fly through all of it, as at the stations.
- A moon that passes before the ring on the map lies behind it.
- The way down to the ground through the ring was not looked at from start to end. Windows, a phone, a real graphics card.
- A stretch of the ring to walk on: no yes from the owner yet. A piece is 72 parts of 1000 long (about 500 m as the flight has it), so there is room.

## NEXT

1. The owner's yes to how the defences behave (the proposal). Until then `act()` stays out of the game.
2. Measure on the owner's computer.
3. The colours are in `clay.js`: the portals of the solar system take theirs from there.
