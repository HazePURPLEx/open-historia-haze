# Affairs and independent behaviour

Branch `intimacy-affairs`, starting at `567e2d47b618668f9510f946005098fdd6f649bf`. The last gameplay commit is `ac9647ff574f9ef833c0a07531f07da94ddc3da2`. The following documentation and demo commit contains no runtime changes.

## Play it

Use a disposable campaign with known adult ages. In Personal Life, choose an established, undisclosed lover whose other partner is recorded. Under **Invite them to an activity**, enter “Dinner at a public restaurant”, choose a free future afternoon and send. Before the change the restaurant went straight into the planner. Now look for **Meet in private**. Choose **Join in the afternoon** or **Pass**. Joining creates one social plan. Passing leaves standing intact. Try a private room instead, then repeat with the other partner already informed. Use **Busy through** to test a different day. A recorded activity boundary can produce a refusal.

In a one-to-one scene the existing request receives a decision based on the place and current beat. A discreet partner can ask to move and then wait. In private the same confident partner can lead or ask what feels right. A request to stop takes precedence. The existing narrator controls the wording. Integration and Opus own enforcing controls before generation.

For a separate confirmed private evening, use **Confirm this encounter** only for a mutually agreed pending record. Advance a day. Read the private phone thread and the proposal in Personal Life. An existing reply or arrangement can replace this outreach. A close girlfriend with a profile liking “Quiet time together” can also suggest tea at home with no prior scene. A confident profile can suggest an outing. Ignoring a proposal never creates an encounter.

### Offline replay

Run from the repository root after installing the project dependencies.

```sh
node scripts/demo/affairs.mjs
node scripts/demo/affairs.mjs join
node scripts/demo/affairs.mjs pass
```

The first command uses a fixed mock beat, a public preview and a separately confirmed private evening. The preview is discarded, so a request to move never counts as agreement. The two choice runs settle the actual calendar. Joining kept one promise and passing kept zero. Both had zero encounters and no new knowledge.

| Saved fact | Public opening and next choice | Link after confirmation | Morning and later public meeting |
| --- | --- | --- | --- |
| Exclusive, already dating | Lead, check in | New link | Private proposal, ask to move |
| Agreed open | Lead, check in | None | Tea, recall the check-in |
| Secret | Request privacy, wait | Reuse link | Private proposal, ask to move |
| Already knows | Lead, check in | Reuse link | Tea, recall the check-in |
| Separated | Lead, check in | None | Tea, recall the check-in |
| Spouse, terms unknown | Lead, check in | None | Tea, recall the check-in |

The same inputs can legitimately produce the same answer. A person with an exclusive commitment and no established tie to the player can counter a romantic date with friendly company. Marriage by itself establishes no exclusivity. No automatic jealousy or discovery.

## Integration contract

- Import `fixture(terms,knowledge)` from the demo for synthetic worlds. See `src/runtime/relationshipUpdate.test.js` for minimal participant, event, scope, receipts, observer and rename examples.
- In `relationshipDecisions.js`, use `partnerDecision(world, participant, {date,phase,place,turn,desire,acceptedChoice,withdrawn,refused})`. It returns action and reason. Phases include invite, scene, initiative and follow. Use `relationshipContext(world, participant, viewer, {date,group})` for scoped text. Supply stable Circle IDs and current names. Ambiguous names return no private context. Knowledge of an affair never grants access to messages.
- Current agreements come from explicit clauses in Circle partner text, lover partner role, spouse or girlfriend notes and Circle relationship fields. Examples include “Kim Hart, exclusive”, “Kim Hart, open marriage, private only” and “Kim Hart, separated”. Conflicting terms stay unknown. Free prose is deliberately limited. Old household links are name based. Preserve the campaign identity map across renames and reject recycled IDs before invoking a transaction. A reused ID with identical name and birth facts cannot be distinguished here.
- The existing `herSide` reads world.scene. In `sceneVariables` pass the actual scene argument too, especially on regeneration where the stored scene includes a discarded beat. Supply the drive projection, accepted choice and stop flags. Check other shared prompt sections for leakage in groups. Never treat a cue as consent.
- Integration should call `relationshipUpdate(world,event,scope)` inside the accepted close transaction. Pass campaignId, playerId, date, sceneId, turnId and prior receipts in scope. The encounter event includes campaignId, sourceId, date, sceneId, turnId, participant, participantCount of one, kind encounter and true accepted, completed and mutual flags. Reject stale callbacks before calling. Persist returned world and receipts together with the encounter and undo snapshot. No inference from recap text. The existing manual confirmation path already links a pending one-person night. Automatic accepted close requires the shared transaction and a confirmed personal encounter for next-day settlement.
- For skip decisions pass verified facts and receipts to `fileAffairSkipLines`. Pause and end require the decision maker. Resume and restart also require mutual agreement. A witness needs witnessed evidence, disclosure needs confirmation. Both require an evidence ID and the exact linked viewer. Knowledge stays on the existing partner field. Additional viewer knowledge and player-side disclosures need Integration's per-viewer store. Ordinary text can update family standing only. Preserve receipt history across reload and roll it back with the turn.
- Settle the planner before Personal Life via the existing Mirror path. Keep phone messages in whole-turn undo. The local record undo test covers household restoration, while shared Changes currently snapshots only part of phone state. Check skipped pending messages and completed plans at combined settlement. Do not run a second follow-up loop.
- [Optional Advisor patch](affairs-advisor.patch) applies to the original commitments module. It was checked with git apply and tested in a temporary module for a private suggestion, a busy reschedule and an informed partner accepting. Integration owns applying it and checking delegated acceptance. The live Advisor invitation path on this branch still uses its original answer logic.
- Combine [notice lines](affairs-notice.md) and catalogue entries with the shared release. No shared schema, scene close, controls, save normalizer, catalogue, ZIP or shared branch was changed.

## Verification

178 tests passed serially, including the three branch Roboticist integration tests loading the 5.4.1 ZIP. The first parallel run hit an unrelated two-second household timing assertion and a stale local theme index. Refreshing the branch index and running serially resolved both without changing either test. The suite used a targeted source checkout. No full Vite build, browser playthrough, live model calls or shared-branch merge. Integration still needs desktop and phone captures, full build, long campaign timings and combined rollback.

Bash reproduction for the tested subset follows.

```bash
node --test --test-concurrency=1 src/runtime/{homeLife,personalLife,privateContinuity,mirrors,household,schedule,affairs,sceneHer,sceneLedger,sceneEase,scene,relationshipDecisions,relationshipUpdate,relationshipFollowUp,commitments,roboticistIntegration}.test.js src/Game/GameUI/updates/updateNotices.test.js src/noGradients.test.js src/runtime/i18nCatalog.test.js
```

The focused tests include both directions of breach, same-name rejection, a rename, paused and resumed decisions, witness versus disclosure, failed recap, replay and household undo. A single 30-day advance matched daily steps, reload after day three and replay. A quiet year left one confirmed encounter, no pregnancy and no additional knowledge.

Local comparison with the unchanged baseline modules from 8d22ad4 used the demo's secret fixture, five warmups and 31 samples. Median herSide time was 1.061 ms before and 1.754 ms after. The opening was 658 and 734 characters respectively. The new cue is capped at 210 characters. Median 30-day Personal Life settlement was 0.041 ms before and 2.349 ms after, including new independent outreach. These are small-fixture measurements on a variable-load host. No extra provider requests.

## Checkpoints

| Commit | Working change |
| --- | --- |
| 2de1be06fef8c35082e708e768a87f87dd60b0c9 | Agreement recognition and private counteroffers |
| a01d7893f79d784f859045ef92ec1457f9a513c4 | Live partner decisions and group privacy |
| 7521360e5ce3a76a700a32b0d555f47598c5fa35 | Confirmed links, lifecycle, evidence and recap recovery |
| a707a20cdefe8f13a9935b9c6b08a7b34443aa97 | Next-day messages and proposals |
| 3c4782183fe530507027996630ef4cf09030c936 | Initiative without a prior scene |
| a6afce96c8583080ad5f56fba29f7cdbf3f8769c | Ambiguous commitments, refusal and venue checks |
| ac9647ff574f9ef833c0a07531f07da94ddc3da2 | Duplicate suppression across invitations, plans and replies |
