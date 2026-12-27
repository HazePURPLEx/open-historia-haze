# Speed: opening a game and skipping time

**27 December 2026 · the thread "Speed up the whole game" · `claude/project-thread-nde4bz`.** The first batch, below, was built on `try/editor` `6e420a337` and is in the test version since `338441d51`. One cause a commit, so any one can be taken back alone. The second batch comes first here.

## Second batch: the Power page, memory, and Firefox
Built on `338441d51`, and measured against it.

**For the owner.** A press of a tab on the Power page answers at once where it took a tenth of a second or more, and a long sitting holds about 40 MB less. The map in Firefox needed nothing: it moves smoothly.

| The same long game, in milliseconds | Before | Now |
|---|---|---|
| A tab of Power (Politicians, Votes and laws, The country, Wars, My standing), one press each | 105 to 115 | 17 to 43 |
| Underworld, the same | 107 | 120 (its own work, not touched) |
| Memory on opening, and 16 seconds after nine months' skips (one run each) | 187 and 260 MB | 173 and 221 MB |

- **Power worked its whole page out again at every press.** The compiler that keeps such things can't where another hook is asked while they are in use; they have hooks of their own now. (`PowerScreen.jsx`)
- **Whether two names are one person** outgrew what was kept of it: 20,000 pairs in this game, with room for 4,000, so all of it was thrown away over and over. (`samePerson`)
- **The land a war is fought over** held on to every stretch of border it was worked out from, 42 MB, from the first skip on. (`warLand.js`) The land has the same hash.
- **His phone's conversations** were each compared with all those before, at every read of the world. (`rostraPeople.js`)

**Firefox 162** (jj's own version, on Linux, no graphics card; the first batch against `6e420a337`):

| | Before | Now |
|---|---|---|
| Opening | 6,302 and 7,090 | 3,563, 2,893 and 3,268 |
| A month's skip, three in a row | 11,180, 9,698, 9,565 | 6,020, 5,002, 4,660 |
| Dragging, zooming and pointing on Political: the middle frame, and the longest | 17 to 20, 101 | 17 to 21, 93 |

On the Atlas the drawing itself is what takes the time here, as the processor stands in for the graphics card. The game's own part of five drags was 0.9 of 18 seconds, and it draws nothing while the map rests. So
the Atlas on a real card is still to be tried in Firefox.

**Is anything different?** Two skips against `338441d51`: the same save, the same requests (360,100 characters), Undo exact twice. Power's six tabs, old against new: the same picture, but for a corner of Underworld where the map shows behind it.
With the freeze of settled rows switched on in the built game: paying himself, putting money in, a mandate, editing a thing, wearing, editing a person, a text, building in the Workshop, copying a week, a week's skip and its
Undo. Nothing tried to change a row. (A deal, a new director and a suit were opened, not saved. Buying a firm wasn't pressed: my test's press missed the button.)

**Looked at and left:** every other big page opens in under 0.1 seconds. A press that saves something holds the page 0.15 to 0.2 seconds at worst, about 0.1 of it the political map working itself out anew. The twelve restore points take 38 MB.

**Tests:** `src/runtime`, `src/Game/GameUI`, `src/Game/PoliticalMap`: the 23 known failures and no other. No new strings, no visual change. A line for the notice: **"The Power page answers at once in a long game."**

# The first batch

## For the owner
A game opens in about 3 seconds where it took about 16, and a month's skip takes the game about half as long. Nothing plays or looks different: the same skips come to the
same save, the AI is sent the same words, and Undo gives back exactly the game that stood before. The time the AI itself takes to answer is not in these figures.

## Measured
A Rise to Power life of five years and eight months made in the new version (August 2021, five companies, ten ventures, twelve restore points), in Chromium on a machine
with four cores and no graphics card, the two builds one after the other with nothing else running. Times are in milliseconds, counted from the press.

| | Before | Now |
|---|---|---|
| Opening the game, till the cover goes | 16,291, 15,155, 16,853 | 2,766, 2,644, 2,873 |
| A month's skip, three in a row | 10,162, 8,528, 8,650 | 5,607, 4,058, 3,916 |
| Of that, the page too busy to answer | 8,429, 8,434, 8,632 | 5,225, 4,803, 4,469 |
| What one skip sends the store | 36 MB | 5 MB, or 8 where the world is saved once more after it |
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
- `src/runtime`, `src/Game/AI`, `src/Game/GameUI`, `src/Game/Map`, `src/Game/PoliticalMap`, `server`: 23 failures, the known ones (22 language packs, institution translations). Run part by part on the
  code as it is here; the whole suite in one run: not done.
- New: `settledRows.test.js`, `assets.askedAgain.test.js`, and cases in `mapReadiness`, `restorePointFiles` and the website's `libraryStore` tests.
- AI requests: unchanged (the hash above).

## Players see
No visual change. A line for the notice, for whoever keeps it: **"Games open much faster, and skipping time takes the game about half as long."** No new strings.

## Open
- Not measured yet: a real graphics card, a phone, the website and the Android app (their store is tested, not timed).
- Going to the Atlas in the first seconds after opening can show its ground still loading, where the cover used to hide that.
