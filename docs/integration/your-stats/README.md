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
