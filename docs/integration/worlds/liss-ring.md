# The Liss' ring of docks, and what defends their world

State: the ring is finished and goes into the game first, as it is in commit 86b298c35, where nothing opens or fires. How it defends the world was built after that commit, with the owner's yes to the five steps (31 December 2026, 17:06), and comes in a later update. Branch `claude/project-thread-vqimf0`. No pull request yet. Its rules are 31 numbers on the Rules & AI page (`d-...`). No AI is told anything of it (`defences.test.js` checks that).

## What there is

One ring, drawn from one plan, in three places: the flight, the map of space, and the sky over every island.

- `src/Game/Space/made/planet/ring/plan.js`: where everything lies (126 pieces, seven gates, six fleets, seven watch posts). Pure. Lengths: 1000 is half the planet's width.
- `clay.js`, `kit.js`, `warships.js`: the shapes. `look.js`: the shaders. `many.js`: many of one thing in three finenesses.
- `ring.js`: `shapesReady()` makes every shape once (about 3 seconds in small steps, 15 MB), `createRing()` hangs it all up.
- `defences.js`: 28 folded cannons, watch posts, fleets, the patrol that comes out of a gate every 48 seconds, the shield. `act()` shows them in action. The flight and the battle call it through `fly/defence/drawn.js`.
- `solid.js`: one can't fly through the ring, as through no other station: `stations/solid.js` works out the space round each kind of piece from its own shapes (0.6 s in steps of 3 ms as he flies, from the first picture on), `stations/near.js` keeps his ship, rocks and what he sees from behind it out. The gates are open.
- `onMap.js`: over the map of space (`zoom/zoomView.js`). `fly/places.js` `docks` and `fly/scene.js` `dock`: in the flight.
- `onSky.js`, `skyCode.js`: in a sky. It is drawn once as he arrives, from the place where the island lies, and costs one look into a picture after that. `AIRS`: what the air makes of it by day, at dusk and by night. It is drawn a quarter as thick as it is (`thin`): at its true size it looked like a bridge near by, and at half of it the gate over Oravel looked like a skull. By day it is bright and sharp, so that it doesn't pass for a cloud.
- `made/kitGuard.js`: the cannon that rises from the sea: `battery` (asleep), `batteryopen`, `batteryfires`. In the kit `isles` and all made from it. Asleep, two each lie off Auralis, Oravel and Seyara: `made/planet/guard.js`, checked by `guard.test.js` (100 m from the landing, clear of boats and buoys, the foot on the ground). After moving one, run `folk.mjs` for that town. They rise in a war only.

A new island gets the arch with `docks: { at: placeOf("its key").at }` in its `sky`. A night of its own (not from `lissHours.js`) also needs `docksFrom: [-24, way]`: where the suns are below the horizon.

## Tools

- `node scripts/space-age/liss-planet/ring.mjs <folder> <shots.json> [names]`: the ring by itself, before the planet.
- `node scripts/space-age/liss-planet/ring-in-game.mjs <folder> <shots.json> [names]`: the game's own map and flight.
- `node --test src/Game/Space/made/planet/ring/ring.test.js`

## Cost

In the flight: 27 to 60 draws, 390,000 to 850,000 triangles, about 0.5 ms of the processor for each picture. On an island: nothing but the one picture (up to 3072 x 3072 points, about 50 MB on the graphics card). Not measured on a real graphics card.

## Not done, not tested

- Solid is what the ring is built of. The ships that lie or fly at it, the leaves of the folded cannons and the fleets are not, for his ship. A shot of his at any of them counts as an attack.
- A moon that passes before the ring on the map lies behind it.
- The way down to the ground through the ring was not looked at from start to end. Windows, a phone, a real graphics card.
- A stretch of the ring to walk on: no yes from the owner yet. A piece is 72 parts of 1000 long (about 500 m as the flight has it), so there is room.

## How they defend it

- The law: `src/runtime/space/age/defences.js`. Who is wanted, what a shot, an attack and a war cost, what is broken and till when. A war is a price on his head with `why.what` "war"; it begins with a second attack while the first is unpaid, and paying ends it.
- In the flight: `src/Game/Space/fly/defence/`. `watch.js` has the steps (sums only), `patrol.js` sees what he shoots at and slows his ship, `useWatch.jsx` has the words, the keys P and X and what is written down, `theirs.js` says where everything stands, `drawn.js` draws it.
- In the battle: `src/Game/Space/fly/battle/defended.js`. Cannons and sea cannons are ships that stand still, the shield is one whose hull is a ball round the world.
- Brought in, he lies beside the nearest gate: the ring is the dock. Were there a station of theirs, he would be brought into that.
- Tool: `node scripts/space-age/liss-planet/defend.mjs <folder> <steps.json> 'flight&price=500'`. Leave `flight` out for the battle alone; `war` begins in a war. It mounts the game's own screens on a save made in the page and writes nothing anywhere.
- Cost at 1920 by 1080: 50 to 63 draws and 0.4 to 0.83 million triangles, in the flight and in both kinds of battle.

The owner said yes to these rules on 31 December 2026, 18:08: 15,000 credits on his head for each attack, a second one before that is paid is a war and paying ends it; in a war nobody lands before the shield is broken, and it stays broken for 60 days; a ship that stands still under the cannons is shot down within seconds. The numbers can still change once the owner has flown it.

## NEXT

1. After the ring is in the game: join try/editor, then a pull request with the pictures (`p1` to `p8`, with the project's files).
2. Play it by hand, on the owner's computer: how hard it is alone, the sounds, the speed.
3. The colours are in `clay.js`: the portals of the solar system take theirs from there.
