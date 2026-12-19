# Agent B · Advisor filing

Branch fix-advisor-filing from 50ba725f712ba587d9836ed4698e78d87cc747ab. The first checkpoint publishes the interface for coordination. Agent A owns routing, High owns shared UI and notices. No shared edits required by B.

Use the named export `fileAdvisorTurn(turn)` from src/Game/AI/householdFiling.js. Matches Agent A's contract at 656b5d7. Supply turnId (stable recordChangeId), campaign (active game ID), player, date, round, threadId and speaker (both chief), asked, guard(world), steps. Guard must check the request, actor, cancellation, campaign epoch including A to B to A, thread and undo against the original send. Optional signal and messageId. Never use a provider-controlled object as the turn.

Each step has id, text (the original actionable clause) and lines (array of untrusted single-line candidates from the complete reply). Submit independent goals as separate steps, dependent lines together. Exclude native work and pass completedStepIds for steps already settled. Only pass actionable steps. For specialist or reviewed records supply a trusted synchronous turn.authorize(step,line,world) returning true only for an exact independently approved effect. Never accept an approval flag from model output. Trusted startup is owned by the setup writer, never inferred from chat. Do not send group or NPC financial instructions through the chief path.

Use results [{id,status,text}] with saved, blocked, pending or failed. Only saved means committed. Keep turnId and step IDs stable for transport retries. Show blocked reasons, retry a failed transport with the same turn, and never invoke a second automatic checker for a handled turn.

Baseline proof on the real 6.0 schema. The archive requests no-price Wardrobe, Gear and Documents in section 2.6. The 7e93c58 main.jsx path replaced fileHouseholdReply with discussionReply. Feeding an unguarded £500 suit line directly to the old prepareHouseholdFiling twice at £300 produced −£200 then −£700 and quantity two. The new entry must protect against both overdraw and replay.

Checkpoint 2 implements fileAdvisorTurn, a disposable store test adapter, journal receipts and the purchase, equip and carry path. Test via node --test src/Game/AI/{advisorFiling,householdFilingProposals}.test.js src/runtime/{advisorExecution,recordChanges,character}.test.js. 91 passed. Tests use disk-backed JSON, serialized mutation, injected read failures and actual domain writers. The live UI hook still belongs to A and High. Retry lost acknowledgements with the same turnId. An undone entry is never re-applied. The history window is 200 entries, with 12 recent snapshots.

## Integration handover

The branch starts at 50ba725f712ba587d9836ed4698e78d87cc747ab. Production filing code is at 10b40dd7cabae20fe4a62701f95d10908a1a0e37. Take the full branch tip for the deal regression test and this handover as well. No shared branch was modified. Tested in a disposable source overlay with Agent A at 3580cb17a32443891e7f35cf3acbe1f82cadc8fb. The overlay is not a release candidate.

### Files and ownership

- src/Game/AI/householdFiling.js exports fileAdvisorTurn and the injectable createAdvisorFiler test factory. Both use the existing prepared writers. A legacy checker sees a handled message and skips it.
- src/runtime/advisorFiling.js binds the effects to scoped steps, validates and verifies payments, stages dependent writes, rejects stale or duplicate work, and reports the outcome.
- src/runtime/recordChanges.js keeps optional, bounded per-step receipts on the existing journal entry. Older saves need no migration.
- src/Game/AI/advisorFiling.test.js exercises actual writers against disk-backed world JSON. src/Game/AI/advisorFilingQueue.test.js exercises both scenario archives with the real world queue and mocked HTTP storage. src/runtime/deals.test.js replaces the requirement that every answer go down the discussion path with checks on saved deal terms and status.

### Wiring and limits

1. Use Agent A's sendMessage direct chief route. Pass the stable recordChangeId and messageId, plus cancellation checks. Keep the request guard tied to the original conversation, actor revision, campaign epoch and undo state. It runs inside the queue twice. A standalone checkout of this worker branch still has the emergency base's discussion-only route.
2. The router can pass an independently approved exact effect through authorizeAdvisorEffect. In A's adapter this becomes turn.authorize, a synchronous positive grant. Do not set a blanket approval or pass any provider-supplied callback. The filing layer also independently validates ordinary item actions and explicit payments. Remove forbidden steps altogether. Keep setup, other speakers and group messages out of this interface.
3. Step IDs must be unique and derived from the stable request ID. Optional dependsOn lists prior successful filing steps. Treat independent goals as separate steps. The existing native executor owns business orders, invitations, payroll and time advancement. Pass completedStepIds for native work. Never use an AI replay to settle a period. The native executor and the filing batch use separate writes. They do not form a global transaction.
4. The writer checks actual changes before accepting each step. A failed dependent line discards the whole step. Independent successes share one journal entry and one world mutation. A partial receipt is final for that request. Use a new instruction for a corrected or newly funded step. On a lost acknowledgement retry the same ID. Check Changes after any ambiguous or stale reply. Do not recheck narration or mint a fresh charge ID.
5. Recent receipts replay from Changes. A processed ID marker covers the same date and round after history rotates. Old requests also fail the campaign clock check. Undo uses existing section dependencies and the 12-snapshot window. There is no new save file or migration.
6. The family readers remain available for approved changes. Support for a writer does not imply permission to infer every possible field from chat. In particular, purchase validation requires a matching item name and one explicit sterling price. Specialist records need either a router rule or independent approval. The engine chooses the active identity, cash/card split or reviewed company account. No invented prices, free grants or model-controlled appraisals.
7. Agent C's initial inventory and recovery remain separate. High owns the actual panel, release notice, translation files and final browser verification. No live model, full browser session, real server interruption or shared multiplayer writes were tested.

### Playable checks after wiring

Use disposable London starts. A mocked provider can end its response with [RECORDS], then [STEP 1] on a separate line, then the proposed record.

- Ask “What would an £80 navy winter coat cost me?” and return the coat line below. Expect zero writes.
- Say “I buy a navy winter coat for £80 and put it on.” Return `[CHARACTER] item add | name: Navy winter coat | category: Wardrobe | slot: coat | price: 80 | wearing: yes`. The bank goes from £2,940 to £2,860 and cash stays £60. Reopen, retry and check for one worn coat. Undo restores the prior outfit and £3,000 total.
- With an existing passport, say “I pick up my passport and put it in my bag.” Return `[CHARACTER] item carry | name: Passport`. One document is now carried. In the combined mock test the passport is explicitly seeded, so this does not certify startup.
- Say “I buy a navy suit for £500 and put it on.” Return `[CHARACTER] item add | name: Navy suit | category: Wardrobe | slot: suit | price: 500 | wearing: yes`. A £3,000 bank fixture shows £2,500, one debit and one worn suit. At £300 the purchase fails and a separate valid passport pickup still succeeds.
- Register a robotics company and ask for a factory cost estimate in the same message. Check that the registration executes once and no factory is purchased. The funded-company regression fixture starts with £2,000, funds £1,000 once and pays £700 over a week. Its books contain exactly two entries. A separate six-month CEO test checks for duplicate payroll.

### Proposed notice for High

- Buy something through your Advisor and see the purchase in your belongings and account history.
- Put on your new coat or take your existing passport with you in the same conversation.
- See which requests went through. Retrying the same reply will not charge you twice.

### Verification and rollback

Run from the repository root in Bash with installed dependencies. For the combined tests also append src/Game/AI/advisorRoute.test.js to the test command.

```bash
node --test --test-concurrency=3 src/Game/AI/{advisorFiling*,householdFilingProposals}.test.js src/runtime/{advisor*,household,recordChanges,ruleSections,roboticistIntegration,livingWorldIntegration,commitments,character,schedule,enterprise,companyDesk,science,gameState.turnCommitSwitch,turnCommit,mirrors,person,government,ais,ventures,deals}.test.js src/Game/GameUI/updates/updateNotices.test.js src/noGradients.test.js src/runtime/i18nCatalog.test.js
NODE_OPTIONS=--max-old-space-size=8192 npm run build
```

- Worker suite passed 451/451, including 18 filing and queue tests. The integration route and action suites passed 18/18 without paid calls.
- Combined extended run passed 468/469 with the base catalogue. Missing strings from Agent A are `No changes made.` in main.jsx and `Starting possessions from the submitted form` in advisorActions.js. High should include both in public/lang/catalog-en.json with the notice strings and follow AGENTS.md for language packs.
- To roll back, first disconnect automatic filing in the chief route, retain the discussion path and keep the record normalizer while any new receipts are required. Do not restore the unrestricted legacy checker. Back up saves before reverting. Rolling back code does not reverse existing purchases. Use Changes for recent eligible transactions.
- Adding just those two entries to the disposable combined catalogue produced 469/469 passing, zero skipped. No shared catalogue changes are included here. Production builds passed on the worker checkpoint and final combined source overlay (3m 14s for the latter). Vite reported large bundles.

## Second pass · transaction integrity

Base e93e3a23283c66ddde2b6d43ef4d25ffb195dd49. The unmodified 6.0 London form reproduced an £80 debit with no coat, rejections for pay and hand over with a full item line, and one purchase for two distinct clauses. The original 18 filing tests all passed.

The existing fileAdvisorTurn interface stays compatible. Send one step per authorised clause, in original order. Attach all dependent effects of one acquisition to that step. Separate purchases need distinct step IDs and distinct source occurrences. Do not combine a native settlement and its narration. Supply a stable turnId, including retries. The integration agent owns persistence of that ID in chat.

The second pass adds outcome to the receipt and each result, keeping the existing status field for Agent A. Values are completed, partially_completed, already_processed, pending, blocked, failed and rolled_back. Results keep the original step ID. A recovered receipt describes the original outcome and never means a second debit. Optional synchronous turn.resolveTransaction(step, world) is a trusted application hook for already validated terms such as kind, name, quantity, totalMinor and recipient. Never pass provider output as this hook. Missing prices, ambiguous quantities or unverified recipients must keep the money untouched. Native hiring, payroll, transfers, deposits with obligations, investment and funding stay with their respective domain executors.

### Second pass handover for integration

Reviewed the ten commits after e93e3a2 through 7a128e120c47828bc9410530cffa7fae804c39af. Additional fixes at 0f13dad2c4cef423576972acc2003628e3069920 cover service words embedded in product names, incomplete product matches, counts separated from names by modifiers, and contradictory quote quantities. Reproduced three failing tests before the patch. The updated tests exercise the real 6.0 form and serialised world, including replay and undo.

For the combined check I overlaid Agent A's routing and runtime changes through 5b65d160d766915354f532812f10667f29595928 in a disposable workspace. No AI provider or shared branch was used. The focused suite passed 184/184 and the additional regression suite passed 99/99. The latter required restoring the repository's missing bundled test fixture in the partial checkout. Run with Node 24 from the repository root in Bash.

```bash
node --test --test-concurrency=2 src/Game/AI/{advisorFiling,advisorFilingQueue,advisorTransactions,advisorRoute}.test.js src/runtime/{advisorActions,advisorCommands,advisorExecution,deals,household,recordChanges,commitments,roboticistIntegration}.test.js
node --test --test-concurrency=2 src/runtime/{enterprise,personalLife,privateContinuity,scene,sceneLedger,relationshipDecisions,mirrorInitiative,eventIntelligence,autonomousLife,delegateInitiative,expansionTeam,continuityLive}.test.js
```

Try “I hand over £80 for a winter coat and put it on.” Expect £2,920 total from a fresh London start, one worn coat and one reversible purchase. An expense-only answer for a coffee machine must leave the money untouched. For “Buy two navy suits at £500 each” a provider line for Suit must deliver two and leave £2,000. Quote-based multi-owner tests supply trusted terms. The live application still needs to provide any missing terms and must ask when ambiguous.

Keep the filing branch and Agent A's route together. The integration owner still needs stable retry IDs on the outgoing UI message, first-turn setup, save recovery, the combined notice and translations, a production build and actual browser save/reopen verification. No new shared UI strings were added in this follow-up. Suggested notice line for the combined release is “The Advisor checks quantities and delivery before taking payment, even when you buy several identical items.”
