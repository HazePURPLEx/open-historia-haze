# A living flat map: his people, what he owns and what happens, on a map that moves

**2 January 2027 · thread "Make Earth's flat map fun" · branch `claude/project-thread-372h3c`.** Built on `try/editor` `0df7aec03`.

## For the owner
Everybody in your life who has a town stands on Earth's flat map as a small face. What you own stands there too, from the whole world down: businesses, homes, plots, buildings, launch sites and vehicles. Press anything to open it. "On the map" lists it all and hides each kind. While time runs there are planes, ships, moving fronts and night, and what happens near you or yours pops up in its place.

The gold city lights are out, on your word of 2 January (18:07). The soft shade of the night stays.

## Not asked for, chosen here
- **Nobody is guessed onto the map.** Somebody with no place on their card is listed under "Not on the map"; a press leads to where it is typed. An enemy shows only if they have a card with a place.
- **Only what is near shows.** An event pops up if it has a place on its record and that is within 60 km of him, his people or his things, or in the same region. It stays 30 days, six at most; after a week only its sign is left. An event with only a country for a place stays in Events. A war pops up where somebody or something of his is in a country that fights it, if the war is fought day by day on the map.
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

## Players see
Notice `2027-01-living-map`, with a look of its own. Pictures: `pictures/`.

## Open
- **In live time few events pop up,** because the calendar's real events have no place on their record. Events of a skip have one. Giving the calendar's events their towns would fill the map; it needs no word to the AI.
- People have no picture of their own unless he gave them one: then the face is two letters.
- A project without a building isn't on the map, and a journey isn't shown as a flight.
- Not checked: a real graphics card, the built Windows client.
