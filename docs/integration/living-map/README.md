# A living flat map: his people, what he owns and what happens, on a map that moves

**2 January 2027 · thread "Make Earth's flat map fun" · branch `claude/project-thread-372h3c`.** Built on `try/editor` `0df7aec03`.

## For the owner
Everybody in your life who has a town stands on Earth's flat map as a small face. What you own stands there too, from the whole world down: businesses, homes, plots, buildings, launch sites and vehicles. Press anything to open it. "On the map" lists it all and hides each kind. While time runs there are planes, ships, moving fronts and night, and what happens near you or yours pops up in its place. The real events of the calendar pop up in the town they happen in, anywhere on Earth, on their day.

The gold city lights are out, on your word of 2 January (18:07). The soft shade of the night stays.

## Not asked for, chosen here
- **Nobody is guessed onto the map.** Somebody with no place on their card is listed under "Not on the map"; a press leads to where it is typed. An enemy shows only if they have a card with a place.
- **Only what is near shows, and the real events of the calendar wherever they are.** Any other event pops up if it has a place on its record and that is within 60 km of him, his people or his things, or in the same region. It stays 30 days, six at most. Its words show for six seconds as it comes, and again when he points at it; otherwise it is a small sign (made smaller and calmer on the owner's word, 2 January, 18:51). An event with only a country for a place stays in Events. A war pops up where somebody or something of his is in a country that fights it, if the war is fought day by day on the map.
- **Time waits while a card is open** and goes on when it is closed.
- **The night goes round once in 40 seconds,** slower than the days, or the map would flicker. No planes before 1950. Planes and ships are only to look at; with Reduce motion they are left out.
- **"Get involved" and "Cause trouble"** open the Actions page with the first words written. Nothing happens until he finishes the sentence and adds it.
- The faces are on the Political map and the Atlas, not on the Globe, the Net or London from above.

Nothing new is told to the AI, and nothing is saved in the game but which kinds are hidden (a setting of the map).

## What changed
- `src/Game/PoliticalMap/alive/`: `people.js` (who is where), `happens.js` (what pops up), `kinds.js` (the kinds one hides), `standing.js`, `moving.js`, `ways.js`, `paintAlive.js`, `layer.js` (the canvas over the map), `Alive.jsx` (the cards and "On the map").
- `PoliticalMap.jsx`, `flatMap.js`, `lifeMarks.js`: his things show from afar, gathered into labels, businesses first, and stay there while a country is open; the map asks the layer first when something is pressed.
- `LifeHere.jsx`: a small box never lies under the new bottom bar (it looked for the old one).
- `PeopleScreen.jsx`, `personOpen.js`: the form for somebody new can open with a name filled in.
- `scripts/alive-map/`: the trial page that came first.

## The calendar's towns
- A scenario's event may have `places` (`server/scriptedPlaces.js`): a town, a building or a spot at sea. Rise to Power's 28 have one each (`scripts/scenarios/rise-to-power/towns.mjs`, and the bundled scenario made anew with it: nothing else in it is changed), and so have 73 of the 82 of the later years (`laterYears.js`). What happens everywhere, or not on Earth, has none.
- Only the map reads them, as it is drawn (`alive/calendar.js`). They are never written on the saved event, because what stands there can be looked up by the AI. A test holds that the AI is told the same with a place as without.
- A vote of the calendar is known by its own id in the save now (`live-vote-...`), so that the map knows it again.
- The days on the screen are written down a few at a time. The map takes what they bring from the clock (`liveClock.js` `told`), so an event is there on its day. "Read it in Events" is on its card once it is written down.
- "Go there" is on a card only where the map has that very town, as there is more than one Valencia.
- A place bought in London (branch `claude/project-thread-l5a8dr`) shows on this map at its own door: tried with its own code, and held by a test in `ownedOnMap.test.js`.

## Players see
Notice `2027-01-living-map`, with a look of its own. The calendar's towns have a small one of their own, `2027-01-real-events-on-the-map`, as they come a version later. Pictures: `pictures/`.

## Open
- Elections of other countries, and what Britain's leaders do after 2016, are worked out by the game and have no town yet. In a skip written by the AI an event has the place the AI gave it, and shows only near him or his.
- The scenario maker has no field for a place yet: it is written in the scenario's file, as its votes are.
- People have no picture of their own unless he gave them one: then the face is two letters.
- A project without a building isn't on the map, and a journey isn't shown as a flight.
- Not checked: a real graphics card, the built Windows client.
