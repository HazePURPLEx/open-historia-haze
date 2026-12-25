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
