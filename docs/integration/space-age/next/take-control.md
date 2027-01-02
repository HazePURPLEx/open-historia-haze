# Space age: taking control of a ship on its way

**29 December 2026 · the thread "Take control of ships mid-flight" · `claude/project-thread-7awtm1`.** The owner, 29 December: "you should be able to swap to a ship when its flying somewhere over time so you can take control even your own ship". And the same day: "add a feature that allows me to control my weapons in 1st version", "my super weapons or any ships i control" (first person). The superweapons themselves are on `claude/project-thread-cjojue`, on top of this.

## For the owner
Press your own ship or a fleet while it flies between two planets, of the Sun or of another star, or on its way to another star, then **Take control**. You are in its cockpit where it is at that moment, on the same day. In a fleet you pick the ship first, and the rest of the fleet flies round you. Fly where you like. **Let go** (Esc), and it carries on by itself to where it was sent, from where you left it. M opens the map, and there you can press another ship and take that one instead. **V** puts you on the ship, right behind its guns, and back behind it. Every ship you steer shoots with the left button, and its guns turn to where you aim.

## How it works
- `src/runtime/space/age/helm.js`: what a cockpit asks and writes of the ship it flies: where it is on its road, where it is bound, a new course, an arrival. One helm for the own ship, one for a fleet. Pure, tested in `helm.test.js`.
- `src/Game/Space/fly/FleetFlight.jsx`: the cockpit of a fleet's ship. `Flight.jsx` stays the own ship's.
- `src/Game/Space/fly/convoy.js`: which ships of a fleet fly round the one that is steered, and how each kind handles.
- `src/Game/Space/fly/system/inGame.js`: takes a helm, begins out on the road (`openOn`), and `letGo` writes where the ship was flown to.
- `src/Game/Space/near/TakeControl.jsx`: when the button is there, and the choice of ship.
- `src/Game/Space/SpaceMap.jsx`: `map.steer(fleet, kind)`. One cockpit at a time: taking another closes the first, which writes its course as it goes.

## Rules of it
- To sit down and get up again without flying writes nothing: the ship is there on the day it was to be.
- A fleet keeps its order until it comes to another world than the one it was sent to. From then on its order is to be there.
- A fleet stays together, and all of it is where the steered ship is.
- A ship taken over on its way keeps the speed it had (`keepsPace` in `system/drive.js`), never slower than from a standstill: flown straight on it is there on the planned day. After a detour the day is worked out anew from where it was left.
- The player's character stays where they are while they steer a fleet.
- How each kind handles is our own pick (`MOVES` in `convoy.js`): a scout is quick, a flagship slow and heavy. So is what each shoots with (`SHOTS`): a scout light and quick, freighters, arks and builders a guard gun, cruisers and flagships their great guns. None of it counts in the battles the game reckons by itself.

- In the hyperdrive the world one points at, within 8 degrees, draws the ship's nose onto it. It holds for every ship, the own one too. The distance halves every 0.6 seconds there, so a small miss grew faster than a slow ship could turn, and one flew past. One can always steer away. The number is on the Rules & AI page, "Flying between the planets" (`w-pull`).
- In the cockpit the name of the world the ship is bound for is written before nearer ones, so it is always there to be steered at.

## First person
- `src/Game/Space/fly/firstPerson.js`: whether it is on (it stays so for the next ship), and `createEyes`, which takes a camera from behind a ship to the place on it. The three pictures one shoots in use it: `fly/scene.js`, `fly/battle/scene.js`, and `land/scene.js` while the ship is in the air.
- A ship's `make()` can name that place, `bridge`, in its own frame. Without one it is found by rays onto the hull (`bridgeOf` in `behind.js`).
- `convoy.js`: `gunsOf` and `aimed()` turn a ship's guns to `aim`, the point the pointer is on; `MOUNTS` has where the gun of a scout, freighter, ark and builder stands.

## Round another star
- `src/Game/Space/fly/system/farWorlds.js`: the star and its worlds in their real sizes, each as far out as its year and the weight of the star say. `picture.js` and `drive.js` take them as they take the Sun's. Where on its way round a world stands is made up.
- The way takes the days the trip was planned for (`roads.js` has every way round another star as long as from here to Mars), whatever the worlds are apart.
- Where one comes to a world there, that is a place of its own, as at the end of a way between the stars: one comes in under the light of the way.

## Between the stars
- `src/Game/Space/fly/system/amongStars.js` (where the stars are and how near one comes) and `starPicture.js` (their picture): the Sun, the forty near stars and the two ends of the way, each where it really stands. `inGame.js` takes them instead of the planets when the way goes from one star to another.
- The hyperdrive never goes faster than 8 in a hundred of the whole way in a second, so that one sees something of it. The number is on the Rules & AI page (`w-stars`).
- Such a way takes months or years with the engine the ship has, also when it is flown by hand. The calendar can't go through them as fast as the ship flies, so the ship slows down the more days it is ahead (`owes` in `inGame.js`) and arrives once the calendar has caught up. Left on the way, those days are added to the rest. A ship taken over has the best engine there is by then: found since it set out, it brings the ship there sooner than planned.
- It comes to the world of the star it was sent to. At any other star it comes to the first world of it that can be reached.
- The own ship is drawn on the map between two stars too, where its fleets are (`zoom/zoomView.js`, `pinShip`): until now it was on no map there.

## Not there
- A way to or from the Errant Moon.
- At a world of another star a fleet's cockpit has no hyperdrive: from there it is sent on by the map.
- Landing, docking, jobs and meetings with a fleet's ship.

## Mended on the way
Time went on by itself after leaving a ship with the hyperdrive on (`Live/clock.js`, `offWay`). A fleet flown further away than it had set out from was shown on the map as if it had come nearer (`helm.js`, `course`).

## Joined with it
`5bb6a8de5` (a loaded game no longer flies the way again) had a second way of telling where the own ship is between two worlds. There is one now: `OWN_HELM.road`, with `off`, how far the ship is from where it goes, out of the save (`him.off`). It holds between the stars and round another star too. `wayOut` is gone, and its tests ask `OWN_HELM.road`.

## Not changed
The AI is told nothing new. A fleet on its way keeps two more numbers in the save, only once it has been steered: how much of the way is behind it, and since when (`had`, `on`).

## Checked
Played in Chromium: a flagship and a cruiser, a swap from the own ship into a fleet's, to Mars with the whole fleet, letting go on the way, at a world and with the hyperdrive on, and the save after a reload. Between the stars: "Star Guard" with its whole fleet and the own ship, each the last part of the way to Proxima Centauri, both there on the planned day; 2.5 light years to Alpha Centauri without a jolt; getting up again at once keeps the planned day. Not tried: a real graphics card, the Windows client, a whole way of many years, a star outside the near ones. Letting go on the way, two days and 0.08 light years on, kept the day it was due (22 September).

A fault found while filming, on every way flown by hand, also round the Sun: the calendar counted days twice where it began a new stretch, was held, or a way went beyond a stretch, so he came in a day or two late. Mended in `src/Game/Live/liveClock.js` (`partGone`, `runOver`) and `src/Game/AI/liveTime.js`, with tests. Flown again at Epsilon Eridani: told 17 days on 9 June, there on 26 June. After that mend all 5,467 tests of space, flight, live time and talking passed; the whole `npm test` was not run.

## After the second check (29 December, evening)
- A fleet that rests at a world has "Take control" too, round the Sun or another star. It begins over the day side (`comeTo`, `day` in `system/picture.js`), as a fleet doesn't land. Left alone there, nothing is written; flown off, it is as from any world he brought it to. The list of fleets at a world leaves out the one he flies.
- The own ship's quick shots are drawn 2.5 times as wide, longer and brighter from the bridge, and as before from behind (`boltSeen` in `fly/firstPerson.js`): in open space, in a battle and over the ground. What they do is the same.
- A fleet let go of while the save was some days behind the clock was shown further along than it was. Its record now has the day and hour it was left at (`fleetHelm.course`, `off`).

Played: Home Fleet at Jupiter, from Callisto to near Io, then off towards the inner planets and let go on the way; the Orionis firing between Pluto and Mars, from behind and from its bridge. Not looked at: the new shots in a battle and over the ground, and a resting fleet at another star.
