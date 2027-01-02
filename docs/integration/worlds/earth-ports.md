# Landing on the Earth: choose a space port and be in it

**30 December 2026 · Worlds team · branch `worlds/earth-ports`.** Built on `try/editor` `29c335abc`. It holds `worlds/lighter-port` (pull request 71) as well: join that one first, or this one alone.

## For the owner

Near the Earth the game asks where you want to land. You press a number or click, the screen goes dark with the port's name on it, and your ship stands in that port. You get out and walk about as before. When you lift off you are back in space over that port. The ports are your own, Cape Canaveral, Kourou, Andøya and Baikonur, and your launch site if it stands somewhere else. The Earth's ground is no longer drawn, and nothing of it is fetched.

## What changed

- **The list:** `port/list.js` says which ports there are, which one is nearest to a place, and where the ship stands in each. The four real ones are taken out of `PADS` (`runtime/space/places.js`). A launch site at one of the four is that port.
- **The land round a port:** `port/plain.js`. A level field, open land, and hills, mountains or the sea on the horizon, as it suits the place. Its colour is taken from the picture of the Earth the game has already. `open/real.js` uses it when a world has `plain`; `land/scene.js` then sends no maps to the workers and starts one of them.
- **The choice:** `fly/PortChoice.jsx`, shown by `fly/Flight.jsx` under 1,000 km over the Earth while the ship doesn't fly away from it. Keys 1 to 9 while it is there, or a click.
- **Arrival and lift-off:** `land/inGame.js`, the part "The Earth". The port is made behind the dark screen, its people too, so nothing stops while he looks round. Lifted off 45 metres, he is in space over the port and all of it is let go.
- **Views from inside a ship** that stands on the Earth: the same port (`aboard/ground.js`).
- **Other worlds** go on as they were. The real ground of the Earth (`open/real.js` with maps) is still in the code, and only the test page uses it.

## Tells the AI, blocks or limits

- Tells the AI: nothing new.
- Blocks or limits (the owner has said yes to it): on the Earth one lands only at these ports and can't fly over its ground. A ship left elsewhere on the Earth stands in the nearest port.

## Tests

- New: `port/list.test.js`, six tests of the list, the nearest port, where the ship stands, and the land.
- The whole suite, once, at `14881c3cc`: 18,149 tests, 27 failures. 23 are the known ones (22 language packs, institution translations). Three fail on `try/editor` as well: "no secret rules" and "only the four that are always on are fixed", and "the skip is told the line only where there is someone it could be for". One was ours (`multiplayer/host/projection.test.js` took `world.plain` for something in a save); it is mended, and that file and all the tests of the ports, the ground and the notices were run again: 111 pass.
- Played in the built game, in Chromium without a graphics card: see below.

| Played | Seen |
| --- | --- |
| A ship that had been left in London | stands at the nearest port, his own launch site in Scotland |
| Lifting off there | in space, 460 km up |
| The list near the Earth | six ports, his own and his launch site marked |
| A click on his own port (a desert) | dark screen with its name, then the port |
| Getting out, walking, climbing in | as before |
| Leaving the ship there | written down at that port |
| Inside a larger ship at Andøya | the snowy port through its windows |
| A new flight, key 4 | Andøya, by dusk |
| The Moon, for comparison | no list; one flies down as before, and the ship was setting down with its legs out when the test ended ("Get out" not seen there) |

## What it costs

At the same spot, the field of Andøya, counted on the test page:

| | `try/editor` | now |
| --- | --- | --- |
| Triangles in a picture | 2,950,000 | 864,000 |
| Map files fetched | 339 | 0 |
| Until the ship stands there, without a graphics card | 34 s | 15 s |

Nearly all of the triangles saved are the lighter port (with pull request 71 alone: 945,000). What this change saves is the rest of the Earth: nothing is fetched, no heights and streets are measured, and nothing is made while he flies, because he doesn't. (The seconds were timed side by side while tests ran: take them only one against the other.)

## Players see

`2027-01-earth-choose-a-port`. (The notices of the port and the launch site have gone out with Windows 0.0.38 and stay as they were.)

## Open

- Not tried on a computer with a graphics card, nor in the Windows client. How long the dark screen lasts there isn't known. Here it lasted 45 to 70 seconds, with the processor doing the drawing.
- The four real ports are our own space port in the style of each place, not copies of the real ones.

## Going on: worlds/ports-ready-sooner (stands on this branch)

Done:

- The concrete and all that stands on it have a material each, which know only the kinds they draw (`port/apart.js`). In Windows' own compiler the port's material took 30 seconds; with `extra.uses` of pull request 96 it is two of about 3. The pictures are the same. Without 96 it works too, only without that half of the gain. 90 mends the bark and the empty city (9 seconds each).
- Looks: snow on the land and wheel tracks on the road of a cold port, its mountains nearer; sand on the land of a dry one; a rainforest closes at the ground, Kourou's sea is nearer (`port/list.js`); the sea is no longer a white strip (`open/scene.js` ROUGH_SEA); doors, gates, windows, lamps, a ladder on the tower and the hall's ends; a number plate for each parked car (`walk/vehicles.js` `parked`); what looks down is lit by the land that is there (`walk/air.js` landLight).

Next:

1. Look at the launch site and at a port with three Freighters on foot and from above, mend what is weak.
2. Fewer triangles in the car park (3.2 to 3.7 million in a picture with shadows).
3. Merge 96 in a copy and time the materials again; compare pictures.
4. Play it in the built game: choose a port, load in, get out, walk, take off, save and load with the ship at a port.
5. An update notice or lines in the one of the ports, the full tests once, then the pull request. When pull request 71 and the others are in `try/editor`, merge it into 76 (`land/scene.js` and `notes.js` clash).

Not tested yet: any of the above in the built game, a real graphics card, the Windows application.

### Where it stands, 30 December, 03:56

- Merged with `try/editor` at `b311299ec` (0.0.40). The choice of ports itself (pull request 76) is in there already; that pull request is closed.
- Tests: the 191 of port, open, land and walk pass after the merge. Not run yet on this branch: the notice, gradient and catalog tests, and the full suite.
- Windows' compiler, all of the materials of the port at Kourou with the cut by kinds: about 11 s together, the longest 4.7 s (one alone took 30 s before).
- The car park: about 3.2 million triangles in an ordinary picture; the 4.3 million counted before held the shadows, which are only drawn again when something moved. Left as it is.
- Looked at on the test page: the launch site, dry and cold, and the port with three Freighters.
- Played in the built game, without a graphics card (under one picture a second, so slow to fly): the launch site by day and night, getting out, walking, climbing in, lifting off, turning round, the question and its six places, Kourou by its number (33 s until the ship stood there), and a saved game opened again with the ship at the launch site.
- Next: at Kourou, look why the forest stands far off from the field in the game (on the test page it closes round the port); get out, walk and lift off there; save and load with the ship at a port; then a notice of its own (new id, at the top), the tests, the pull request.

### 30 December, from 06:25

- Merged with `try/editor` at `711e4acb7` (0.0.42). The sea of the Earth's ports and the swell of the coast of columns are two different waters (`open/scene.js` waterStuff): never both at once.
- Thick woods ended on one side, on any world: up to 9,000 far trees are drawn, and the first of the list were taken, in the order in which the squares had been worked out. Now all within 350 m are drawn and of those further off so many that it fits, evenly all round, each as much wider (`walk/strewn.js` evenly, with a test). As many triangles as before.
- The woods round a port came some seconds after the ship stood there: `stand` set everything down, and the first picture counted the place anew and threw it away. It is counted before now (`land/scene.js` stand). It holds for every measured or level ground on which a ship is put down by the game.
- The notice: `2027-01-space-ports-finished`.

### Report: `worlds/ports-ready-sooner` into `try/editor`

- **What it is:** mends and finishing of the space ports of the Earth, no new feature. Two materials that each know only what they draw; the land, sea, hall, tower and number plates; woods that close all round; the forest there from the first picture; the notice.
- **Tests:** the full suite once, on the merge with 0.0.42: 18,337 tests, 26 failures, all of them on `try/editor` too (22 language packs, institution translations, the two of the rules' list, the line of the skip). After the merge with 0.0.43 (`24f5623a6`): the 244 of port, open, land, walk, notices, gradients and catalog pass.
- **Windows' compiler:** all materials at Kourou about 11 s together, the longest 4.7 s; one alone took 30 s before.
- **Played in the built game, on the merge with 0.0.42, in Chromium without a graphics card:** Kourou, Andøya, Baikonur, Cape Canaveral and the player's own port chosen by their numbers one after the other, landed at and left again; walked at Kourou and at the player's own; 33 to 38 s from the press until the ship stood there. Left the ship at the player's own port, closed the game, opened it again: it stands there.
- **Not tested:** a real graphics card, the Windows application, the merge with 0.0.43 in the built game.
- **Saves:** nothing new is saved.

### 2 January 2027: no stops where people come into sight

- **What it is:** the finished `worlds/ports-no-stops` (`e59059a65`), on the newest `try/editor`. No new feature.
- **Before:** the game stood still at Kourou when the port came into sight and again when one came near the people there: what draws them, and their shadows, was only made the moment it was needed. Two such pieces at landing, three near the people.
- **Now:** the port is made ready together with its shadows (`land/scene.js` bring, `zoom/madeReady.js` joinsReady). Each of the people is made ready beside the game and comes as soon as that is done (`streets/strollers.js`, `ready`; `port/people.js`). Other places that use `createStrollers` are as before: they don't pass `ready`.
- **Mended on the way:** the first version of this waited for all 13 people before it showed one. On a slow computer, where each takes half a minute and more, the port was empty for many minutes.
- **Played** in the built game, in Chromium without a graphics card: landing at Kourou, out, across the field: none of these late pieces; a worker walks there. Cape Canaveral was played before the last change only. What is still made at landing are four small ones for the light of the sky (8 to 15 kB), as before.
- **Not tested:** a real graphics card, the Windows application.
