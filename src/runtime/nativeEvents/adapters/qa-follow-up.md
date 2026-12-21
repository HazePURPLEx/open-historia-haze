# Agent 2 after-action report · 21 December 2026

Branch `native-events/effects` in HazePURPLEx/open-historia-haze. Reviewed [QA at 038da033](https://github.com/HazePURPLEx/open-historia-haze/blob/038da03372b851c9d6c25e42668f88aac2e2d273/docs/integration/native-events/qa-review.md). The report was complete when read and unchanged on recheck. No approval inferred. No changes to other branches, no merges and no production switch changes.

| Revision | Scope |
| --- | --- |
| `63451c51768f4047eb43b86cd91f8475db5b59a0` | Previous effects handover |
| `998279680170a427e74e552e733e2d2aead368b6` | Stale cards, diary dates and identity privacy |
| `afaa8057747fdea7cf97b43f6f279610a8e3f707` | Tested code tip, authored chains, memories, rewind guard, regressions |
| `550f1948870bde042bb1da1f0b2c2bbc96137af7` | Integration host, older planner and cards |
| `b6dfd47c699c25f2afe6ad40f5530fc639ab141f` | New planner tested separately and with that host |
| `2c720ea21c10297ee3bc2f025b0ffad3ece3dca2` | Authored pack and UI |

## Reproductions and outcomes

- **P1-1.** A paused project disabled every option as cancelled. With the effects fix, the real host session fixture now gives projectPaused on test/review, or projectFinished at 100%. The missing-row case gives projectCancelled because an absent row alone cannot establish a discovery. Leave it for now remains enabled. After JSON reload and normalization there are zero bookings, zero pending cards and one receipt. A second click is refused. Balance, science and relationships stay unchanged. Ownership, campaign, identity, stale option and explicit result checks still apply. A paused or temporarily hidden follow-up waits instead of disappearing.
- **P3-1.** Confirmed the raw date and a second discrepancy where previewing the first occupied morning promised the wrong session. The preview and booking now use the same slot selection. A busy morning showed 16 January 2016, afternoon before and after the choice. Uses the game's date formatter.
- **P2-1.** Reproduced a statement accepting a civilian alias if the registry stripped the authored speaker. Anonymous footage now excludes the civilian name from projected facts, receipts and press attribution. A stripped statement fails closed with identity. The intact authoring produces Statement from The Emperor.
- **P0-1 and P1-2.** Reproduced six load failures mixing the new core with the old translator. A second defect emerged when bypassing the translator. Booking a calibration never queued the raw pack's cold start because the trigger changed subject from project to booking. The effects now carry the verified project through a booking or reviewer and back to the project for a demo. A missing result waits. A failed result allows retest and cannot unlock the demo. A passed result allows acknowledgement followed by a viewing. Choosing secrecy books nothing and queues no publicity. Reviewer refusal creates no session. A recorded acceptance permits notes and revalidates that decision.
- **Calendar persistence.** With the authored pack and the new core, an actual 16 June opportunity produces a private 23 June reminder. The effect recomputes the lead time from the offered day and the registry milestone. July's dated comparison survives reload and loss of temporary opportunity rows without changing officeholders. The old host strips milestones, so this does not enable event 14 in that host.
- **Additional financial issue.** With a same-day rewind moment, £100 in countryStats and an explicitly authorised £80 calibration, backTo restored the outstanding card, removed the plan and cleared the spending line but left £20. The effects now refuse that unsafe debit with reason rewind before any change. The same exercise retained £100, one pending card and no payment or booking. This is a safety guard, not a complete change to the shared rewind implementation. The workshop in the current host is free. A supported paid fixture without that incompatible checkpoint still gives £20, one £80 debit and one appointment, with no duplicate on replay. Insufficient funds and an invalidated slot leave the original snapshot intact.

## Checks

The effects copy and two disposable integration archives used Node 24.24.0. Archive A contained the integration tip with only Agent 2's changes overlaid. Archive B also overlaid the new core's nativeEvents files. No Git merges. No visual change on this standalone branch. The disabled feature's UI and notice belong to the integrator.

| Check | Result |
| --- | --- |
| Effects branch, plan regressions plus choices | 178/178, including 18 choice tests |
| A, plan regressions plus native tests | 215/215, including 55 native tests |
| B, native tests alone | 53/59. The same six host tests previously failed at 48/54 before these changes with invalid memory calendar |
| B, direct registry and planner without the old translator | All 15 pack definition cases, recorded guards, both reminders, July outcomes and the new raw chain tests passed |
| B, effects exercised with injected eligibility | All 40 authored options passed reload and retry checks. The 6.5 calibration demo kept £2,940, with a completed 16 January test and planned 19 January viewing |
| Synthetic year | 5,366 observations, 128 retained receipts, 75,336 bytes, zero writes, 53 ms acceptance on the measured run |

Commands from the relevant repository root in Bash

```sh
# Effects and A
OH_QA_ROBOTICIST=6.5 node --test src/runtime/roboticist65.test.js src/runtime/lifeEvents.test.js src/runtime/unseenEvents.test.js src/runtime/recordChanges.test.js src/Game/AI/scriptedEventResolution.test.js src/Game/AI/scriptedEventBindings.test.js src/Game/AI/advisorRoute.test.js src/runtime/politicsStage1.test.js src/Game/AI/lifeOrderLevers.test.js src/runtime/eventImprovements.test.js src/Game/AI/eventPlaces.test.js src/runtime/skipConsistency.test.js src/Game/GameUI/updates/updateNotices.test.js src/noGradients.test.js src/runtime/i18nCatalog.test.js $(find src/runtime/nativeEvents -name '*.test.js')

# B
node --test $(find src/runtime/nativeEvents -name '*.test.js')
node src/runtime/nativeEvents/fixtures/verifyCards.mjs
node src/runtime/nativeEvents/adapters/verifyQA.mjs
node src/runtime/nativeEvents/adapters/verify.mjs --cards

# A, disposable save folders and mocked requests
NE_VARIANT=control bash scripts/demo/nativeEvents.sh ../control.jsonl
NE_VARIANT=on bash scripts/demo/nativeEvents.sh ../on.jsonl
```

Compared each recorded calls array by equality. Each variant made exactly one mock request per skip. 1–8 January prompt, history and format hashes were 0383f27d935a7cdc, 03d8ace7e3a835c6 and e84f4de9c80baa9d. On 8–15 January they were 2af0ffeeac377b90, 7a3c32e17ecb856e and e84f4de9c80baa9d. A card remained pending in the enabled save. Zero additional requests or serialized prompt growth in these skips. No live or paid calls. No provider-facing code or typed-choice matching added. No independent capture of the next Advisor turn, browser playthrough, complete npm suite or release build in this pass.

## Remaining handoff

- **Agent 1** · Keep the authored registry and calendar contract consistent with Agent 4. The direct tests pass at b6dfd47c. Confirm trigger supply for demos, meetings and completed research within long skips.
- **Agent 3** · Add the projectPaused message and a rewind safety explanation with Agent 4. The current cards fall back to generic text for new reason codes. Show save-time refusals visibly (P2-2). Recheck the card at desktop and phone widths. Confirm content direction for events 6 and 9 with the owner.
- **Agent 4** · P0 remains a release blocker. Replace the legacy translation with direct registration against the new core. Preserve per-option guards, identity, milestone and display data. Guard both landing and rendering against registry failure. Confirm the diary and private reminders actually appear. Use live shared, activeId and busy guards for both cards and writes and check the mid-skip race (P2-3/4). Preserve country-backed Fortune across same-day rewind, including existing snapshots, before relying on paid slots. Use authored photo visibility facts, supply workshop location or explain its absence, and provide actual opportunities for the remaining events. Keep the switch off pending combined verification, notice, catalog and browser checks.

Direct fixtures do not establish that all 15 events are reachable. The current host offers the first three and has no live reviewers. This report is not release approval.
