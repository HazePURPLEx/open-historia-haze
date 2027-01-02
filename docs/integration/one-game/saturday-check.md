# The joined game: Saturday's check

**2 January 2027 · thread "Fix bugs and playtest the game" · `claude/project-thread-sp83l8`.** Played on `try/editor` from `20a75b3bf` up to `f9d1ed322` (0.0.78; `390260dc1` and `c6c487adf` aren't in it). In Chromium without a graphics card, with a pretend AI.

## For the owner

**Does it still feel like two games?** No. One screen, one clock and one map, from a room in Hackney out to the stars. The old country game only comes when one chooses to play a country.

**Five things worth trying**
1. Start with nothing and look for work: a job and the first wage come without being told how. The Money page shows the next payday before it comes.
2. Press China's offer for your land on the Moon, then "Take it back". (A game that has reached 2030, with a colony on the Moon.)
3. Zoom out from London to the stars and back, and press Tilt.
4. Fly to the Earth, choose Kourou, get out and walk over to the Freighters.
5. Open Aliens and read how the peoples you have met are ruled.

**Still wrong, each with the thread that can mend it**
- (Mended, played on 0.0.78) In a skip of several years a rival could take your land before you were asked. The skip stops on the day of the demand and on the day before the warships, and "What changed" says first what was lost.
- On the main screen, "The Moon has grown up, and asks who will govern it" opens nothing while the map of space is open. China's card beside it does. Mended in `390260dc1`, which isn't in 0.0.78: there the card still does nothing.
- After "Fight" against a rival's warships, "Your last order" reads only "Records changed", and the reason they give ends in "and it isn't done there", which one doesn't understand. Mended in `c6c487adf`, not in 0.0.78 either.
- The fight for land on the Moon can't be flown: it is settled by strength on its day.
- No page says what a people you have met wants, only how it is ruled.
- In a game from 2016 the first rival reaches the Moon in 2028. Until then one notices nothing of them.

**What nobody could test here:** a real graphics card (speed, looks), sound, a real AI, the Windows program itself, and whether it is fun.

## What was played

| What | What came of it |
| --- | --- |
| Ten steps from home to Mars and back | all ten right, same day kept |
| Nobody, with nothing, a month | found work, +£173 a month, without help |
| Half a year without work, then a wage of £40,000 | bills stay owed, the oldest goes first, same to the penny in short and long skips. Owed tax took the £300 that should stay: mended (`f245917cc`), played again on 0.0.78: £300 stays with £1,514.56 of tax owed, and both ways end at £4,440.22 |
| Undo | the same save: after a skip, two in a row, over the EU referendum, over a payday with debts, and selling the land to China (only how the game writes the names of countries when it opens a save differs) |
| June 2016 to February 2017 in one skip and by months | same money. People's own small doings are many more by months: seen, not reported as a fault |
| Five years with fourteen rivals, in skips of a year and of 31 days | the same galaxy, entry by entry, poor and rich |
| Rivals who send warships, in long skips to 2044 | the United States took Shackleton and 4 Cruisers in one skip, unasked: reported |
| The United States' warships, on the main screen | asked a day before; Pay, Bluff (28 in 100) and Fight each do what they say, and each can be taken back |
| A battle at the pirates' base, 3 Cruisers and a Raptor | orders, marks and what is said are clear; the pirates run from a far stronger side; left to the fleet it was won and every credit arrived (547,425 cr); taken back |
| Old age, with a rival's warships on their way | the skip ends on the demand (1 May 2043), then on the day he dies (3 July), and goes no further. Carried on as the son: colonies, fleets, companies, money and the quarrel are the same, entry by entry. Undo gives the same save. Naming an heir in the will works. For a moment the question said that the heir had died: mended here (`WhoCarriesOn.jsx`), seen in a build, also that it comes back after Undo |
| Two colonies, three fleets, a ship | a fleet arrives, its order can be taken back; flying, map and back keep the day |
| Numbers in two places | the bar, You, Money and the list of payments agree: £400,000 sold, £120,000 tax and the bills make the £274,556 that You shows |
| The Liss's new ring, mirrors and portal with the switch closed | hidden on the map and in flight, also for somebody who has met them |
| Old country game | opens rightly with a blocked map, a lost entry, a missing stamp; "Play As Country" says what it does |
| Who governs the Moon | each who offers says what they are good at. Whether one runs it noticeably better wasn't compared |

## Mended here
- `1618478aa`, `fc050ac6c`, `ae7ed68ea`, `de4569818`, `e3d60695b`: joined.
- Space ports without stops (`0f4262f91`, `ca3301e3c`), the credits line on the Rules & AI page (`5cd172519`): in 0.0.78. Landing at Kourou played there: four small late pieces, none large, as on this branch; the walk wasn't repeated. Report: `docs/integration/worlds/earth-ports.md`.
- The rover's surfaces were in `try/editor` already; seen drawn on Mars with the switch open.

## Known and left alone
- The two tests in `rules.test.js` and the one in `skipNights.test.js` have failed since 28 December because of the owner's own commits. Settled: nothing is rebuilt.

## Open
- Battles: one lost, one's own ship shot down, and large fleets haven't been played.
- The Today cards (`390260dc1`), the clearer words and what each people wants (`c6c487adf`) work in a trial build of all of it together; they aren't joined yet.
- Not played: no heir of 18 yet, people's plans, Fate powers in battle, the living map.
- Traits: the same company or colony under two different people, compared.
- The full test suite wasn't run on this branch after the last merge; what touches the changes was.

## Tests
115 of ports, landing, streets, rover, notices, gradients and catalogue pass. Rules: 14 pass, the 2 known ones fail. AI requests: unchanged; the credits line was told already.
