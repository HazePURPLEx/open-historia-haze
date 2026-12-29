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

## A trip that takes no time is flown too
29 December, the owner: "didnt we say ships to fly across sectors when you order them atm they just telelport". In Dev mode, through a star gate, by the Far Door and with the late engines a fleet is there the day it is sent, and the map had nothing to show; a road of a day or two was cut off when the next day came.
- `src/Game/Space/ships/glide.js`: `sentAtOnce` finds those that came somewhere else though no day went by (not by an Undo), `flightOn` makes one flight of whatever comes on top of it, so a fleet goes on from where it is seen to be. A whole road takes 4.5 seconds, never more than 8 for several. `zoom/shipsOn.js` keeps the `flights`.
- It is only a picture: the record has the fleet where it always had it, and Undo puts it back at once. The small card says "On its way to" until it is seen to arrive. With Reduce motion it is there at once, as before.
- Sent from out of the picture, the map goes out to where all of the road is seen, and the fleet waits for that.
- `zoom.onWay(id)` says how far one is seen to have come: `{ from, to, share }`, or null in port.
- Superweapons have their own flights (`weapons/flights.js`).

## Rules of it
- Where the fleet is already, a press is an ordinary one: the map goes there.
- A press on a star means the world there where people of his live, or else its first world. The Sun means the Earth.
- With something picked, a planet is pressed within 48 points of it, not 90, so that a press in the empty dark sends nothing.
- A fleet that is under way keeps to the rule there was: it turns round or goes on to its next port, whichever is sooner. The line says which world it comes to first.
- The fleet stays picked while he goes in and out, by the wheel, the bar at the side or the path at the top. Escape lets it go.
- A press on several fleets at one place opens the list, and the map stays where it is while he picks one.

## Not changed
The AI is told nothing new. Nothing new is kept in the save.

## Your own ship, and time starts by itself
29 December, the owner: "is it just not possible to select my ships or the fleets and just click where to go, my ship should be easily clickable and fly where needed".

Press your ship, press where it goes: two presses, on every zoom from the Earth and its Moon out to the whole galaxy, and from the cockpit after M. Before, it took four (the planet, "Go there", "Go", play). A fleet took three (the fleet, the goal, play) and takes two.

![Your ship, and the way to Uranus](send-4-your-ship.jpg)
![Turning on the way](send-5-turning.jpg)

- `send/ownShip.js` is the mover of the own ship, `runtime/space/age/ownWay.js` gives it to the map as a fleet (`OWN_SHIP`). It is the same trip as before (`withOwnTrip`), in as many days. "Fly there" on the cards stays as it was.
- Round the Sun it can be sent somewhere else on its way: it turns where it is (`him.by`, `him.on`) and goes straight on from there. On its way to a star it turns round for home only.
- "Turn back" stands on the strip while something is on its way, and on the card of the world he is bound for and of the Earth. Turned round on a way to a star it is seen where it was (`had`, helm.js), no longer in the middle of its road.
- A journey of ten years or more (`send/longWay.js`) is asked about once at the place he pressed. On a world's card the button says how long it takes.
- Time that stood still goes by itself till what he sent is there, and stands again (`sendOff`, `Live/clock.js`): a day a second, or a month a second for the own ship on a way of more than 30 days. Time that ran already goes on as it did. What he sends sets off on the day he sees.
- With something picked, the small card is a slim strip at the top; "More" and the choices open it as a card.
- A second press on the own ship does nothing, however near a planet is.
- Coming home to an Earth he had stopped is asked first, as it catches up in one skip.
- Kept in the save: `him.by` and `him.on`, for a ship sent elsewhere on its way. The AI is told nothing new.

## Small things found in play, mended after
- "Find me" goes to his ship while it is on its way, picked, with all of its road in the picture (`Game/Space/findHim.js`); without a ship of his own, to the road he is on, and aboard his flagship to the flagship. It showed London.
- The strip names where he goes as his card does ("Callisto"), not the world that is on ("Jupiter") a line below.
- A trip of no days is said to be under way till the ship is seen to arrive, as with a fleet (`aloft`).
- A ship that waits to leave says when, not "Flying round" and "Press where it should go".
- What the days bring stands below the strip, at the right, and not over it (`Live/liveTime.css`).
- "Take it back" is the last line of the strip on the day of the order.
- "Which ship do you fly?" left open while the fleet came in kept the card beside the fleet, over the planets: it goes with the question now (`near/FleetNear.jsx`).
