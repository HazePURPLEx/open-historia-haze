# Phase 1B | Do different skips change the save?

**20 December 2026 · Roboticist 6.3 and 6.5 · Single player**

All three discrepancies from [Phase 1A](../../../src/runtime/skipConsistency.test.js) persisted after the game wrote and reopened a campaign. The first wrong value was already present in the turn submitted to the store. **Keep the existing writer and rollback mechanism.** The proposed [schedule patch](candidate.patch) corrected the three outcomes in an isolated copy. This QA branch leaves the playable engine unchanged.

## What changed in play

A London campaign started on 1 January 2016 with a Tuesday household arrangement and dinners on 1, 8 and 29 January. The ordinary trip was on 12 January. A second campaign moved it to the 8th. Both versions gave the same results.

| Experiment | Original save after reopening | With the proposed patch |
| --- | --- | --- |
| 28 days in one turn, away on the 12th | Dinner on the 8th was done and appeared in the diary | Unchanged |
| Four weekly turns, away on the 12th | Dinner was done, but its diary row had no dinner | Dinner appeared exactly once |
| 28 days in one turn, away on the 8th | Dinner was missed, the diary showed Paris | Unchanged |
| Four weekly turns, away on the 8th | Dinner was done, the diary showed Paris | Dinner was missed, the diary showed Paris |
| 400 days, away on 2 January | Zero household occasions on that date | Zero |
| 401 days, away on 2 January | One false occasion survived in the historical total | Zero |
| 401 days generated in four segments | Same false occasion, one player turn | Zero, still one player turn |
| 7 then 394 days, away on 2 January | Zero, two player turns | Zero, two player turns |
| 401 days, home on 2 January | One genuine occasion | One genuine occasion |

For the long runs the only household arrangement was Saturday 2 January, active that day alone. At 401 days the requested landing date was 5 February 2017.

The 28-day runs kept the correct diary dates from 2 through 29 January. With travel on the 12th, the household recorded the 5th, 19th and 26th. Moving the trip to the 8th restored the 12th. The landing-day plan on the 29th remained playable. The game began on round 1 and ended on round 2 or 5 as appropriate.

## Where the records first disagree

1. **Dinner disappears on resuming play.** On 8 January the evening is correctly left open. On 15 January the weekly run marked the plan done but only wrote diary rows for 9–15 January. The earlier row remained empty. The proposal fills the existing row when leaving that day without running routines or household settlement twice.
2. **Travel on the first day is overlooked.** In [schedule.js](../../../src/runtime/schedule.js), automatic completion considers plans from the starting date through the day before landing. The list used to decide whether the player was away started one day later. The proposal checks the actual travel record for each pending plan.
3. **A travel exclusion disappears after 400 days.** The diary kept its last 400 days, beginning 3 January. The [household](../../../src/runtime/household.js) still considered the 2nd. The saved travel record still contained 2 January. The proposal checks the older eligible arrangement dates against travel as well. It leaves the diary cap in place.

The last case is easy to miss. [History cleanup](../../../src/runtime/tidyLife.js) folds routine nights older than 92 days into totals. Both detailed lists were empty. The incorrect record had `times = 1`, `earlier = 1` and `lastNight = 2016-01-02` for Ana. After the patch the trip generated no row for Ana. The control at home still produced exactly one.

**Remaining limit.** The 401-day January location summary covers the retained 29 London days and omits the earlier Paris day, even with the proposal. The dated travel entry itself survives. A decision about preserving complete monthly location totals belongs with diary retention. The patch does not reconstruct old saves or expand the 400-day history.

## Evidence and scope

- Tested [a5fb3611](https://github.com/HazePURPLEx/open-historia-haze/commit/a5fb3611c77c9e0e0a032a39c055d0847a094716), based on Roboticist 6.5 at `75ec1904`. The only candidate engine file is `src/runtime/schedule.js`. Its Git blob changes from `0e58e1b3` to `ebf397d1`.
- Each run of the [matrix](matrix.txt) exercises 18 campaign cases, 32 completed player turns and 38 fixed mock responses. The focused Node suite went from 74/77 to 77/77. These are separate counts.
- Loaded each version's ZIP independently, selected the London start for a synthetic player and seeded the same travel, plan and household records. The 6.3 campaign was created and reopened from that scenario. No personal campaign, 6.5 rules imported into 6.3, or paid AI requests were involved.
- Called [simulateTimelineJump](../../../src/Game/AI/gameplay.js) with fallback disabled. The mock returned the requested stop, a quiet summary and empty event and record lists. The engine still supplied its own historical events. Their dates and titles matched across the compared runs. No AI-generated travel or schedule instructions were supplied.
- Used production validation, settlement, [writeCanonicalTurnState](../../../src/runtime/gameState.js), [desktop storage](../../../server/libraryStore.js) and the read path. Each stop was reopened by another Node process. Compared the submitted fields with the reopened bundle and checked the rollback snapshots, final world, diary, plan statuses, household history, date and round.
- Headless Node 24.24.0 routed local API calls directly to store functions. Express middleware, browser UI, the live Advisor, full narrative opening and remote providers were outside this test. React and provider adapters were replaced, Node supplied SHA-256, and the stock tile archive was unavailable. The game used the scenario map fallback. The harness did not replace the simulation, date logic, validator or save store.

## Reproduce

Use a checkout of this QA branch with JSZip installed, Node 24, Git and Python 3. Run from the repository root. Each command creates a new temporary data directory and prints its location. The optional candidate command applies the patch to a temporary copy of the schedule module. It does not edit your checkout.

```powershell
python docs/integration/phase-1b/run.py
python docs/integration/phase-1b/run.py --candidate
```

The first command verifies the known **incorrect** baseline outcomes. The second requires corrected outcomes. Add `--version 6.5` or `--version 6.3` for just one scenario. The matrix columns give the version, case, January travel day (0 means home) and successive skip lengths in days. Each case folder contains a log, test saves and rollback snapshots.

**Recommendation.** Treat the patch as a review candidate. Before promotion, check the landing-day diary in the UI, including a manual edit while stopped, and follow the repository's player update process. Keep the clock extraction separate.
