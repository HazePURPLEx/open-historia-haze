# Speed: opening a game and skipping time

**27 December 2026 · the thread "Speed up the whole game" · `claude/project-thread-nde4bz`.** Built on `try/editor` `6e420a337`. Ten commits, one cause each, so any one can be taken back alone.

## For the owner
A game opens in about 3 seconds where it took about 16, and a month's skip takes the game about half as long. Nothing plays or looks different: the same skips come to the
same save, the AI is sent the same words, and Undo gives back exactly the game that stood before. The time the AI itself takes to answer is not in these figures.

## Measured
A Rise to Power life of five years and eight months made in the new version (August 2021, five companies, ten ventures, twelve restore points), in Chromium on a machine
with four cores and no graphics card, the two builds one after the other with nothing else running. Times are in milliseconds, counted from the press.

| | Before | Now |
|---|---|---|
| Opening the game, till the cover goes | 16,291 (others: 16,853, 18,125) | 2,766 (one run) |
| A month's skip, three in a row | 10,162, 8,528, 8,650 | 5,607, 4,058, 3,916 |
| Of that, the page too busy to answer | 8,429, 8,434, 8,632 | 5,225, 4,803, 4,469 |
| What one skip sends the store | 33 MB | 5 MB |
| The regions and the cities fetched for two skips | 17 and 16 times | 2 and 2 times |

The skip by itself, in node with no page (`tools/game-speed/skip.mjs`), the second of two months: 9,351 to 9,457 of processor time before, 4,784 now (two runs and one). The AI answered at once in all
of these. The "opening" is with the map's tiles served from this machine; over a real line the old wait was as long as the line made it, and the new one doesn't depend on it.

## What was slow
1. **The opening waited for a map nobody was looking at.** Political lies over the world map, and the cover stayed until that one had fetched its ground, sea and weather and gone
   still. It goes now once Political is drawn. (`mapReadiness.js`, `gameLoadingScreen.jsx`, `PoliticalMap.jsx`) A game without the flat map waits as before.
2. **Every skip sent the store all twelve restore points,** 30 MB, though it had eleven. It sends the new one and the others' names. A store that hasn't got one refuses, and is sent
   them all whole. (`restorePoints.js`, `writeJson`'s `wire`)
3. **The regions and cities were read and parsed about eight times a skip.** The last copy stays fifteen seconds after it was last wanted; a change of it, or of the game, drops it at once. (`assets.js`)
4. **Every business, thing, power, ledger line, venture, person and post was put in order again** each of the ninety times a skip asks for the world. A row that came out as it went in is known by itself after that. (`settledRows.js`)
5. **The world was put in order for every event of a skip** in case it gave a town back; now only where one does. (`resolveRegionControlOps`)
6. **A change of government copied every country's politics,** also each time the date in the corner looked for the next vote. (`withOwnPolitics`)
7. **Each of his places on the map read his whole diary** to see whether it is in space, and each person on it all his people. (`isUpThere`, `findPerson`)
8. **The weather and season of the Atlas were worked out at once under Political,** where nobody sees them. They wait for a quiet moment, and are taken at once if he goes to the Atlas. (`unhurried.js`)

## Is anything different?
- Two skips from the same game (August 2021), old code against new: the save, and the two requests to the AI (361,818 characters), have the same hash. The same for August 2017, two and three skips.
- Both taken back with Undo: each time the very save that stood before it.
- Three skips in the browser: `world.json` and `game.json` are the same but for the random ids and the clock times of the change list.
- Pictures: the game as it opens, the same to the pixel. The Atlas after three skips, the same but for two pixels by one step of colour.

## For the other agents
- **A settled row is frozen under the tests** (`NODE_TEST_CONTEXT`), so that code changing one where it stands fails there. It found one place in `settleVentures`, mended. A test that
  sets a field of a row (`world.character.businesses[0].bank = 10`) puts a new row in its place instead: two tests here do now.
- `node --import ./tools/game-speed/env.mjs tools/game-speed/skip.mjs <checkout> <data folder> 2 30` times skips and hashes what came of them; `UNDO=1` takes them back as well.

## Tests
- `src/runtime`, `src/Game/AI`, `src/Game/GameUI`, `src/Game/Map`, `src/Game/PoliticalMap`, `server`: 23 failures, the known ones (22 language packs, institution translations). `server/publicStatementStore.test.js` failed once
  while three other runs were going, and passes by itself. `src/Game/AI` and `server` ran before items 6 to 8. The whole suite in one run: not done.
- New: `settledRows.test.js`, `assets.askedAgain.test.js`, and cases in `mapReadiness`, `restorePointFiles` and the website's `libraryStore` tests.
- AI requests: unchanged (the hash above).

## Players see
No visual change. A line for the notice, for whoever keeps it: **"Games open several times faster, and skipping time takes the game about half as long."** No new strings.

## Open
- Not measured yet: Firefox, a real graphics card, a phone, the website and the Android app (their store is tested, not timed).
- Going to the Atlas in the first seconds after opening can show its ground still loading, where the cover used to hide that.
- Next: the big pages, the map in Firefox, memory over a long game.
