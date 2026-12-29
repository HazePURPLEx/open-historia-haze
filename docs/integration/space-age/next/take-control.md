# Space age: taking control of a ship on its way

**29 December 2026 · the thread "Take control of ships mid-flight" · `claude/project-thread-7awtm1`.** The owner, 29 December: "you should be able to swap to a ship when its flying somewhere over time so you can take control even your own ship".

## For the owner
Press your own ship or a fleet while it flies between two planets, then **Take control**. You are in its cockpit where it is at that moment, on the same day. In a fleet you pick the ship first, and the rest of the fleet flies round you. Fly where you like. **Let go** (Esc), and it carries on by itself to where it was sent, from where you left it. M opens the map, and there you can press another ship and take that one instead.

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
- How each kind handles is our own pick (`MOVES` in `convoy.js`): a scout is quick, a flagship slow and heavy. Only cruisers and flagships shoot.

- In the hyperdrive the world one points at, within 8 degrees, draws the ship's nose onto it. It holds for every ship, the own one too. The distance halves every 0.6 seconds there, so a small miss grew faster than a slow ship could turn, and one flew past. One can always steer away. The number is on the Rules & AI page, "Flying between the planets" (`w-pull`).
- In the cockpit the name of the world the ship is bound for is written before nearer ones, so it is always there to be steered at.

## Not there
- Ways to another star: those fleets have no button, and the own ship keeps "Fly on". The open space one flies in ends at the edge of the solar system so far.
- Landing, docking, jobs and meetings with a fleet's ship.

## Mended on the way
Time went on by itself after leaving a ship with the hyperdrive on (`Live/clock.js`, `offWay`). A fleet flown further away than it had set out from was shown on the map as if it had come nearer (`helm.js`, `course`).

## Not changed
The AI is told nothing new. A fleet on its way keeps two more numbers in the save, only once it has been steered: how much of the way is behind it, and since when (`had`, `on`).

## Checked
Played in Chromium: a flagship and a cruiser, a swap from the own ship into a fleet's, to Mars with the whole fleet, letting go on the way, at a world and with the hyperdrive on, and the save after a reload. Not tried: a real graphics card, the Windows client.
