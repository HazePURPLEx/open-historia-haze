# Space stations: build one, dock, and walk its street

**28 December 2026 · thread "Add space stations to the game" · `claude/project-thread-ymib7l`.** Built on the joined branch `claude/project-thread-smw9wf`, as it was at `25d572411`, with the jobs and police of `claude/project-thread-3pm0nc` (`88fb46dd7`) merged in, and since then `f54d5f18c` (the open solar system, crew, space for a country, the new ships).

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

9. The grey station's ring is three times as broad as in your file, so the street fits in it, and it has a harbour on its tower that we added. It turns. The white and gold one stands still, so that ships can dock at all four of its blocks.

Your two stations are the Wheel (grey) and the Twin wheel (white and gold): your yes, 28 December, 21:32. The dark one with four blue wings is the Outpost, without the two little ships beside it.

10. The burning core you sent (Inferno Core) stands in every large harbour, by the lift, as the station's power plant. It is there to be looked at: nothing depends on it.

11. The surfaces of your two large stations are built plate by plate after your files, because the files smeared from near. The white and gold one has its arms straightened, and the grey one's spokes stand evenly over the lifts.
12. At most five people are in a harbour: one pushes a cart, one works at your ship, one stands watching, the others walk about.

Every number is on the Rules & AI page under "Space stations".

## What changed
- Records and rules: `src/runtime/space/age/stations.js` (who owns what, sizes, money, who gets in), `buying.js` (the market), `stationFolk.js` (who is about and what they say), `STATION_NUMBERS` in `rules/numbers.js`.
- Drawing: `src/Game/Space/stations/` (`look.js` outside, `hall.js` the harbour, `street.js`, `inside.js` and `bend.js` the street, `beyond.js` what is seen outside, `near.js` docking and keeping clear, `solid.js` what of each people's station is solid, worked out from its own plates, `wayIn.js` a free way round it). A new look is solid by itself; `near.test.js` flies into the harbour of every one from all sides.
- The outside of the two large ones is built in plates: `slabs.js` (plates, windows with rooms behind them, pipes, and their paints), `rings.js` (rings, arms, harbours out of them), `wheel.js` and `twin.js`. The scans of both are out of the game; the Outpost still is its model (`public/space-age/stations/outpost.*`, `models.js`), made of the owner's file Cosmic Crossroads.
- Other peoples' stations: a station's row can have a `look`, one of `LOOKS` in `look.js` ({ size, parts, paints }), on the street, spokes and docks of a size. No row has one yet.
- Whoever works in a harbour: `hands.js` (cart, mender, watcher, strollers), `atWork` for their clothes.
- Two more sets of shared parts, `wall` (26) and `works` (10), in no room yet.
- The job board says so when there is no work; the prompt for a lift comes three metres earlier in the harbour and two in the street, and wins over "Fly out" where he looks at the door.
- Crates, machines and small metal parts for everybody: `public/space-age/parts/` (`crates`: 22, `metal`: 37), read by `src/Game/Space/parts/parts.js`, made by `scripts/space-age/parts/make.mjs` out of the owner's Sci Fi Cargo And Machinery Set and Greebles 5 (Meshy, CC0). Two more sets shine by themselves: `neon` (a gate of light, two neon walls, a rack for weapons; out of Neon Barrier, neon front barrier, neon base wall and Gaming Wall Display Rack) and `power` (the power plant, out of Inferno Core: 7.3 million triangles made 26,000; `parts/power.js` puts it together and lets its fire flicker, evenly with Reduce motion). In metres. ![Neon](neon.jpg) ![The power plant](power.jpg) ![The crates](crates.jpg) ![The metal parts](metal.jpg) Since 29 December also `works` (ten machines that stand free: crane, cabin, stands on legs, generator, switches, grating, ladder, tube, mast; from Industrial Equipment Concepts, a sign and small writing painted over) and `wall` (26 more for walls and hulls, from Greebles 3), both Meshy, CC0. No room uses these two yet.
- The clean-up of 28 December, 22:13 ("those weapons and bases inside buildings need a clean up"): `plates.js` has steel deck, plates, gratings, cased lamps, shopfronts and lift feet for the harbour and the street; `stands.js` says what stands about in a harbour, the same for whoever walks in it and whoever flies up to it. A wide ship's legs stand under its body and no longer go through a fin (`land/ship.js`). ![Before and now](before-and-now.jpg)
- The open solar system: `fly/scene.js` hangs a world's stations over it as he comes to it and turns them with it; leaving a station begins before its harbour (`system/inGame.js`, `docked`). Police look through his ship on the day he arrives by himself too (`police.js`, `withCome`).
- A station throws its shadow on itself twice as finely as a ship, with smooth edges (`shadow` in `fly/ships.js`; ships are as they were).
- Walking about in it: `aboard.js` and `StationWalk.jsx`; the counters in `counters.jsx`; the cards in `StationsHere.jsx`. An Outpost has no street: its counters are on the card.
- Flying: `fly/scene.js` and `fly/Flight.jsx` dock, and tell distance and speed in metres beside a station.
- The map of space draws every station round every world (`spaceView.js`, `zoom/shipsOn.js`). A press opens its card. A docked ship is shown with its station.
- Light in the harbour and the street: `src/Game/Space/human/lamplight.js`, up to eight lamps worked out in the shader (no real lights, so it costs next to nothing): `createLamplight(list).on(material)`. From outside the same pools are in `stands.js` `lampsIn`. Every ship that stands has real legs (`land/ship.js`), also on planets.
- A station pressed on the map has the small card of the clear view: whose it is, how many live there, what it brings, and one button. Where his ship is over another world that is Go there or Fly there; over the same world it is **Dock**, and his ship comes to it and goes in by itself; docked there it is Go aboard, or Counters at a small one (`stations/door.js`, tried in the game). ![The small card](card.jpg)
- One length for everything: 6.4 m to a length of the flight (`src/runtime/space/shipSizes.js`). The Kestrel is 16 m long, a person 1.8 m, a Wheel 270 m.

## Tests
- The whole suite after the last merge (0.0.27 in it), in four parts: only failures that the joined branch `25d572411` has as well (language packs, institution translations, "no secret rules", and the three that look for sentences the owner has changed himself: `rules.test.js`, `foundPeople.test.js`, `skipNights.test.js`).
- After joining `888e80dea`: 17,474 tests, 28 fail. 27 are the known ones; "every number of the game can be locked" fails because of the crew's numbers (`crew-…` is no form `server/gameRules.js` knows), which came with that merge.
- With `f54d5f18c` in it (Orionis, Raptor, Vesper): both ships looked at in the harbour and docking, on the test page. A station waits for such a ship's files (`foundReady`), or the harbour would never open.
- `npm run build` finishes. eslint: no errors.
- Played in Chromium (dev server, a new game, Dev mode for the money): built a Wheel round the Earth, flew up, docked, lift, street, bar, market (bought and sold crops), workshop, rooms, a talk in the street, map and menus and back, flew out. A Twin wheel and an Outpost round the Moon and a Wheel of France's round Mars were put into the save by the game's own functions: both streets and the yard; a delivery taken from the Moon's board, flown to Mars, handed over and paid; France at 10 of 100 said no, at the dock and on the card, and at 60 let him in.
- With the owner's two stations in: flown up to the Wheel round Mars, docked, harbour, lift, street, back, flown out and docked again. The Twin wheel's outside, harbour and street were looked at on the test page (`scripts/space-age/station-test/`), not flown to in the game.
- After joining the open solar system: out of France's Wheel at Mars and back to it; from the Moon to the Earth by hyperdrive by hand, up to the Wheel there, docked, out of the ship, and out of the harbour again. The film `space-age/stations/docking.mp4` in the project's files is that, out of the game itself.
- Not checked: how fast it runs on a real graphics card. Here it is drawn without one.
- AI requests: nothing here asks the AI for anything or tells it anything.

## Players see
The update notice `2026-12-space-stations`, four pictures (Mars, Saturn, and the two stations by themselves: `public/space-age/stations`).

![Docking at a Twin wheel](docking.jpg)
![The way in](harbour-outside.jpg)
![Your ship in the harbour](harbour.jpg)
![The market](market.jpg)

## Open
- Hiring at the bar waits for "Give your ship a crew": its panel goes into `Bar` in `counters.jsx`.
- The workshop has nothing to mend yet, because ships keep no damage. That comes with the battles, and so does losing a station to somebody.
- A home of your own in a station isn't built. Rooms lets him stay.
- No built-in scenario has stations of others at the start. A scenario gives them in `age.stations` (`owner`, `size`, `place`, `free`).

## Stations of other peoples

A look (`stations/look.js` `LOOKS`) is another outside, harbour and street on the wheel's skeleton: `pearl` for the Liss (`pearl.js`, `tide.js`, `tideStreet.js`, `tideHall.js`), `bronze` for the Kessari (`bronze.js`, `bazaarStreet.js`, `bazaarHall.js`, with the parts of their city in `walk/brass/`), `trench` for the Naiun (`trench.js`, `trenchStreet.js`, `trenchHall.js`, with the materials of their city in `walk/deep/` but without its dark water), `lantern` for the Velune (`lantern.js`, `lanternStreet.js`, `lanternHall.js`, with the parts and materials of their town in `walk/dusk/`; material numbers of its own: 49 leaves, 98 lantern paper, 99 boards), `green` for the green Liss (`greenLiss.js`, `grown.js`, `hollowStreet.js`, `hollowHall.js`; material numbers 41 to 47, and 98 for its lit buds). `tones.js` says what a look may give. Counters, lifts, ways and docks are at the same places in all of them; `inside.test.js` holds that. In the Kessari's street the last 19 metres are the darker corner behind heavy cloth. It is only a place: nothing is sold there and no rule goes with it. In the Naiun's harbour a heart of ice stands where others have their power plant, and down the middle of their street grow beds of coral. In the Velune's harbour it is a great lamp, and beds with hanging trees stand down the middle of their street. In the harbour of the green Liss it is a drop of resin held by roots, and small trees grow down the middle of their street. All of these are only looks.
