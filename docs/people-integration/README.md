# People checkpoint for integration

Use the commits on astra-relationships. The branch started this pass at 7e93c58ce03b8ff2fe37d5f55a3c17bbd632b731. It already contained Mirror savings, texts, recommendations and affairs. Keep those alongside the new records. No shared branch was merged.

## Try it on a disposable save

1. In Household → Personal life select an active Circle contact. Record an established ambition, an interest they know about, an activity they decline and any busy dates. Send an invitation. A counteroffer still needs your answer. A direct acceptance creates a Week Planner entry. Keep two meetings with a neutral acquaintance and check standing and memories. No penalty follows passing.
2. Recruit the Paragon through the existing story. She must be back and know the player. Advance a day or two to see the open day proposal. Attend, pass or leave her to host. While it is pending you may sponsor workshop places. These cost 25 units each from personal Fortune, a simulation assumption. The charge happens on purchase. A single private record tracks the places delivered. There is no spontaneous transfer from the hidden account.
3. In Personal life add a visible mark and a private meaning. Meet one contact, cover the mark, then meet another. Only the first saw it. Explain the meaning separately. A plan with a different saved outfit requires manual observation. The private history section appears for known adults. Use the existing scene screen, then confirm mutual consent for a specific completed scene or record a refusal. Check another participant's separate record. Unknown ages, refusal and recorded limits must never grant new rapport.
4. In Household → Home reserve family evenings, a hobby or mornings off. Select available equipment. Include agreed care for an existing pregnancy in family evenings. Compare a continuous skip and a split skip across the due date. The public caregiver and private affair link survive the birth. Only record a disclosure for someone who actually learned it.
5. Reopen the save. Check Changes and undo the latest manual action. In the integration build also undo the whole turn, then replay through the same stopping date.

## Contracts

- Household writes go through mutateWorldState and withRecordChange. The optional household.personal, appearance and routines collections and care fields on pregnancy and child records are normalised in household.js. No external cache is required. Personal history follows the Circle ID, with the recorded name used to reject a recycled ID. Preserve the existing rename path.
- Existing person-mode settlement runs settleSchedule, then settleMirrors, then birthsDue. The second already calls settleHome and settlePersonalLife. Keep that order at the actual stop. Avoid calling the same domain twice. Planner appointments use the playable landing day convention. Recurring routines use the schedule's day-after-start through landing-day convention.
- For an explicit Advisor instruction use homeAction(world, {type:"routine",kind:"family",every:"daily"}, date) from src/runtime/homeLife.js. Use protectedPart(world,date,part) before placing a conflicting commitment. It already guards Personal life invitations. The external Advisor, work and scheduling writers need to honour it too. Preserve explicit player overrides. The Week Planner owns accepted dates. The personal project holds a plan ID and a copy of the last known date for recall.
- personalAction(world,id,action,date,player) takes a Circle ID. An invite uses type invite, title and due. For join or pass supply key from the proposal. Sponsor uses type sponsor, key and places and requires explicit payment authority. Check campaign, turn and actor before applying. Wrap the whole mutation and its receipt in the shared transaction. Do not infer intent from conversation.
- Paths can read mirrorDecisions(world) from src/runtime/personalLife.js. Use the id as the receipt key. An architect decision is a private shortlist and a warlord decision is a proposed rota. Network access, personnel and deterrence remain with Paths. Never put these private decisions into a public recap. The Paragon outcome includes delivered workshop capacity.
- Private scene history uses the existing withSceneLeft write, keyed by scene ID per participant. The existing scene filing still owns the log, recap, traits and pregnancy report. Explicit retrospective confirmation controls new rapport. It does not replace beat-level AI interpretation or provide consent for any later scene. The scene gate honours a recorded pause. The shared completion path must retain its snapshot check and durable outbox.
- Integrate the notice 2026-12-personal-life and union the English catalogue with other workers' strings. Avoid replacing shared files wholesale. The extra tabs are single-player only.

## Verification and open work

Set OH_TEST_SCENARIO_JSON to the absolute path of scenario.json extracted from the 5.4.1 ZIP for the scene suite. The default fixture path is preserved for existing CI. Run Node tests for personalLife, privateContinuity, homeLife, mirrors, household, schedule, affairs, sceneHer, sceneLedger, sceneEase and scene, plus the update notice, catalogue and no-gradient checks.

The development workspace contained a GitHub file snapshot with the required dependency graph. The complete application build, old-save browser run, real cross-branch Advisor and research month and full turn reversal still require integration. Local React and browser checks mounted the new components separately. No provider requests are needed.

The 56-day planner history cutoff can discard attendance before late settlement in a long skip. The accompanying proposed patch and fixture target that shared dependency. Without the patch use shorter windows for that regression check. The domain never fabricates attendance where a receipt is missing. The scenario author or player must still establish interests, boundaries, visible marks and disclosures. Funding models capacity, not a full volunteer roster. A project is initiated once per ambition. The shared scheduler should supply canonical operation IDs and durable per-occurrence outcomes for other writers.

## Checkpoint evidence

The last gameplay commit for this pass is 649bed022cb28f5239071c2eaccbf5bb691835bc. The first working checkpoints were 7a4ed3d (initiative), b44b170 (private history), be7c8b9 (home) and fabe163 (funding). The final documentation commit carries the proposed scheduler change separately.

The 149 selected tests passed using the extracted scenario, including 26 scene tests. The scene wiring assertions now check prepareHouseholdFiling in gameplay.js, the scene journal entry and pending completion delivery in advisor.jsx. The installed application shell was not exercised. In a React harness with the scenario's Paragon marked recruited, selecting family evenings and joining her open day delivered 31 reserved evenings and one attended event. An isolated Chromium run mounted the notice and both panels with the app shell dependencies mocked, using widths 375 and 1100. No paid AI calls were made.

### Candidate-only calendar check

The 90-day fixture reproduced zero meetings instead of one on the unpatched scheduler. In a disposable candidate copy the patch kept newly completed plan evidence for one settlement pass. Its 129 runtime checks passed, including the new fixture. The following commands are for the integration owner on a candidate branch.

```powershell
git apply --check docs/people-integration/keep-plans.patch
git apply docs/people-integration/keep-plans.patch
node --test docs/people-integration/longSkip.fixture.mjs src/runtime/schedule.test.js src/runtime/homeLife.test.js src/runtime/personalLife.test.js
```

When the scheduler has durable per-operation receipts, prefer those over retaining completed plans for another pass. Recheck the order of routines and birth processing and prove the identical stop date is used for research. Reconcile the shared writers before promoting. Roll back by reverting the People commits in reverse order on a disposable branch first. Older versions drop unrecognised optional records on save, so retain the pre-upgrade save for rollback.
