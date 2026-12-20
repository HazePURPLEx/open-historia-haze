# Phase 1B time-skip repairs

20 December 2026 · Fate London Roboticist 6.3 and 6.5 · Single player

All 18 campaigns passed after reopening. The [original investigation](https://github.com/HazePURPLEx/open-historia-haze/tree/62c1b2b717477ebb2f12b438b66852f218aa64b3/docs/integration/phase-1b) traced the discrepancies to the schedule before the turn reached storage. This branch applies the repairs in the engine and covers the missing travel day in monthly totals. The save writer, rollback format and shared clock are unchanged. The fixes apply when advancing time. They cannot recover details already lost from earlier saves.

## What to expect in play

The test starts in London on 1 January 2016. It compares one 28-day skip with four weekly skips. A separate campaign has just one household arrangement, on 2 January.

| Situation | Reopened record |
| --- | --- |
| Stop on 8 January with dinner planned | The evening stays open for edits. On advancing again the dinner appears once, just as in a single jump. |
| Spend 8 January in Paris | The London dinner becomes missed when the player moves on. The diary shows Paris. |
| Reach 29 January | That day's plan is still playable. The weekly and single jumps agree on diary dates and household nights. |
| Spend 2 January in Paris and advance 400 or 401 days | No household occasion is counted for the 2nd, including in historical totals. January shows 29 days in London and one in Paris. |
| Stay home on 2 January and advance 401 days | One household occasion remains in the historical total. January shows 30 London days. |

The diary starts on 2 January, the first elapsed day. A 401-day jump ends on 5 February 2017. Splitting it after seven days or generating it in four segments gave the same final records. The four segments still count as one player turn.

## How it works

- [Schedule settlement](../../../src/runtime/schedule.js) checks travel on the plan's own date. It fills the previous stop's existing diary row without replaying the day's routines or household nights.
- Older household occasions are checked against travel even when they fall outside the last 400 days of detailed planning.
- Earlier locations join the diary before the 400-entry limit is applied. [History cleanup](../../../src/runtime/tidyLife.js) uses the same whole-month boundary as normal end-of-turn cleanup. The existing summary still lists at most four locations per month.
- [Regression tests](../../../src/runtime/skipConsistency.test.js) also cover edited plans with matching names, retries, repeated skips and a multi-day trip spanning the cutoff.

## Reproduce

Use Node 24, Python 3 and the project's JSZip dependency. From the repository root run the following commands.

```powershell
node --import ./docs/integration/phase-1b/env.mjs --test src/runtime/skipConsistency.test.js
python docs/integration/phase-1b/run.py --jobs 5
```

Use `--version 6.5` or `--version 6.3` on the Python command to limit the run. The [runner](run.py) checks the current engine directly. It prints a new temporary folder containing logs, saves and rollback snapshots. Each [case](matrix.txt) lists the scenario version, case name, January travel day (0 for home) and consecutive skip lengths.

## Verification scope

The run used 18 synthetic campaigns, 32 completed player turns and 38 fixed mock responses. Each campaign starts from its own scenario ZIP with scripted London, travel, dinner and household records. The harness calls [simulateTimelineJump](../../../src/Game/AI/gameplay.js), validates the results, writes canonical turns through the [desktop store](../../../server/libraryStore.js) and reopens each stop in a fresh Node process. It compares submitted and saved records, rollback snapshots, dates, rounds and the dates and titles of historical events. No personal saves or paid AI calls were used.

A separate mock Advisor check filed Paris travel and a London dinner on 8 January through `prepareHouseholdFiling`. After JSON round trips, the plan was open on the 8th and missed on the 15th. The Paris entry contained no dinner.

The offline harness routes requests to store functions and substitutes provider and browser dependencies. The scenario map fallback was used. Express middleware, live AI and the browser interface were outside this run. Vite was unavailable for a full build and the update notice still needs visual review.
