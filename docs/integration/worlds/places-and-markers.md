# Places and markers: bars, banks and shops on the map, and markers of your own

**30 December 2026 · Worlds team · `claude/project-thread-obad4h`.** Built on `try/editor` `29c335abc`.

## For the owner
Press Places at the bottom of the map: the Atlas comes in close where you are and shows the bars, restaurants, banks, shops, hotels, gyms and theatres of that town by their real names. Press one and Go there, and you are there for the day. In a bar you have a drink or spend the evening with someone, at a bank you take out cash or pay it in, in a shop you open the Shop, at a gym you train, in a hotel you stay as long as you say, and anywhere you plan something. Press Markers to put markers of your own on the map, with a name and a colour. None of it needs the AI.

## What changed
- `src/runtime/placeKinds.js`: which kinds there are, by the street map's own fields. A place's name never decides anything.
- `src/runtime/townPlaces.js`: being at a place, a drink, training, a plan there. It uses the going, the money, the drinks and the week the game already had.
- `src/runtime/ownMarkers.js`: the markers, `ownMarkers` in the world, private, in the history of changes and in Undo.
- `src/Game/PoliticalMap/places/`: the drawing and the cards. `flatMap.js` and `PoliticalMap.jsx` open them.
- `src/Game/PoliticalMap/plots/`: the worker that reads the streets also reads the places in the same tiles, so nothing more is downloaded.
- `rules/numbers.js`: "A drink at a bar or a pub on the map costs £6", on the Rules page.
- On a phone the map now counts the bar of six under a card as covered, so what is pressed stays in sight. This also holds for the cards of countries and provinces.

## Tests
- 16 new tests: `townPlaces.test.js`, `ownMarkers.test.js`, `places/places.test.js`. The full suite, run in two parts. 26 fail, and all of them failed before: the 22 language packs and the institution translations, two tests of the rules list, and one of the skip's nights that expects old words. One more failed because of this work (markers had no label in the history of changes); it is mended and passes.
- Played in Chromium with a pretend AI, at 1600 by 900 and at 390 by 844: each kind of place, the evening up to the room being got ready, a plan, a hotel for a week, markers put, moved, changed and deleted, a day's skip, and Undo of the turn.
- AI requests: no new sentences. In the skip's request only the lines of the week name the places, for example "Training at London Fields Lido, London" and "Drinks at Empire Tavern, London with Clemency Ashworth". No marker is in any request. What people he talks to and the Advisor are told of today carries the place too: "Today, Friday 2016-04-08: at Empire Tavern, London."
- Weight: while the map was dragged about in London, drawing the places took about 1 ms a picture on the processor. Reading a tile takes about 0.03 s, in the worker.

## Players see
Update notice `2026-12-places-and-markers`. Pictures are in the project's chat, not in the repository.

## Open
- Not checked: a real graphics card, Android and the native app, and playing with others.
- Small villages and some countries have few places on the street map. It is the map of 2026, so some places are newer than 2016.
