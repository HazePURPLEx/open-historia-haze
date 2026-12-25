# His own bars, job 1: the record

25 December 2026, Claude L, on `game/stats-bars`. The plan is on `plan/your-stats`. This is the first of its jobs: what the bars are, what they come to, and how something he did is counted. **Nothing in the game uses it yet and he sees nothing new:** jobs 2 to 6 do that.

All of it is in `src/runtime/yourStats.js`, every number of the plan's tables with it.

## For whoever builds the next jobs

- **`statsAtWork(world, { date })`**: what the bars come to, one name for each thing: `growth`, `prices`, `votes` and so on. In a game without the new bars it gives back "as before": what multiplies is 1, and `men` and `likesBack` are null, for whatever the code did till now. So there is no need to ask first.
- **`counted(world, { what, size, date, why })`**: something he did. `what` is a row of `BUILDS`, and one row may build a bar and a life both: call it once for one thing done. `size` is small, medium or large where the plan gives a range. `why` is his to read: "the gym", "Sutton is yours". It gives back the world, and `moved` with a `level` where it is a new one.
- **What no record shows,** and a choice that fits a life: the same call with `stat` and `by` (`TOLD`, `CHOSE`).
- **`onForm(world, { by, date })`** puts him on form; `formOf` and `formWords` read it. It eases off by itself.
- **`barValue`, `levelOf`, `levelWords`, `toNextLevel`, `barDoes`, `barExtra`**: for the screen and for what the AI is told.
- **`yourStatRows()`** are the rows a scenario ships; **`withYourStatsBegun(world)`** begins them, once the start form is filed. A game has the new bars only where `person.yours` is there.

**The keys are the old ones,** so that whatever reads them goes on reading them: Fame is `publicProfile`, Trust `reputation`, Influence `politicalInfluence`, Street name `underworld`, Power control `ringControl`.

**Tenths count.** A session at the gym is 1.3. The bar keeps whole points and what is over waits in `owed`: read `barValue`, not `values`.

## In the save

`person.yours`: where each bar began, the day each was last built, the reasons (one row for a reason in a month, 240 at most), and his form. An Undo puts it back with the bar. A shared game keeps it from the others with the rest of his person.

## Left for the jobs that need them

- The amounts that put him on form (a good night, rest, family): the plan gives none. Job 4b.
- The easing down after 35 days: its two numbers are here (`LEFT_ALONE_DAYS`, `EASES_A_WEEK`), the doing of it is job 4b's.
- `movePersonStat` (press, parties, Rostra, research) moves a bar and gives no reason. Job 4a and 4b.

**To the AI:** nothing sent has changed. **Tests:** `yourStats.test.js`, twelve.

# Job 2: the scenario's own list

25 December 2026, Claude L, on `game/stats-scenario` (with job 24 under it). Fate: Rise to Power starts with the ten bars, his three lives and Power control in place of the 21; Partners, wives, children and Fortune are counted as before.

![Before, and now](new-list.jpg)

- **Each begins where it did, the same in all three strengths:** the plan gives no other figures. Trust begins at 50, where Reputation was.
- Nothing drifts any more: Fame doesn't fade by itself, and Stress and Energy have gone. The easing down is job 4b's.
- Clinical Research and Product Manufacturing raise Trust, as they raised Scientific reputation. Two of the hint lines wait for Trust 60. The Gemini Engine puts him on form twice as fast, where it halved Stress: `onForm` counts it.
- Where he begins is kept as soon as the start form is filed (`withYourStatsBegun`, in `advisor.jsx`).
- **To the AI, in a new game:** the block about his stats is 2,507 characters with a message to the Advisor (9,795 before) and 2,068 with a skip (9,356). Job 5 changes it again, to the plan's wording.
- **6.6, 6.7 and games already begun are as they were.** Tried: a new game from each copy of the scenario, the form sent, the You screen opened.
- **No notice yet:** the bars don't count in the sums till jobs 3a to 3d are in, so it goes with the You screen (job 6). Some pages still say "Public profile" in words of their own.

## They grow from what he does: business, streets and politics (job 66)

`src/runtime/growing.js` reads what is new on his records between two worlds and counts it (`yourStats.js` `counted`): deals signed and kept, businesses, staff, managers, boroughs, fights, gangs, dealers, votes, seats, laws, movements and wars. It is asked by `withRecordChange` (what he does at once, taken back by its Undo) and as a time skip is finished. A skip also counts each whole month, on the 1st.

![After a skip of a month](grown.jpg)

Three figures the plan leaves open were chosen here, each one line of that file: a deal is small under £10,000 in its first year and large from £250,000; he leads few under 10 people and many from 100; a law the story tells of is his where he leads that country.

## They count in the game's sums (jobs 62 to 65)

Each sum asks `statsAtWork(world)`, and in a game without the new bars gets exactly what it had. `yourStatsCount.test.js` takes every one of them three times: such a game, a bar at 0 (the same) and at 100.

- **Business** (`ventures.js` `boostOf`, `investors.js`, `press.js`, `character.js`): growth, what his staff do, running costs; what investors and buyers bring; how far they go when he asks for more; how soon a paper says yes. A mortgage's payment stays and less of it is interest, so he is done with it sooner. A CEO's pay isn't taken once Leadership is at level 5.
- **Streets and wars** (`turf/ground.js`, `turf/trade.js`, `shop.js`, `wars.js`): what he and his men count for, prices, dealers, the black market, his own soldiers and robots.
- **Politics and people** (`votes.js`, `movements.js`, `phoneTexts.js`, `circle.js`, `rostraNetwork.js`).
- **Science and powers** (`science.js`, `techAtWork.js`, `powerEffects.js`): the Workshop, healing, a head start on the next technology of a field, his powers half as strong again at the most. The Shadow technologies raise his Street name and make the black market cheaper, by what they took off Suspicion.

![The Underworld page with Street name at 82 and Fitness at 60](at-work.jpg)

## They grow from people, learning and his lives, and ease down (job 67)

`src/runtime/growingLife.js`, beside `growing.js`. A routine's sessions are counted day by day in `schedule.js`. Press, Rostra, research, space and a line of the story keep their day and their reason too (`withReason`).

- **Left out, on purpose:** the rows read off his nights (somebody new; the only one, and then another), and something hidden "buried for good", which no record tells from something found out. `counted` takes them in a line if somebody adds them.
- **Form's amounts are the builder's** (`PUTS_ON_FORM`): a paid month 30, a plan kept with family or somebody close 15, a day away 6, a better home 50. Good nights are left out.
- **Easing:** a point a week after 35 days, never under where he began, the same however the days are cut. What he still has keeps a bar up (`standsBehind`).

## What the Advisor and a skip are told (job 68)

By `told.txt`, in `person.js` `youText`: each bar, its level in words, how near the next one, his form, his lives and his powers. What no record shows comes back as `[YOU] Charm | large | why` (in a skip `you | …`), a life by `chose`, a number only by `set`. A `[STATS]` line is still read.

- **Sizes, a new Rise to Power on its first day** (the whole block, with his home and Fortune): Advisor 9,795 characters before, 2,992 now; a skip 9,356 before, 2,647 now.
- **One sentence more than `told.txt`:** in a skip, "Where an Action of his says what he becomes: you | which | set number", for "His Action happens as he wrote it".
- The scenario's Advisor rules say `[YOU]` where they said `[STATS]`, in two places.
- Tried in the game with a pretend AI, a line each way.

## The You screen, and "Your month" (job 69)

As the drawing has it: `YourBars.jsx` in place of the old rows, `OnForm` beside his name, and in `YourWeek.jsx` each rise with its reason and a new level as news. A game without the new bars looks as it did.

![Before; now; a bar pressed; after a time skip](you-screen.jpg)

![The update notice](notice.jpg)

- A pressed bar opens under its row, with what each level gives, what moved it lately and what builds it.
- What is told after a skip is kept with the recap (`recap.js`, `yourStats.js` `barsMoved`), so an older month still reads as it did then.
- **Form:** an empty day in his diary no longer counts as rest, only a day away. Counted as empty days it stood at its best all the time and meant nothing.

## Each life and its Mirror (job 71)

Built as [the plan](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/your-stats/docs/integration/your-stats/plan.md) has it, both ways, in `yourStats.js` (`HERS`), `growing.js`, `growingLife.js`, `mirrors.js`, `mirrorsRecords.js` (`helped`), `turf/ground.js`, `investors.js` and `movements.js`. Tests: `src/runtime/livesMirrors.test.js`, each of the three at levels 1 and 5, his and not his.

- **Valeria's better terms** count in what investors offer, the only deals whose money the game itself works out. Terms the AI writes in a deal are not changed.
- **Left out:** a night with her counts nothing here; a plan kept with her does.
- **More to the AI:** one line under 80 characters in her own chat before she knows him, from level 3; one line to the Advisor (`helped:`) once one of them knows him.

## How fast (measured 25 December, 20:20)

Months from nothing to the top at the plan's steady month (`pace.py`), by the game's own sums in a real new Rise to Power, with his bills paid:

| Fitness | Intellect | Charm | Connections | Trust | Business | Leadership | Influence | Street name | Warlord | Architect | Paragon | Power control |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 4.6 (was 2.8) | 4.8 (was 3.0) | 5.9 | 6.0 | 6.0 | 6.0 | 6.0 | 6.0 | 6.0 | 7.4 | 6.0 | 6.0 | 5.6 |

- **Why it was too fast:** two of his powers, Kinetic Engine and Absolute Mind, doubled every rise of Fitness and Intellect. Nothing but the gym and a street fight counts for Fitness: no firm, no bills. Without powers both take six months.
- **What changed:** those two powers say ×1.25 now, on their cards too. No other figure. What he writes as an Action, or sets, is as he wrote it.
- **Fame** goes by press and is not in this table. **Warlord** is slower, as the row read off his nights is left out.
