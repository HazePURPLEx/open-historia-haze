# Speed: opening a game and skipping time

**27 December 2026 · the thread "Speed up the whole game" · `claude/project-thread-nde4bz`.** Built on `try/editor` `6e420a337` and brought up to it twice since. One cause a commit, so any one can be taken back alone. The newest batch comes first.

## If you are new here
This is the whole of the speed work: what was slow, what was done, how it was measured, what was left. Nothing is half done, and nothing in it is waiting for the owner. "The first batch" at the end has the largest gains.
The rule for all of it: nothing plays or looks different, the save and Undo are exact, and the AI is sent the same words. Notices and strings were added by Claude F, who checked each batch.

**What went in, and where**

| | The work, on `claude/project-thread-nde4bz` | In the test version, `try/editor` |
|---|---|---|
| First batch: opening, skips | up to `dbded1a37` | since `338441d51` |
| Second batch: Power, memory | `791a3100d` Power, `281e74476` the land of a war, `6360cce1a` his conversations | since `c6efdb5b4` |
| Third batch: a press that saves | `fc8db706a` | not yet on 27 December, 19:55: with Alpha, in `c1d39e736` on `claude/project-thread-n5ytme` |

Whether the third is in by now: `git fetch origin try/editor && git merge-base --is-ancestor fc8db706a origin/try/editor && echo in`. When it was handed over nobody had yet pressed the map's spend card on it, and Alpha was asked to. If something on the political map shows a moment late or stays old, look there first.

## Measuring it again
**A skip comes out the same.** This is the check to run after any change to what a skip does:

```bash
node --import ./tools/game-speed/env.mjs tools/game-speed/skip.mjs <checkout> <data folder> 2 30
UNDO=1 node --import ./tools/game-speed/env.mjs tools/game-speed/skip.mjs <checkout> <data folder> 2 30
```

It plays two skips of 30 days on a copy of the game, with a pretend AI and with the clock and chance held still. The last line has two hashes, one of the save and one of what the AI was sent. Run it on a checkout without your change
(`git worktree add /tmp/before <commit>`, with a link to `node_modules`) and on yours: both hashes must agree. `UNDO=1` takes the skips back and says whether each save is the one that stood before. `OUT=<file>` keeps the save and the requests, to look at a
difference. The hashes change whenever anybody changes the rules of play, so only ever compare two checkouts on the same game. (`a670a15af` on the test game: save `5dd7a32db5e47368`, sent `c062dcda8dbcbb99`.)
The times it prints are for the game's work without a page. They vary with what else the machine does: run old and new one after the other, more than once.

**The test game** and the scripts for the browser are not in the repo. They are in the project's files, `tools/game-speed/`, with a README: `long-game.tar.gz` is a made-up life of five years and eight months (August 2021). Without it, any server data folder with one
long game in it will do: start the server with `OH_DATA_DIR=<folder>`, begin a Rise to Power game, point its AI at a pretend one, and skip until there are years in it. The gains here hardly show in a new game. The figures below can't be compared with another game's.

**In the page:** build both checkouts, serve each on a port of its own with its own copy of the game, and time from the press. `npx vite build --minify false` keeps the names in a CPU profile. Measure memory in a freshly started browser, as an old one keeps earlier pages and shows some 140 MB too much.
There was no graphics card, so frames a second say nothing here; compare two builds only.

## Rules this work leaves behind
1. **Never change a row where it stands** (`src/runtime/settledRows.js`). His businesses, things, powers, ledger, ventures, people and posts are put in order each time the world is read. A row that comes out as it went in is remembered, and from then on the *same* object is handed out, not a copy. Code that sets a field on
   it changes every world that shares it, the one Undo goes back to among them. Make a new row (`{ ...row, field }`) and put that in its place. Under the tests settled rows are frozen, so a slip fails there. In a built game they are not: to check one, build with `const TESTING = true;` in that file, press through it, and don't commit it.
2. **The records of countries' politics are still copied**, on purpose: `politicalBackgroundKernel.js` changes them in place. Don't share them before that is mended.
3. **The compiler doesn't keep everything.** In a page where another hook is asked further down, heavy work above it is done again at every press. Give it a hook of its own with `useMemo`, as `usePowerView` has.
4. **The political map may be a moment behind the world.** Anything on it that can be pressed gets `worldNow` and `dateNow`, not `world` and `date`.

## What was left, and what it would win
| | What it would win | Why it was left |
|---|---|---|
| **A year in one press**, about 12 seconds | The most of anything left. The days are roughly half of it (7.3 seconds with the profiler on, which slows everything): his provinces and turf 3.4, the countries' numbers 1.7, the companies' books 1.2. They are gone through about five times: for what his companies expect, for the story's part, at its end, and twice in the settling. Going through them fewer times could win several seconds (a guess from the profile, not tried) | Each time is given other things that happened, so it changes how a skip works. It wants a plan first, and the check above |
| The provinces and the countries' numbers, day by day | 0.5 of 12.5 seconds, in node | Tried, the same save, too little for the code |
| The world put in order some eighty times a skip | At most about 0.7 of a month's 4 seconds | Many small places, each to be proved |
| The store answering a save with the whole save | About 0.1 of the 0.33 seconds of a press | The page keeps what the store says it has; touching it risks the save |
| The twelve restore points held in memory | 38 MB of about 220 | Memory settles, and Undo needs them |
| Underworld on the Power page | Under 0.1 seconds | Too little to feel |
| Starting the program | Nothing to feel, under 1.5 seconds | |

Never measured: a real graphics card (so the Atlas in Firefox is open), a phone, the website, the Android app and the Windows test client.

## Third batch: a press that saves something, and what was not worth doing
One commit, on `d7fb3c717`. **For the owner:** in a long game, what you press shows after about a third of a second where it took half a second.

- **The political map follows a press.** Every change of the world had the map behind the page worked out anew before the page itself was drawn. The page is drawn first now, and the map right after it. What he can press on the map's own cards still
  has the world as it is that moment. (`PoliticalMap.jsx`, `useDeferredValue`)
- **Only the colouring he has open is worked out** for every province. Of the others the buttons only ask whether there is anything to show. (`hasSpread`, tested against `spreadOf`)

| Taking a thing off and wearing it again, twelve presses, two runs, from the press till it shows | Before (`338441d51`) | Now |
|---|---|---|
| The middle one, ms | 518 and 529 | 327 and 334 |

About 0.1 of the 0.33 left is the store writing the save and answering with it. I left that alone, as the page keeps what the store says it has.

**The same picture?** The world in all nine colourings, a country in its five, and the world after a month's skip: the map is the same to the pixel. (The date box differs from `338441d51`: a later change by somebody else, his whole name shows now.)

**Looked at and left:**
- **Starting the program.** On the built game (`6e420a337`) a menu with "Resume" shows 0.6 to 0.9 seconds after the page is opened, 0.8 to 0.9 in Firefox 162, and the server is up in 0.5 (1.6 the very first time). The update notes and the rest that is
  loaded early can't be felt in that. The Windows test client itself wasn't timed: it can't run here.
- **A year in one press** takes about 12 seconds in the page. It goes through the days of the year five times (what his companies expect, the story's part, the settling), and the cost is spread over many small steps. I tried the two largest, the provinces and
  the countries' numbers: the same save, 12.5 seconds to 12.0 in node, too little for the code it took. Not kept. Going through the days fewer times would win more, but each time is given something else, so it would be a change of how a skip works.
- **A month's skip** is 3.6 to 3.8 seconds in the page after the first one, against 3.3 in node.

**The freeze**, finished: buying a firm, a deal saved and accepted, a new director, a week's skip and its Undo. Nothing tried to change a row.

**Tests:** `src/Game/PoliticalMap` 95 pass; nothing else is touched since the second batch. No new strings, no visual change, nothing new for the AI. The notice's lines cover it already.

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

**Firefox 162** (the version the owner plays in, on Linux, no graphics card; the first batch against `6e420a337`):

| | Before | Now |
|---|---|---|
| Opening | 6,302 and 7,090 | 3,563, 2,893 and 3,268 |
| A month's skip, three in a row | 11,180, 9,698, 9,565 | 6,020, 5,002, 4,660 |
| Dragging, zooming and pointing on Political: the middle frame, and the longest | 17 to 20, 101 | 17 to 21, 93 |

On the Atlas the drawing itself is what takes the time here, as the processor stands in for the graphics card. The game's own part of five drags was 0.9 of 18 seconds, and it draws nothing while the map rests. So
the Atlas on a real card is still to be tried in Firefox.

**Is anything different?** Two skips against `338441d51`: the same save, the same requests (360,100 characters), Undo exact twice. Power's six tabs, old against new: the same picture, but for a corner of Underworld where the map shows behind it.
With the freeze of settled rows switched on in the built game: paying himself, putting money in, a mandate, editing a thing, wearing, editing a person, a text, building in the Workshop, copying a week, a week's skip and its
Undo. Nothing tried to change a row. (A firm, a deal and a director: in the third batch.)

**Looked at and left:** every other big page opens in under 0.1 seconds. A press that saves something holds the page 0.15 to 0.2 seconds at worst, about 0.1 of it the political map working itself out anew (mended since, in the third batch). The twelve restore points take 38 MB.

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
- Going to the Atlas in the first seconds after opening can show its ground still loading, where the cover used to hide that.
