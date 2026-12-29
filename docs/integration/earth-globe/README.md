# Earth's globe: the Earth as a real ball, beside the maps

**29 December 2026 · Claude, "Show Earth as a real globe" · `claude/project-thread-1wnhld`.** Built on `try/editor` `f8165293a` (0.0.29).

## For the owner
Menu, Globe shows the whole Earth as a ball. Turn it, zoom from orbit down to a country, and the ground gets finer as you come nearer. Borders, names, war zones and armies are on it, and a click opens the same cards as on the Political map. Zoom out past it and you are in Space; come back and you are on the globe. Political, Atlas and The Net are as they were. It is not the 3D Globe you had taken out (`docs/integration/globe-option`): that one was another map engine; this is the present map, drawn on a ball.

## Added without being asked
- You can't come nearer than about a province. The ground's pictures are not finer than that.
- The clouds are made up, and seen only from far off. There is no real weather in them.
- The sun always stands over your shoulder, so what you look at is in daylight. It doesn't follow the game's clock.
- The countries' colours lie thinner over the ground the nearer you are, and other countries go quiet while one is open.
- Settings, Map names whose pictures these are. Their licences ask for it.

## What changed
- `src/Game/PoliticalMap/onBall.js`: the sums of the ball, put in under the map's own, so all that asks "where is this place" works on both.
- `src/Game/Globe/`: the ball's drawing (`ball.js`, WebGL2, no library), Earth's pictures (`earth.js`), credits. Nothing in `ball.js` is about the Earth: another world needs only a list like `earth.js`.
- `src/Game/PoliticalMap/flatMap.js`, `paint.js` and the layers over them: the countries are painted flat and worn by the ball; names, armies and marks are drawn over it.
- The fourth map in `MapModeSelector.jsx`, `settings.jsx`, `store.js`.
- `src/Game/Space/walk/vehicles.js`: the cars from the street pictures. Nothing uses them yet; they are for the streets that come later.
- `public/earth/globe/`, 21 MB; made by `scripts/globe/`.

## Tests
- All test files, in two halves: the 27 known failures and one of mine (a file called `world.webp` read as a part of the world's record in `projection.test.js`); the file has another name now and that test passes.
- `src/Game/PoliticalMap/onBall.test.js` is new: the ball's sums there and back, over the poles and round the Pacific.
- Played in the built game with a war between Egypt and Libya under way, in Chromium without a graphics card.
- One step of a turn takes the page 8 ms from far off and 2 ms from near; it was 138 ms before the countries were kept from being painted anew.
- Missile strikes start and land where they should, seen on the running page with two made-up ones.
- AI requests: unchanged. Nothing here touches what is sent; read in the diff, not captured.

## Players see
Notice `2027-01-earth-globe`.

## Open
- Not known: speed on a real graphics card. Here everything was drawn without one.
- Not checked: fleets and orbits over the globe, squads, life marks, turf, a phone.
- Landing a ship on the Earth: [landing.md](landing.md). Next: cities and streets.
