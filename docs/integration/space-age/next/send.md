# Space age: sending things on the map

**28 December 2026 · the thread "Command fleets on the map" · `claude/project-thread-qd46us`.** The owner, 28 December: "The fleet commands should be you seelect the ship and tell it where it goes".

## For the owner
Press a fleet on the map of space, then press the planet, moon or star it should go to. It sets off at once. While you point at a place you see the way there and the day it arrives.

![Pointing at Mercury](send-1-pointing.jpg)
![On its way](send-2-flying.jpg)
![To another star](send-3-to-a-star.jpg)

## How it works
- `src/Game/Space/send/movers.js`: what can be picked and sent, and what it has to say of a place. One line there for each kind; `fleet.js` is the first.
- `SpaceMap.jsx` tries what is under the pointer on a copy (`mover.sees`), shows its road (`shipsOn.js`, a plan with `aim`), and writes the order down with the press, with its Undo.
- `zoomView.js` tells it what is under the pointer (`onAim`) and what was pressed (`onSend`), only while `sends`.
- A press sends "Go somewhere", the same order as on the fleet's card. Trade, settlers, making a world green and orders over a country are still given on the card.

## Rules of it
- Where the fleet is already, a press is an ordinary one: the map goes there.
- A press on a star means the world there where people of his live, or else its first world. The Sun means the Earth.
- With something picked, a planet is pressed within 48 points of it, not 90, so that a press in the empty dark sends nothing.
- A fleet that is under way keeps to the rule there was: it turns round or goes on to its next port, whichever is sooner. The line says which world it comes to first.
- The fleet stays picked while he goes in and out, by the wheel, the bar at the side or the path at the top. Escape lets it go.
- A press on several fleets at one place opens the list, and the map stays where it is while he picks one.

## Not changed
The AI is told nothing new. Nothing new is kept in the save.
