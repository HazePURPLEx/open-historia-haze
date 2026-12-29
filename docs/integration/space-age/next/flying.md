# Flying your own ship

**28 December 2026.** Asked for by the owner. First a trial page with four ships; since then **step 1 of the plan, in the game itself**: buy a ship, press Fly, go round the Earth and to the planets, land at your bases. On `claude/project-thread-0jqvrg`, with the test client of the evening of 28 December (`cecbba01c`) merged in. Not joined: the owner sees it first.

![In the game](flying-in-the-game.jpg)
![The four ships](flying-ships.jpg)

## What the owner should know first
Rules and limits, all but the first two our picks:
- A ship costs £50 million, each of the four. Life Support and a launch site of your own are needed. Both are on the Rules & AI page.
- Time goes by on the way, on the Earth as in space, by the one clock (`Live/clock.js`; till 28 December the Earth stopped as you left). Where you stopped the Earth yourself, it catches up when you go home (one ordinary skip). Nothing else flying does sends the AI anything.
- Any of the four gets you to a world as soon as the best engine you have found does. The ships differ only in how they fly and shoot.
- Nothing can hurt your ship yet. Pirates are fought in battles, and jobs bring their own targets; else only rocks fly about. (The practice drones of the first test are gone since 29 December, on the owner's word.)
- You can't fly lower than 180 km over the Earth. Landing darkens the picture and opens the base's own page.
- The map (M) and the menus (Tab) stop the ship and everything round it. Escape on either goes back to the ship.
- From the map you can fly to any world whose star has been seen, also from one star straight to another.
- After landing, leaving the ship or a skip, your ship is where you left it, and Fly begins there.
- You can change ships wherever you are, not only at a base.

**Not in it:** live time, battles, the way down through the clouds, your ship standing at the base, sound (made on another branch), the two lines for the AI.

## How it goes
- **The card** (`YourShip.jsx`): on the Earth's card, on the Fleets page, and at the top of the card of wherever he is once he has one. In a new game it says what is needed and leads there. "What you need next" has a row for it once he could buy one.
- **The cockpit** (`fly/Flight.jsx`): over the whole screen, over the map, which stops drawing. W A S D, Shift, the mouse and its left button; M the map, Tab the menus, E Land, Escape out. All of them are written on the screen.
- **The two keys** (`src/Game/Space/seat/`, the same for the ship and on foot): `seat.js` keeps who has the controls and one of three modes: `in` (he plays), `menus` (its picture stands still behind the game's own menus and the card of space) and `map` (out of sight, the map of space as ever). `useSeat({ kind, can, onEsc })` takes the seat and hears the keys, never while he types. In `menus` and `map` it holds the game's clock (`Live/clock.js holdTime`, `goOn`). Whoever uses it draws and moves nothing but in `in`, and has the class `oh-seat` with `data-mode`. `SeatBack.jsx` is the button back.
- **Fly there** (`FlyThere.jsx`): on the card of any world, land or colony picked on the map. Another world is a trip; another part of the same world only the way round it, with no days passing.
- **Where his ship is:** `age.pilot.at` (`{ place, lng, lat, landed }`), kept as he lands, leaves or opens the map. The map shows it (`zoomView.js pinShip`); pressing it goes back to the controls.
- **To another world:** `passTime` (`Live/clock.js`): the days of the way go by for the Earth and space together, and the order to go (`pilot.js withOwnTrip`) is written with the first of them, so one Undo takes both back. The light of the way (`fly/trip.js`) lies over everything while the days are worked out and the next world is made; `scene.js arrive` puts it in the place of the last. Something that needs him in the middle stops the days as in any skip: he answers it on the card and presses Fly on.
- **Home:** the same press as "Go home".
- **Kept:** `age.pilot` (`runtime/space/age/pilot.js`), an ordinary part of the space record, with its Undo.

## Trying it without the game
`node scripts/space-age/fly-test/build.mjs <folder>` makes a page (serve the folder over http). Another world than the Earth: its key after a #, as `#mars`.

## What is where
- `src/Game/Space/fly/flight.js`: all the sums, with no picture and no keys (`flight.test.js` flies it). `SHIPS` holds every number: speed, turning, guns. The Earth is 1,000 across half of it, so 1 is 6.4 km.
- `ships.js`, `shapes.js`: the four ships, in the plates of the great works (`works/real/kit.js`), each with its own shadow.
- `earth.js`: the game's own maps of the Earth, seen from any height and side, with its air, clouds and town lights; the stars, the Sun and the Moon.
- `sparks.js`: shots, fire, sparks and dust, all in one draw. `scene.js`: puts it together. `createFly(canvas, { place, calm, craft })`, then `show(dt)` or `frame(dt, held, pointer)`. `places.js` makes `place` for any world, `planet.js` draws the worlds and giants, `marks.js` says what he can land at.
- `scripts/space-age/fly-test/`: the page, its keys and what is written over the picture.

## Rules of the flying
- The Earth comes back below by itself. The lowest he can go is 180 km (`LOWEST`); the page says so when he is there.
- Rocks bounce him off, and nothing hurts him.
- Shots go to where the thing under the pointer will be, so a moving rock can be hit. A missile goes off when it passes close.
- A large rock breaks into three. What he shoots, or leaves far behind, is made up for by a new one ahead: 26 rocks.
- On a slow graphics card the picture is drawn with fewer points until it goes smoothly.

## For whoever builds on it
- A ship of another make: `createFly` and `choose` take `{ key, row, make }` (`scene.js craftOf`); `row` as in `SHIPS`, `starts` a factor on how soon it is at its speed.
- Something else to see at a place: `madeOf`, `take` and `putAside` in `scene.js`, and what it is in what `places.js` gives. Things as large as a world into `far`, the rest into `scene`.
- What happens (shots, hits) passes through one line in `frame`: `state.events.splice(0)`.

## Tried
In the built game, in Chromium, before the merge (after it only a flight from Mars to Saturn and a landing on Titan): a brand new game (what the card says), and a game of May 2016: a site built, each step from buying to the Moon, Mars, landing at Ares, off again, home with its skip; Jupiter; a trip gone on with half way; a second ship bought, changed and taken back. Undo of a flight gave the same `world.json` to the byte. Flights made no request, coming home the usual ones, and nothing in them speaks of the ship.

**Not tried:** a real graphics card, the Windows client, another star in the game itself (drawn on the test page only), a trip that something really stops half way (only the going on after it), the whole test suite. The Errant Moon is drawn with the Moon's face until the superweapons' own model is in.
