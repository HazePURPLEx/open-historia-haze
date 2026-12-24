# What a night reaches in the rest of the game

Agent 4 (`night/links`). Every place outside the scene screen that reads what a night leaves, what it reads, what the rebuilt night changes for it, and whether it is done. Held to by `src/runtime/theNight.test.js` (whole nights, played by the game's own `playSceneBeat`, `endScene`, Undo and time skip on a world in memory, with a pretend answer) and `src/runtime/nightLinks.test.js`.

**What a night leaves**, all in the one write that ends it (`gameplay.js` endScene): the log's row for each woman (`household.log.nights`, `rows`), her profile (ease, spot, tried, likes), his bests, his book's review, her card's `feels`, the private record of the two of them (`household.personal`), the scene's memory (`world.sceneNights`), the drive (`world.sceneDrive`), the plan it came from, the heat of their texts, his powers' uses, and now `world.sceneKeeps`.

| Place | What it reads | What the new night changes | Done |
| --- | --- | --- | --- |
| **The log and its totals** `household.js` nightsOf, togetherWith, actTotals, bedroomSummary | a row a woman a night: `counts`, `sceneId`, `came` | two fields more on the row, `fill` and `older`; both kept, put away and undone with the row | yes |
| **His stage** `household.js` stageOf | nights, scenes or times, a woman had before for less | a night with `older` is two towards the next stage, in all three ways of counting; the count shown is the count used | yes |
| **Her page** `people/PersonPage.jsx` | togetherWith, her profile, her card | how the last night left her, what each thinks of the other out of 10, how used to him she is, what is found out, what is left in her (`people/LastNight.jsx`, by `standsOn` and `herScoreOf`) | yes |
| **The affair** `affairsTab.jsx`, `affairs.js`, `household.js` | the lover's record | `tie`: shown, his to change on her page and in the list; the Advisor can file it and is told it ("her husband Tom") | yes |
| **Bedroom's page** `bedroom.jsx` | the practices, ease | `favours`: whom a position brings on fastest; `where`: where a finish goes, for the bars | yes |
| **Bests and places** `sexRecords.js` | the beats: `came`, `acts`, held back | holding back is `how.held` now | yes |
| **His book** `dicksBook.js`, `dickTab.jsx` | the log, bests, reviews | nothing: all from the log | checked |
| **The ledgers** `threeForms.js`, `lives.js`, `paragonsLedger` | the log's nights and rows, `partnerKnows` | nothing | checked |
| **Word of him, still feels him, spoilt** `afterHim.js` | the log's last night, ease | nothing | checked |
| **Her texts and calls** `gameplay.js` phoneVariables, `afterHim.js` | heat, the log, her record | guilty, glowing or hooked reaches how she texts, till their next night | yes |
| **Who may text him first** `dirtyTexts.js` | heat, the log | one left hooked comes before one who isn't, and it says why | yes |
| **The day after's text** `sceneHer.js` | `sceneNights[].next` | nothing | checked |
| **The two of them in private** `privateContinuity.js`, `personalLife.js`, `relationshipUpdate.js`, `relationshipFollowUp.js` | the beats' moves, `acts`, `liked`, her turns | a gentle pace is `how.pace` now, not "pace: slow" in his words; a shower, or a talk first after a guilty night, is no boundary | yes |
| **Bets about his size** `sizeBets.js` | the pace, her bar | "gentle" as "slow" | yes |
| **The Advisor's chat** `advisor.jsx` | `pendingSceneCompletion` | the night is saved first with a plain card, the written one takes its place; each sent once, in order | yes |
| **The child** `expecting.js` | the night's `came` and now `fill` | the story's (agent 2); the percent shown is the one rolled, for 24 women on 24 days | played |
| **Time skips** `skipNights.js`, `settleArrangements` | the log | a night the story tells is a row as before, with no `fill`: the day's own chance, no bar. It doesn't touch `sceneKeeps`; how the played night left her stops being said once a later one is on the log | yes |
| **Days passing** | `sceneKeeps` | nothing runs: his load and what is left in her are worked out from the date each time they are read | yes |
| **Undo and the history of changes** `recordChanges.js` | every record a night writes | `sceneKeeps` is one of them: back as it was, or gone where there was none | yes |
| **Going back to this morning** `rewind.js` | today's moments | nothing: ending a scene clears them, so none is kept across a night | checked |
| **Someone renamed** `people.js` | what is kept by name | `sceneKeeps`, and the drive's own records, which were left under the old name before | yes |
| **Week Planner, calendar** `schedule.js`, `plan/WeekPage.jsx` | the plan the scene came from | nothing: done with the night, in the same write | checked |
| **Your week** `recap.js` | the log before and after | nothing | checked |
| **A shared game** `multiplayer/host/projection.js` | the whole world | `sceneKeeps` joins `sceneDrive` among what no other seat is sent | yes |
| **A scenario made from his game** `server/scenarioRecords.js`, the store's list of world keys | named keys only | nothing: `sceneKeeps` isn't on the list, and the log's nights never were | checked |
| **The Advisor** `household.js` advisorHouseholdBlock, `affairs.js` | totals, lovers | the tie, one word | yes |
| **A scene started in the chat** `scene.js` sceneFromAdvisorReply | the reply as a first beat | it has no `how`; the night begins from the next | played |
| **Tidying old nights** `tidyLife.js` | arranged nights only | nothing: played ones stay whole | checked |

## Played in the real game

24 Dec, the test game (Fate 6.6) with the pretend AI: two nights with a married woman, each ended, read on her page, in the log, the book's bests, the affair and the chat, then undone from the chat. Every number was the beats' own, but for the Tease one in the README. The second started from what the first left: his load at 67, hers at 33, and she wanted to talk first. One request a beat and one for the end. After Undo nothing was left of either.

A beat's request against the one before the rebuild, the same eight moves on the same twelve nights, with one woman and with two: from 377 characters shorter to 172 longer, shorter as a rule. The write-up's is 345 shorter.

![Her page](her-page.jpg)
![Who a position brings on fastest](favours.jpg)
