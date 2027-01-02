# The joined game: Saturday's check

**2 January 2027 · thread "Fix bugs and playtest the game" · `claude/project-thread-sp83l8`.** Played on `try/editor` from `20a75b3bf` up to `9db5f64be` (rivals, battles, heirs, lanes: 0.0.77). In Chromium without a graphics card, with a pretend AI.

## For the owner

**Does it still feel like two games?** No. One screen, one clock and one map, from a room in Hackney out to the stars. The old country game only comes when one chooses to play a country.

**Five things worth trying**
1. Start with nothing and look for work: a job and the first wage come without being told how. The Money page shows the next payday before it comes.
2. Press China's offer for your land on the Moon, then "Take it back". (A game that has reached 2030, with a colony on the Moon.)
3. Zoom out from London to the stars and back, and press Tilt.
4. Fly to the Earth, choose Kourou, get out and walk over to the Freighters.
5. Open Aliens and read how the peoples you have met are ruled.

**Still wrong, each with the thread that can mend it**
- In a skip of several years a rival can take your land before you are asked. Since `9db5f64be` "What changed" says so first; the skip stops on the day of the demand with `390260dc1`, for 0.0.78 (tried ahead on its branch: it stops on 1 May 2043 and on 31 October, the day before the warships).
- On the main screen, "The Moon has grown up, and asks who will govern it" opens nothing while the map of space is open. China's card beside it does. Mended in `390260dc1`, for 0.0.78.
- After "Fight" against a rival's warships, "Your last order" reads only "Records changed", and the reason they give ends in "and it isn't done there", which one doesn't understand.
- The fight for land on the Moon can't be flown: it is settled by strength on its day.
- No page says what a people you have met wants, only how it is ruled.
- In a game from 2016 the first rival reaches the Moon in 2028. Until then one notices nothing of them.

**What nobody could test here:** a real graphics card (speed, looks), sound, a real AI, the Windows program itself, and whether it is fun.

## What was played

| What | What came of it |
| --- | --- |
| Ten steps from home to Mars and back | all ten right, same day kept |
| Nobody, with nothing, a month | found work, +£173 a month, without help |
| Half a year without work, then a wage of £40,000 | bills stay owed, the oldest goes first, same to the penny in short and long skips. Owed tax took the £300 that should stay: mended by its thread (`f245917cc`), to be played again |
| Undo | the same save: after a skip, two in a row, over the EU referendum, over a payday with debts, and selling the land to China (only how the game writes the names of countries when it opens a save differs) |
| June 2016 to February 2017 in one skip and by months | same money. People's own small doings are many more by months: seen, not reported as a fault |
| Five years with fourteen rivals, in skips of a year and of 31 days | the same galaxy, entry by entry, poor and rich |
| Rivals who send warships, in long skips to 2044 | the United States took Shackleton and 4 Cruisers in one skip, unasked: reported |
| The United States' warships, on the main screen | asked a day before; Pay, Bluff (28 in 100) and Fight each do what they say, and each can be taken back |
| A battle at the pirates' base, 3 Cruisers and a Raptor | orders, marks and what is said are clear; the pirates run from a far stronger side; left to the fleet it was won and every credit arrived (547,425 cr); taken back |
| Two colonies, three fleets, a ship | a fleet arrives, its order can be taken back; flying, map and back keep the day |
| Numbers in two places | the bar, You, Money and the list of payments agree: £400,000 sold, £120,000 tax and the bills make the £274,556 that You shows |
| The Liss's new ring, mirrors and portal with the switch closed | hidden on the map and in flight, also for somebody who has met them |
| Old country game | opens rightly with a blocked map, a lost entry, a missing stamp; "Play As Country" says what it does |
| Who governs the Moon | each who offers says what they are good at. Whether one runs it noticeably better wasn't compared |

## Mended here
- `1618478aa`, `fc050ac6c`, `ae7ed68ea`, `de4569818`, `e3d60695b`: joined.
- Space ports without stops (`0f4262f91`, `ca3301e3c`), the credits line on the Rules & AI page (`5cd172519`): with the joiner. Report: `docs/integration/worlds/earth-ports.md`.
- The rover's surfaces were in `try/editor` already; seen drawn on Mars with the switch open.

## Known and left alone
- The two tests in `rules.test.js` and the one in `skipNights.test.js` have failed since 28 December because of the owner's own commits. Settled: nothing is rebuilt.

## Open
- Battles: one lost, one's own ship shot down, and large fleets haven't been played.
- To be played again once joined: `f245917cc` (the £300), the Today cards and the stop on a demand (`390260dc1`).
- Traits: the same company or colony under two different people, compared.
- The full test suite wasn't run on this branch after the last merge; what touches the changes was.

## Tests
115 of ports, landing, streets, rover, notices, gradients and catalogue pass. Rules: 14 pass, the 2 known ones fail. AI requests: unchanged; the credits line was told already.
