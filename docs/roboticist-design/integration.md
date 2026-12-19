# Integration | I1–I2
Ready for review against 54cfec19. [Brief](../roboticist-rework.md). All paths below are relative to src. Keep current native settlement and introduce per-effect evidence incrementally. This document describes a proposal.

## I1 | Who owns each change?

| State | Existing path | Proposed boundary |
| --- | --- | --- |
| Personal and company money | runtime/character.js, applyCharacterOps, withMoneyIn, withMoneyOut, settleCharacterPeriod | One transfer posts both sides together. Inspect paid amount. Never issue ownership for a partial debit. |
| Products and staff | runtime/ventures.js, settleVentures, companyBoost, businessTrade | Compute quantities and costs once. Game/AI/gameplay.js posts actual payments. Separate payroll from automatic trading earnings. |
| Ownership | runtime/investors.js floatCompany and tradeShares | Reuse known floats. External holdings require a distinct issuer with a canonical mapping. Reconcile before net worth. |
| Requests and orders | Game/AI/advisorRequestModes.js, main.jsx, runtime/turnCommit.js | A proposal has no effect until authorised. Preserve additions and deletions during settlement. |
| Personal history | Game/AI/householdFiling.js, runtime/scene.js, household.js, mirrors.js and threeForms.js | Use trusted source IDs and separate private state from visible recaps. |
| Timing and checks | Game/AI/timelineDates.js, gameplay.js, recordCheckState.js | Date validation sets the actual window. An in-memory running check protects simultaneous requests but cannot serve as persistent proof of each effect. |

## I2 | Replay example for mixed results

Proposed receipt fields are campaign, branch generation, source event or request ID, operation slot, stable target ID, effective date, status, requested quantity, actual quantity, reason and journal reference. Allocate operation slots when accepting an intent and persist them across regenerated wording. Include target identity in validation. Do not use the text, date or amount alone as a unique key.

1. Take an immutable snapshot including campaign identity, queued orders and permissions. Give the model only relevant current facts and dated constraints. Treat future project milestones as conditional.
2. Resolve the stop before committing. With origin 1 January, a valid final notable event on 4 January and a project due 31 January, settle through 4 January only. Never complete the project, book income or announce success early. When the stop cannot be established keep the current validation and retry path. Keep orders pending on failure.
3. Batch by meaningful dates such as contract delivery, appointment, payroll, commissioning and authority expiry. Settle elapsed time before switching rates. Use stable ordering on coincident dates. Avoid loops over each day per company. Recheck authority and available balance at execution.
4. Example event E7 has three independent effects. A £980 share purchase posts cash and units atomically. A meeting enters the diary. A CEO appointment lacks acceptance. Store applied, applied and pending respectively. On replay return existing receipts for the first two. Only the third can progress and only on new evidence. Do not convert “any direct change applied” into “all effects accounted for”.
5. For a missing effect with no initial operation, compare explicit obligations in the event to receipts. Flag unmatched facts for review. Never infer a second additive transaction from prose. Use the existing opt-in check on unresolved items only. If an answer cannot be matched, show unknown and leave balances alone.
6. Commit world, journal, receipts and order merge together. Verify current campaign and generation immediately before queued writes. If state changed, discard stale work or recompute from the current snapshot. Render actual results, then deliver summaries independently. Keep inaccessible details out of every speaker's context.

### Persistence and migration

Old saves with no receipts start tracking from the first new operation. Do not regenerate receipts by replaying historic chat. Preserve existing bank, ownership, launch and relationship records. If two names match, require disambiguation instead of merging by name. Keep residual pennies and delegation state with the save. Undo restores receipts, balances, positions, orders, hidden knowledge and the time window together. Invalidate callbacks from the abandoned timeline even if the player replays the same date. Compact resolved receipts only after their retry and undo windows have closed.

**Independent test.** Replay E7 twice, reload while pending, accept the contract, then undo. Expect a single purchase and meeting, a single appointment after acceptance, no appointment before it and no stale mutation after undo. Repeat with insufficient funds, duplicate callbacks and an order added during a skip. Confirm a failed purchase cannot leave shares behind.

**Decision for review.** Recommend starting with one share order and its receipts, then extending the same interface to business activity and household updates. Keep named external issuers optional. No new universal ledger that duplicates current balances.
