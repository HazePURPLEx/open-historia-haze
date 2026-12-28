# Space stations: build one, dock, and walk its street

**28 December 2026 · thread "Add space stations to the game" · `claude/project-thread-ymib7l`.** Built on the joined branch `claude/project-thread-smw9wf`, with the jobs and police of `claude/project-thread-3pm0nc` (`88fb46dd7`) merged in.

## For the owner
You can build a station round any world you have reached, in three sizes. You fly up to it, press E, and your ship docks by itself. You get out beside it in the harbour, take the lift down, and walk the street: bar, workshop, market, rooms and a job board, and a yard on the largest. Others can own stations too, and turn you away if they think badly of you.

You said yes to the page with its seven limits on 28 December, 19:40. What you were not told of, found while building it:

1. The street has a wall across each end, so you walk about 250 metres of it, not all the way round.
2. You can't use weapons inside a station yet.
3. People in the street say lines written by the game. Talking to them with the AI needs your yes to its words first.
4. A new station fills up over 24 months, and brings less until then.
5. An owner turns you away under 25 of 100. A free station takes anybody.
6. A market has three goods. The price is higher where a world is poor in them and lower where it is rich, and it doesn't fall however much you sell.
7. Giant rocks stay clear of a station, and nobody can fly through it.
8. At most eight people are drawn in a street at once.

Every number is on the Rules & AI page under "Space stations".

## What changed
- Records and rules: `src/runtime/space/age/stations.js` (who owns what, sizes, money, who gets in), `buying.js` (the market), `stationFolk.js` (who is about and what they say), `STATION_NUMBERS` in `rules/numbers.js`.
- Drawing: `src/Game/Space/stations/` (`look.js` outside, `hall.js` the harbour, `street.js`, `inside.js` and `bend.js` the street, `beyond.js` what is seen outside, `near.js` docking and keeping clear).
- Walking about in it: `aboard.js` and `StationWalk.jsx`; the counters in `counters.jsx`; the cards in `StationsHere.jsx`. An Outpost has no street: its counters are on the card.
- Flying: `fly/scene.js` and `fly/Flight.jsx` dock, and tell distance and speed in metres beside a station.
- The map of space draws every station round every world (`spaceView.js`, `zoom/shipsOn.js`). A press opens its card. A docked ship is shown with its station.
- One length for everything: 6.4 m to a length of the flight (`src/runtime/space/shipSizes.js`). The Kestrel is 16 m long, a person 1.8 m, a Wheel 270 m.

## Tests
@@TESTS@@
- Played in Chromium (dev server, a new game, Dev mode for the money): built a Wheel round the Earth, flew up, docked, lift, street, bar, market (bought and sold crops), workshop, rooms, a talk in the street, map and menus and back, flew out. A Twin wheel and an Outpost round the Moon and a Wheel of France's round Mars were put into the save by the game's own functions: both streets and the yard; a delivery taken from the Moon's board, flown to Mars, handed over and paid; France at 10 of 100 said no, at the dock and on the card, and at 60 let him in.
- Moved from world to world by changing the save, not by flying there.
- Not checked: how fast it runs on a real graphics card. Here it is drawn without one.
- AI requests: nothing here asks the AI for anything or tells it anything.

## Players see
The update notice `2026-12-space-stations`, four pictures.

![Docking at a Twin wheel](docking.jpg)
![Your ship in the harbour](harbour.jpg)
![The market](market.jpg)
![The notice](notice.jpg)

## Open
- Hiring at the bar waits for "Give your ship a crew": its panel goes into `Bar` in `counters.jsx`.
- The workshop has nothing to mend yet, because ships keep no damage. That comes with the battles, and so does losing a station to somebody.
- A home of your own in a station isn't built. Rooms lets him stay.
- No built-in scenario has stations of others at the start. A scenario gives them in `age.stations` (`owner`, `size`, `place`, `free`).
