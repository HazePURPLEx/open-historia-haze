# The space skip: how it works

Step 6 of space, for whoever works on it next and has seen none of the talks. State of 27 December 2026. What was measured, what waits for the owner's yes and
what is left: [everything-at-once.md](everything-at-once.md). Space as a whole: [START-HERE.md](../START-HERE.md).

![The Earth is stopped, and the reports](space-skip.webp)

## What the player can do

- **Stop the Earth**, once he is up there himself: on the Timeline, on the solar system's card, or on the card of the world he stands on. Then a month, a year or ten years of space at a press. No request goes to the AI for it.
- **While it is worked out** the years go by on the map, with one line of news at a time. The map behind stays, a little slower.
- **One report for each place** after it: a planet round the Sun sends one, another star one for all its worlds, a region of the galaxy one. What is wrong comes first, in red. It says who governs there and what they built.
- **It stops early** before a colony runs short of food, metal, fuel or power (six months left), when there is none, when people begin to die, and for a choice that needs him at once. What he has seen doesn't stop the next one.
- **Go home**, or **Start the Earth from here** and stay up there. The Earth is caught up in one skip, and the page "While you were away" is the first thing he sees.
- **Undo** takes back the last turn. (Going home is two: the days of the way, and the Earth catching up.) **Back to the day you left** takes back all of it.

![While you were away](while-away.webp)

## What happens, step by step

1. **He stops it.** `withEarthStopped` (`stopped.js`) writes `age.stopped: { since, round, with, had }`: the day, who is up there with him, and what he owned that day. The game keeps a restore point of that day.
2. **While it is stopped** the game's date moves on, but nobody on the Earth hears him: `earthWaits.js` says what is refused, in his words (`EARTH_WAITS`), and `EarthWaits.jsx` shows it. Whoever is with him can be called, texted and met. A child of somebody with him is born; a child on the Earth is told of only when he is back.
3. **A skip of space** is `skipTo` in `src/Game/AI/spaceSkip.js`. It calls `settleSpaceSlowly` (`stopped.js`), which goes through the days in stretches so that the page can draw between them, and tells `yearsGoing.js` how far it has come. `runsShort.js` says when to stop, `reports.js` writes the reports.
4. **He starts the Earth.** `readyForHome` (`homecoming.js`) has `yearsOnEarth` (`awayYears.js`) work out the votes, the countries' numbers and who leads, for all the days, with what is his held as he left it. Then the ordinary skip (`simulateTimelineJump` in `gameplay.js`, with `home`) asks the AI for the story of the last twelve months only, with the note `homecomingBlock`.
5. **The page** is `awayPage` (`homecoming.js`), kept with that turn's "What changed" (`whatChanged.js`). Its order: births, his own, who leads, votes, the calendar's events.

## Where it is

| File | What it does |
|---|---|
| `src/runtime/space/age/stopped.js` | the rules: when he can stop it, the days, who is with him |
| `src/runtime/space/age/settle.js`, `parts.js` | one day's work for all of space; the two rules every part keeps are at the top of `parts.js` |
| `src/runtime/space/program.js` `spaceDays` | the days and the money of any skip, stopped or not |
| `src/runtime/space/age/runsShort.js`, `reports.js` | what ends a skip; the reports |
| `src/runtime/space/age/awayYears.js`, `homecoming.js` | the years on Earth, the note to the AI, the page |
| `src/runtime/space/age/kept.js` | sums kept while what they go by is the same: this is what makes it quick |
| `src/Game/AI/spaceSkip.js` | runs it, saves it |
| `src/Game/Space/SpaceTime.jsx`, `YearsGoing.jsx`, `Reports.jsx`, `EarthWaits.jsx` | what he sees |
| `src/Game/Map/unhurried.js` | the Earth's map does no work of its own under the space map, or during a skip |

**The numbers** are all in `src/runtime/space/age/dials.js`, group `AWAY`, each with a line on what it does: how far a press goes, how many months the story tells, how many reports, when a skip stops, the age nobody abroad stays in office past. The switches for what the AI is told are `TOLD`, in the same file.

## Rules that are easy to break

1. **Ten years in one press and day by day are the same, to the byte.** Read the top of `parts.js` before a part is added or changed.
2. **A new thing that changes a sum goes in that sum's key** in `kept.js`. `allAtOnce.test.js` works out every kept sum afresh and compares.
3. **A sum read in the middle of a day** must not go by a part that hasn't had its turn yet. `filledTo` (`galaxy.js`) is how the galaxy is read then.
4. **Nothing goes against him on the Earth while he is away.** `held` in `awayYears.js` is what is kept out of the days; anything new that could hurt him there belongs in it.
5. **Nothing more goes to the AI** without the owner having seen the words and their length.

## How to check it

- **By itself, no browser:** the four scripts in [`scripts/space-age/check/`](../../../../scripts/space-age/check/README.md) play space at random and compare. Two or three minutes for a hundred plays.
- **Tests:** `node --test src/runtime/space/age/stopped.test.js src/runtime/space/age/reports.test.js src/runtime/space/age/allAtOnce.test.js`.
- **By hand:** a saved game with him on Mars is `day-he-left.tgz` in the project's files, under `test-tools/coming-home/`, with a README. Stop the Earth, a year, Go home: about a minute with a pretend AI. Then Undo, and compare `world.json` with what it was.

## Choices made while building

- The story tells the last twelve months away; the game itself tells the years before.
- What he planned on Earth, and what his Advisor holds for him, moves on by as long as he was gone. Queued Actions wait for his next skip.
- At most twelve places report. The rest are one line, which says whether anything is wrong with them.
- The first ten years on Earth go by the day, then a look every three months, and by the day again for the last three.
