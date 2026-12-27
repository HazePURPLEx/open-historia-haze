# The one map, part D: what is there and what is left

## Done
1. **The four lines** (`src/runtime/space/age/lines.js`, figures in `dials.js` `LINE_DIALS`). `LINE_STAGES` and `LINES` are lists, so one more of either is a row. `richOf(key)` is how good a place, a star or the Sun is at each line, `richSaid(n)` its word. `barsAt(world, key, date)` gives null until a line has a `sum(world, key, date)`: the economy adds that, and the bars show. Nothing is kept in a save.
2. **The flat Moon and Mars are gone**, with their buttons, `mapBody.js`, `MoonLayer.jsx`, `moonFeatures.js` and "See the ground there". The Moon or Mars pressed in the Earth's sky opens Space there. Search, an event's place, the Net and putting a property on the map shut Space first. An event's own camera shuts nothing. `src/Game/Space/oneSpace.test.js` fails if an old way comes back.
3. **A lighter picture** (`src/Game/Space/lighter.js`), in the settings under Reduce motion: by itself, always or never.

## How the zoom uses the lighter picture
- `lookNow()` gives `{ sharp, stars, turns }`: the most dots of the picture to one of the page's, the share of the stars drawn, and whether a world turns by itself. Reduce motion still stops the turning whatever `turns` says.
- `const pace = createPace()` once for each time Space opens, and `pace(gap, busy)` for every picture, `gap` the real ms since the last one and `busy` true while a world is made or the ground is fetched.
- `const stop = onLook((look) => ...)` is told of every change, from the settings or from the pace.
- Slow is a middle gap over 40 ms (25 pictures a second) in two stretches of 2.5 s running, after one that isn't counted. Then it is one step lighter, twice at most, and stays so until the game is opened again.

## Picks
- The Space button shows in games played as a country too. The Moon and Mars buttons were the only way to see bases there.
- The Game Master picks a base's place on the Moon or Mars from the named sites (`spaceSites.js`). The click on the map says where it went up from.
- A phone or a computer with little memory begins with the lighter picture.

## Left
- The zoom does not use the lighter picture yet (Claude G).
- Bases of countries, and the ground each claims, are drawn nowhere until the world's globe and card show them (part A). The old sums are in git, `be6adf22e`, `src/Game/Map/moonFeatures.js`.
- In a game played as a country, Space still offers launches paid with the player's own money.
- The update notice's space pages and the lines that lead to pages that are gone, once the cards are in.
- Played in Chromium only: the country game's Space, the setting and the Game Master's list. Not in Firefox yet.
