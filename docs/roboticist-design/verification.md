# Roboticist independent testing and resume sheet

**Checkpoint 19 December 2026.** All 11 design steps drafted. Gameplay implementation awaits owner approval. Resume at 07:34 UK time on 19 December for the scheduled independent review. Read current space-layer HEAD and other agents' results first. The design baseline is 54cfec19. Use London Roboticist 5.4.1. The original Fate document is obsolete. Use disposable saves and simulated providers. Keep private data out of Git.

## Assign one row per tester

| ID | Design completed | Independent check still needed |
| --- | --- | --- |
| [B1](business.md) | Funding to delivery traced | Test insufficient funds, retry formation and partial delivery. No orphan firm or repeated income. |
| B2 | Quarter closes at £1.84m in fixture | Compare one 90-day run, three 30-day runs and daily settlement at fixed demand. Report residual pennies separately. |
| B3 | Executive comparison and AI delegation specified | Test the £500k boundary, replacing the CEO, two managers and the losing share trade. Expect £1,820 total investor wealth. |
| [A1](advisor.md) | Intent table ready | Compare silence, fictional dialogue with embedded tags and a real instruction. Only the last changes the world. |
| A2 | Mixed request replay defined | A failed hire cannot repeat the £980 trade. Check delayed responses after changing campaigns. |
| [R1](relationships.md) | Three responses to the same crisis | Compare departure and rejoining. No duplicate resources, institutions or secret knowledge. |
| R2 | Visibility and history rules defined | Cover and uncover the mark. Reopen a completed scene before recap. Check one recorded outcome and correct observer knowledge. |
| [I1](integration.md) | Current writers mapped | Trace one transaction through each actual writer. Check personal vs business balances and net worth. |
| I2 | Mixed receipt replay designed | Exercise E7, pending appointment, undo, delayed callback and day-three auto stop with a later forecast. |
| V1 | Partial baseline measured | Repeat in a clean, dependency-complete checkout. Capture Node version, commit, failed assertions and test totals. |
| V2 | Review matrix and release checks ready | Compare independent results, reconcile conflicting assumptions and identify remaining approval decisions. |

### Copyable assignment

> Read docs/roboticist-design/verification.md on space-layer. Independently test the assigned IDs against the current branch. Use a disposable checkout. Report which behaviours exist, which are only proposed and which fail. Supply a minimal reproducer and expected versus actual state. No gameplay edits, paid calls or private logs. Return evidence in chat or a separate review branch. Do not overwrite another reviewer's work.

Suggested split for two accounts. Tester one takes B1–B3 and I1. Tester two takes A1–A2, R1–R2 and I2. Scheduled review owns V1–V2 and uncovered items. If interrupted, record ID, SHA, status, commands, evidence and next single action. Use verified, failed, blocked or proposal-only. Do not fail current gameplay solely for lacking a proposed feature.

## V1 | Baseline evidence

Node v24.24.0 on a partial working copy with focused sources refreshed from 54cfec19. Reproduce from repository root in Bash with normal project dependencies installed.

```bash
node --test src/runtime/{venture*,investors,ais,mirrors,threeForms,dicksBook,household,sceneRecap,recordChanges,sceneContinuity,continuityFollowup,turnCommit}.test.js src/Game/AI/{timelineDates,jsonSalvage,skipRecordsCheck,advisorRequestModes,recordCheckScope,lifeFocus,skipPhases}.test.js
```

268 passed. advisorRequestModes.test.js and lifeFocus.test.js could not start because pmtiles was unavailable. One further failure in ventureLaunch.test.js line 110. The regex expects the call to end after mayLaunch or fromSkip. Both background call sites in main.jsx now have a guard after those fields. An independent source check confirmed two calls with mayLaunch false and guard present. Recommend a behaviour test for both paths plus a late callback. Do not remove the guard. No runtime fix or test edit made.

The auto-stop helper recovered 4 January from an invalid 1 January stop and a valid 4 January notable event with maximum 31 December. Live automatic skip, real provider output, complete build, save/reopen and full UI remain unverified.

### Existing settleVentures benchmark

Milliseconds, median / p95. Five warmups then 50 samples per case. Same unchanged input per invocation, no model, persistence or rendering. Timing noise is substantial. Compare on the same host before drawing conclusions.

| Ventures | 7 days | 30 days | 90 days | 365 days |
| --- | --- | --- | --- | --- |
| 1 | 0.34 / 0.64 | 0.27 / 0.52 | 0.14 / 1.00 | 0.16 / 0.41 |
| 30 | 2.14 / 4.39 | 3.66 / 5.32 | 2.04 / 3.12 | 1.75 / 2.70 |

Recreate with normalizeVentures, unique names and IDs, kind business, stage launched, audience 50, price 200, orders 1, staff 2, wage 20000, quality 75 and auto true. Call settleVentures with start 2016-01-01 and addGameDays for the end, default options. Sample performance.now around settlement only. Sort and take zero-based indices 24 and 47. These are independent ventures, not a portfolio benchmark. Repeat with actual company payers and funds.

## V2 | Resume in this order

1. Check whether another tester already ran the blocked suites. Re-run remaining gaps, then isolate the launch assertion and fractional revenue difference. Confirm whether the latter reaches persisted company cash.
2. Trace the earliest automatic stop through the actual forecast and settlement code. Verify facts due after that date never enter the recap. Compare one long skip and equivalent short ones under identical dated inputs.
3. Test the integration sequence with a mock response. Report unsupported proposed operations separately. Check no per-day, per-company or per-holding model requests. Measure total input tokens, number of calls, retries, engine duration and provider duration separately.
4. Cross-check business, Advisor and relationship proposals against the same permission and receipt rules. Preserve private knowledge. Verify a mixed failure cannot trigger duplicate compensation or stats. Test reopening and undo before approving migration.
5. Return a concise evidence report and update only the relevant design pages. Proposed first build after explicit approval is a single share order through the Advisor with settlement, replay and undo. Open decisions include issuer scope, discretionary reserve defaults and handling inseparable compound requests. No release signoff yet.
