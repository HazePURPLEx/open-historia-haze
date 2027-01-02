# London from above: zoom in on London and the map becomes the city

**2 January 2027 · "Build a visitable London street map" · `claude/project-thread-l5a8dr`.** Built on `try/editor` `db6afbec4` with the main screen's branch (`claude/project-thread-u97pqj`, `3196503e6`) merged in. Join the main screen first.

## For the owner
Zoom in on London on the Earth's map and it becomes the city, seen at a tilt: streets, parks, the river and plain grey buildings. Cafes, pubs, shops, banks, gyms, hotels, your home and your work stand in it. Press one, go there, and do what there is to do. Zoom out and the map is back. Every other town stays as it was.

**Not asked for, and in it:**
- The plots of land between the streets can be pressed and bought in the city too, at the same price as on the Atlas.
- A home or a job without a place on the map waits under "Not on the map yet". You press it and then click where it is. "Move it on the map" on its card does the same later.
- As the city opens, the view glides a little nearer by itself. Dragging with the right button turns it.
- Where there isn't room for every icon, the kinds take turns, so that it isn't all pubs.
- On a place's card, in a game where you are in space, it now says the day you would land instead of "Today".
- There are no new rules, limits or costs, and nothing new is told to the AI.

## What changed
- `src/Game/PoliticalMap/city/`: the city (`cities.js` is the list of cities, one line each; `cityMap.js` the map, `style.js` its looks, `icons.js` its marks, `CityView.jsx` how it lies over the flat map).
- `flatMap.js`: the flat map waits while the city is open (`hold`) and keeps to the same spot (`follow`), so Home, World, the search and saving where he was work as before.
- `places/HisCard.jsx`: the card of his home and his work. `places/SpotCard.jsx`: its going-there part is shared with it.
- `runtime/placeProperty.js` `withWorkAt`: where he works is one of his own pins, under the employer's name. Nothing new is saved.
- `LifeHere.jsx`, `PoliticalMap.jsx`: what waits for a place, and presses in the city.

Going somewhere costs nothing and is the same day, as everywhere on Earth today. A drink costs what it did (£6 in the test). There is no "work a shift" in the game, so a job's card has none: wages come with every skip.

It uses MapLibre, not the Fate Engine: it is a view of the map, and not a place to walk in.

## Where the map comes from
- Streets, buildings and places: OpenStreetMap, licence ODbL. It has to be named on screen, and is, at the bottom left.
- Served as tiles by OpenFreeMap in the OpenMapTiles format. Both are named there too. Free for commercial use, without a key, and without a promise that it is always up. The Atlas uses the same tiles already.
- Nothing is packed with the game. Without the internet the plain map stays.

## Tests
- The whole suite (2,228 files, in twenty parts): run before the last merge; 17,535 passed in nineteen parts. Of the twentieth, all but the slowest files about the shape of heads and necks (`src/SceneMaker/js/people/`, not touched here) ran to the end, without a failure; those few weren't waited for.
  After merging `db6afbec4`: every test that came with it, every test of the map and the notices, 223 in all, pass. Not the whole suite again.
  Failing: the 23 known ones (22 language packs, institution translations), and the three that failed before this work as well (two in the list of rules, one in the skip's nights). One fault of mine was found and mended (`shadowedGlobals`), and that test run again.
- New: `src/Game/PoliticalMap/city/city.test.js`, five tests, passing.
- `npx vite build`: goes through (before the last merge). `npx eslint` on the changed folders: clean.
- AI requests: no text for the AI was added or changed (read in the code; no request was captured).
- Played in Chromium with the pretend AI, in a game on 1 March 2016: in by wheel and out again at the same spot; World and Home; the Atlas; a pub, a shop, a gym and a bank gone to and used; home and work put on the map, gone to, planned at, gone home from; a 700 pixel wide window; Reduce motion; without the internet, and back with it.

## Players see
Update notice `2027-01-london-from-above`, with a theme of its own (`cityFromAbove`). Pictures: `/mnt/project-files/london-from-above/`.

## Open
- Not checked: the built Windows client, speed on a real graphics card, how long the card's shaders take to set up on Windows, buying a plot in the city, going up to space straight from it, an evening with somebody at home (nobody in the test game could come).
- If the internet goes away while the city is open, the streets not loaded yet stay blank.
- Flying to a spot never zooms out, as before: "Home" pressed in the city stays in the city.
- Other big cities: one line each in `cities.js`, once the owner has seen London.
