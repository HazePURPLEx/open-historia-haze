# Agent 2 · Native choices v1

Import resolve and commit from choices.js and effectIds from effects.js (one directory up). Compile the pack with createRegistry(definitions, {effectIds, templateIds}). Call resolve(snapshot, occurrenceId, optionId) on the trusted live snapshot. A rejection has ok false and a stable reason code. A success has ok true, operations and receipt. Only pass the two IDs from a card. Inside the existing serialized save transaction repeat validation via commit(liveSnapshot, operations, receipt). On success save result.snapshot.world as one unit. On failure result.snapshot is the unchanged input. A retry is rejected. Never add the receipt to chat.

## Effect IDs for cards

| Effect | Required live evidence | Outcome |
| --- | --- | --- |
| scheduleCalibration | Active project and free workshop slot | One project plan, awaiting a completed test |
| offerPeerReview | Active project, available reviewer in circle | Private request in relationship memories, no invented acceptance |
| dismiss | Valid pending card | Close without cost or booking |
| schedulePublicDemo, schedulePrivateDemo | Passed calibration, working prototype and free workshop slot | One demonstration plan, no immediate publicity |
| scheduleFeedback | Accepted reviewer, free slot or linked appointment | One feedback plan |
| scheduleInterview, scheduleInvestorMeeting, schedulePressInterview | Available contact, free slot and knownCandidate, suitableInvestor + verifiedDemo, or publicCoverage respectively | One scoped meeting |
| offerConversation, acceptInvitation, rescheduleInvitation, declineInvitation | Known adult contact. Conversation needs sharedVenue. Meeting needs mutual interest, boundaries and availability | Private memory or joint appointment |
| scheduleResponse | Known competitor and publicDemo | One response booking |
| writtenReply | publicCoverage | Private reply decision |
| acknowledge | Live definition prerequisites | Dated local acknowledgement |

Use no choices for a purely informational occurrence. No automatic payment or relationship gain. Fees are optional trusted data for bookings, never arbitrary arguments from a card. Common reasons include stale, campaign, viewer, identity, unavailable, project, requirements, funds, slot, capacity and contact. The integrator owns translation and presentation. Never infer eligibility, consent or identity from prose.

## Agent 4 handover

Implementation commit 073694d212b5b8b2657f294dedbefe4a0cbca13b on native-events/effects, based on 0d467a9e. Only state.js, effects.js, choices.js, chains.js, choices.test.js and adapters/ under src/runtime/nativeEvents are owned here. No edits to UI, writer, campaign schema, packs, prompts, language files or scenarios. No merge.

1. Opt in only a supported solo campaign. Build a trusted snapshot with campaignId, activeId, player, viewer, date, world, registry and dated structured records. Set shared for multiplayer. For a pre-feature world call initialize(snapshot, stableSeed) once on activation. It begins at the current day. Unsupported versions fail closed. Preserve the resulting world with the regular writer. No cache or global state.
2. At a settled landing call prepareChains(snapshotAtLanding) from chains.js, plan(prepared, previousDay, landingDay), then acceptPlan(prepared, batch, previousDay) from state.js. Respect the planner's first blocking day and recompute at that landing. Use recordMemories(next.snapshot, ukCheckpoints(...)) with settled historical records only. Discard all tentative changes on interruption. Supply busy/unseen guards for clicks, not an active UI spinner as the settled turn. Persist world.nativeEvents privately and exclude from prompt, indexing and network views. Pending choices are never evicted. Ordinary receipts retain 128, recent IDs 512 plus live parent references. The through boundary prevents old batches being replayed.
3. For the 2c720ea cards use const view = cardView(live) from adapters/view.js. If non-null, call cardsFor(view.snapshot, {id:live.player,campaignId:live.campaignId}, live.date, {packs:[pack],check:view.check}). Both surfaces share the same occurrence IDs. Never save this view. It derives resolved from receipts. Mount view.reminders on the owner's diary. Never send card selections as chat. On click use resolve and commit as above. For a withdrawn card use cancel(snapshot, occurrenceId) on the pending ID. A cancellation cannot undo a settled booking.
4. Use a serialized transaction with a fresh world, active campaign and owner. Persist money, character ledger, plans, personal records, circle, deals, receipts and follow-up checks atomically. Register nativeEvents and countryStats for moment rewind together with existing sections, preserving absence on older snapshots. At base 0d467a9e neither is in MOMENT_SECTIONS. The rewind helper requires a complete same-campaign checkpoint. No partial reversal of payments. Save failure must discard the tentative world.
5. Use actual opportunity and domain data. Supply projects with id, active, tag, started, science researchId if applicable, workingPrototype and calibration {planId,date,passed} only when recorded. An appointment alone cannot provide a result. Review decisions need campaignId, parentId, subjectId, contactId, date and accepted. Supply current reviewers and free workshopSlots or meetingSlots with id, date, part and where. An explicit bindings[occurrenceId] may scope projectId, contactId, slotId and an existing feedback planId. For a paid slot require trusted matching slotId, authorizedCost and effect after displaying that price. No default fee. Rebuild factsBySubject and bindings after load and before commitment. Never trust them from a client.
6. With core 528465e and cards 2c720ea the raw registry rejects 'outcomes', then additional fields, guards and condition names differ. adapters/calibration.js exports calibrationPath(pack,createRegistry) as a narrow tested registry for the first three authored cards only. Use project IDs through this path and the parent receipt for the booking ID. It retains the cold-start per-choice guards. Do not replace the full registry with this subset or blindly remove unknown predicates. Reconcile the remaining pack with Agent 1 and Agent 3 before shipping. A failed retest books a new plan but a repeating result needs a new dated opportunity, not a registry cycle.

## Additional effects in the authored pack

| IDs | Saved behaviour and limits |
| --- | --- |
| schedulePrivateViewing, keepPrototypeSecret | Private booking after a verified pass, or private decision without a booking. Neither supplies evidence of a public demo. |
| scheduleFeedbackSession, requestWrittenNotes, withdrawReview | Requires actual acceptance. Link the reviewer's authorized existing plan or book once. Requests and withdrawals are personal memories. |
| noteTalent, scheduleMeeting, watchContact | Require the exact contact. Copy only the saved talent to notes. A meeting request is a memory pending agreement. Watching is a private receipt. |
| recordStatement, recordPublicity | Normalized public press entry with outlet and public attribution only. The explicit identity on a statement takes precedence. No fame award. Host must provide a verified public identity and outlet. |
| logConversation, proposeOtherTime | Contact memory only. No relationship upgrade, consent or confirmed date. Accepting an invitation requires matching availability, adult records, mutual interest, boundariesClear and no refusal. Supply an agreed ISO date. |
| requestRemoval, watchStory, addDiaryReminder | Private request or watch decision, never automatic removal. A reminder carries remindOn from the authored milestone and survives pruning through that date. |

Watch decisions, removal requests and secrecy are receipt-only until a host consumes them. They do not themselves generate monitoring, suppress an external story or resolve a third party's response. Keep private facts out of provider-visible material. Present the same live slot, reviewer and amount as the choice preview. Agent 4 owns the catalog, notice, diary display and final browser testing.

## Verification from repository root

Run the following with the core files at 528465e. The first command works on the effects branch alone. The last two commands additionally require cards at 2c720ea.

```sh
node --test src/runtime/nativeEvents/choices.test.js
OH_QA_ROBOTICIST=6.5 node --test src/runtime/roboticist65.test.js src/runtime/lifeEvents.test.js src/runtime/unseenEvents.test.js src/runtime/recordChanges.test.js src/Game/AI/scriptedEventResolution.test.js src/Game/AI/scriptedEventBindings.test.js src/Game/AI/advisorRoute.test.js src/runtime/politicsStage1.test.js src/Game/AI/lifeOrderLevers.test.js src/runtime/eventImprovements.test.js src/Game/AI/eventPlaces.test.js src/runtime/skipConsistency.test.js src/Game/GameUI/updates/updateNotices.test.js src/noGradients.test.js src/runtime/i18nCatalog.test.js src/runtime/nativeEvents/engine.test.js src/runtime/nativeEvents/history/uk.test.js src/runtime/nativeEvents/choices.test.js
node src/runtime/nativeEvents/adapters/verify.mjs
node --test src/runtime/nativeEvents/cards.test.js
node src/runtime/nativeEvents/adapters/verify.mjs --cards
```

- 13 effects tests, 188/188 with the 160 plan regressions and 15 core tests. Separately 11/11 card tests. With the unintegrated cards also present the earlier combined run was 196/197. The catalog guard saw the new card strings and a household enum. The enum is fixed here. Agent 4 must include the card strings from Agent 3 and rerun the combined guard.
- Fresh 6.5 start with a chosen name, real start filing, test-only research project and explicit completion/result. Choosing test from the shared fixture took 0 plans to 1 on 16 January. Retry after JSON and normalizeWorldState reload stayed at 1. No result kept the authored cold start waiting. Failure enabled a retest only versus a pass unlocking the audience. Private viewing booked for 19 January. Synthetic chain finished with 3 receipts and £2,940 unchanged. The 30-day no-input window matched 30 daily landings. History recorded the injected vote and July comparison privately, without changing office.
- Separate paid fixture £100 to £20 and one −£80 ledger line. At £79 neither money nor plans changed. A review offer added one memory and no trust. An agreed meeting added one linked plan. Trust rose from 0 to 1 only on completion. Tests also cover a generic world without feature data, cancellation, unavailable contacts, duplicate submissions, stale prices, changed identity, campaign switching and checkpoint rewind.
- Tested 40/40 actual options across 15 authored definitions with injected eligible records, card outcome rendering, reload and duplicate rejection. This tests the effects independently of planner eligibility. Only the first three authored events ran through the planner bridge.
- 366-day synthetic 1,000-definition sample gave 5,366 observations, zero pending cards, 128 retained receipts, 75,336 serialized bytes and zero writes. Acceptance took 53 ms on the last run, excluding planning.
- No model transport, added prompts or token consumption in these helpers. No live calls. JSON reload is not a server persistence test. Agent 4 must still compare serialized mock requests at skip, following skip and Advisor entry points with equivalent domain facts and controls before claiming zero overall token growth.
