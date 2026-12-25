# Your stats: the job board

For Alpha to give out. **The owner said yes to [the plan](plan.md) on 25 December, 17:10;** the nine faults of [the review](review.md) are put right in it, and his six months to the top (17:47) is in.

**What holds for all of them:** numbers from the plan's tables, in one file (`src/runtime/yourStats.js`), so that a change is one line. Records, never words: nobody is found "useful" by what their job is called. Nothing he can do today is locked. No penalties: the one way down is a bar left alone for 35 days with nothing of his behind it. Pure sums, the same however the time is cut. New games only. Sizes measured before and after and written down.

| # | Job | Where | After | Done when |
|---|---|---|---|---|
| **1** | **The ten bars, Form, the lives and Power control** as records: values, levels, the words for each, what each comes to (`statsAtWork(world, { date })`, beside `techAtWork`), and `counted(world, …)` that adds a rise with its day and its reason. | new `yourStats.js`; `person.js`; `recordChanges.js` (Undo); `multiplayer/host/projection.js` | | Tests: every bar changes at least one sum; one skip of 30 days and thirty of one give the same |
| **2** | **The scenario's own list** of stats made the new one, with what each strength of the start form begins with | the Rise to Power scenario, `startForm.js` | 1 | A new game of each strength shows the right bars |
| **3a** | **They count in business:** growth, staff, costs, investors, buyers, asking for more, how big the offers that come are (never more than two a month, `waiting.js`), loans at a lower rate | `ventures.js`, `investors.js`, `property.js`, `waiting.js`, `press.js` | 1 | Each against the same game with the bar at 0 and at 100 |
| **3b** | **They count on the streets and in wars:** his weight in a fight, prices, dealers, the black market, soldiers | `turf/ground.js`, `turf/trade.js`, `shop.js`, `wars.js` | 1 | the same |
| **3c** | **They count in politics and with people:** votes, movements, the dating app, how somebody new starts out | `votes.js`, `races.js`, `movements.js`, `circle.js`, the dating request in `gameplay.js` | 1 | the same |
| **3d** | **They count in science and with powers:** the Workshop, Intellect's extra, healing, his powers' effects. Research keeps its four bars. **The Shadow technologies moved to Street name,** and every effect on a bar that goes moved to the one that takes its place (`techAtWork.js`, the tree) | `science.js`, `workshopRecords.js`, `character.js`, `powerEffects.js` | 1 | the same |
| **3e** | **The lives and their Mirrors,** both ways, and the Emperor in full | `mirrors.js`, `mirrorsRecords.js`, `turf/ground.js`, `movements.js`, deals | 1, 4b | Each of the three tried at levels 1 and 5, his and not his; she never writes first because of it |
| **4a** | **They grow from what he does, business, streets and politics** | a step of the day loop (`countryDays.js`, `businessDays.js`), and where each thing is recorded | 1 | A test for every row of the plan's table; nothing is counted twice; a steady month of each comes to what [pace.py](pace.py) says |
| **4b** | **The same for people, training, study, science, Form and his three lives** (`warlordsLedger.js`, `hisChildren.js`, `lives.js` hold most of what builds those); and the one way down, a bar left alone for 35 days with nothing behind it (a point a week, never under where he began; the plan says what keeps each up), in place of today's fading and drifting | `schedule.js`, `person.js`, `circle.js`, `science.js` | 1 | the same |
| **5** | **The Advisor and the time skip:** what they are told ([the wording](told.txt)), the `you` line and `[YOU]`, his Action as written, both chats and skips | `person.js`, `powerLines.js`, `gameplay.js` | 1 | About 6,600 characters fewer in each, measured. A stat line of the old kind is still read |
| **6** | **The You screen** as drawn, a bar's own page with why it moved, and "What happened" with new levels | `characterScreen.jsx`, `recap.js`, the after-skip screen | 1, 4 | Beside the drawing, at 1920 and 1366; notice, words, Reduce motion |
| **7** | **Play it:** a month on each strength with a pretend AI, and half a year: does a steady go take each from nothing to the top in about six months, does every one of them move, does each make a difference he can see, and does a month left alone feel right | a report, and the numbers put right with the planner | all | Nothing on the screen that does nothing |
| **8** | **The Sovereign becomes the Emperor,** by [the list](emperor.md) | the list | nothing | as the list says |

**Order:** 1, then 2 to 5 side by side, then 6, then 7. 3a to 3d and 4a and 4b touch different files, except `character.js` (3d) and `person.js` (4b, 5): one at a time there.

**Not checked yet, for whoever builds:** that "ask for more" can take a wider range without paying more than the buyer has; what else reads `drift` or `leads` in the scenario; and that a technology can start a quarter done (Intellect's extra) without the Science screen's days going wrong.

**Claude B's inventory** touches no stat, so neither plan waits for the other.
