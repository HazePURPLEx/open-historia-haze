# Open Historia Haze — feature and integration audit

**Status: INITIAL AUDIT COMPLETE — implementation and live-play verification pending**  
**Branch:** `space-layer` · **Source snapshot:** `a84f133540631259e45ee9b37191ee3d8a638e09` (18 December 2026)  
**Purpose:** Verify that the scenario-driven life simulator's features actually work, especially through the in-game Advisor and AI time skips. Recommend targeted improvements before making gameplay code changes. Historical realism is not a priority.

## Resume instructions

Read this file first. Inspect the pinned source snapshot before checking any findings. If work stops because of a usage limit, resume at the first incomplete stage; carry forward the recorded evidence, not just the recommendations. Check current branch head before assuming anything is still true. Use an independent review to challenge the findings, especially hypotheses marked unverified. Keep any follow-up fixes separate and obtain the owner's approval before changing gameplay code. Update this document after each completed stage; do not mark a stage complete without evidence.

This is a static source and integration audit, not a full end-to-end playtest. It focuses on the general strategy and life-simulation systems, not individual private scenarios or saves. No gameplay changes, release promotion or provider calls are authorized. Tests and documents can support conclusions; distinguish actual observed behavior from inferred risks and design proposals.

## Owner's clarified goals — 18 December 2026

- This is a custom-scenario alternate-reality life simulator. Concentrate simulation on the country the player is playing; other countries should only receive attention when relevant to that scenario or player.
- First priority: the Advisor must be able to read the real game state, understand available actions, make appropriate updates through the intended action interfaces, report what actually succeeded, and remain aware of changes to related systems.
- Equally important: reliable manual and automatic AI time skips. Inspect the full path from scenario/game configuration, prompt and provider response to validated state application, persistence, and next-turn/Advisor context. Avoid duplicate effects, lost records, false success, and unnecessary retries.
- Models of interest: DeepSeek Flash (especially Advisor behavior) and GLM 5.4 (the owner's current low-cost model through Command Code). Review provider compatibility, concise structured outputs, error handling, latency and request cost. Do not make live paid requests without separate authorization or claim real-model testing from mocks.
- Not everything belongs in a time skip: immediate valid actions can be performed through direct feature controls or the Advisor; time-dependent progress and due outcomes should occur as time advances; background requests should have a clear trigger and must not duplicate state changes. Prefer deterministic state updates where the outcome is known and AI proposals where interpretation is needed.
- Some features feel bland. Assess useful feedback, meaningful choices and how systems support each other, not additional realism, arbitrary complexity or unrequested rules.
- The owner attached a scenario ZIP (Fate London Roboticist 5.3) as context; its contents have not been audited. Do not commit private scenario content or saves. If used later, inspect only relevant general feature/configuration details and distinguish scenario-specific observations from engine findings.

## Stage tracker

| Stage | Scope | Status |
|---|---|---|
| 1 | Inventory: scenario configuration, feature gates, state owners and entry points | COMPLETE |
| 2 | Advisor: read/write paths, action routing, feedback, DeepSeek Flash compatibility and context | COMPLETE |
| 3 | Time skips: GLM/DeepSeek prompt and parse path, validation, state application, scope, latency and retry behavior | COMPLETE |
| 4 | Integration audit: general economy, ventures, government, laws, science, scheduling, records and social systems; immediate vs timed actions | COMPLETE |
| 5 | Cross-system continuity, feedback, save/reload, performance, and targeted mock/test coverage | COMPLETE (targeted tests; live play open) |
| 6 | Consolidated findings, prioritized roadmap and independent-review checklist | COMPLETE |

## Evidence standard

- **Confirmed:** directly demonstrated by inspected code, data, test or documentation (include paths and line references).
- **Risk:** plausible integration or design issue supported by evidence, but not yet reproduced in play.
- **Proposal:** optional design improvement; not a reported defect.
- **Open:** requires a scenario, live provider, visual run or independent verification.

## Checkpoint log

- Audit opened at the source commit above. Stage 1 next. No gameplay modifications.

- Owner paused the audit and clarified priorities. Scope and stage order revised above. Await explicit resume; no gameplay code or private scenario contents changed.

- Resumed with owner approval. Stage 1 completed against the pinned source; Stage 2 next.

## Stage 1 — Inventory and scope (COMPLETE)

**Confirmed: the game already has the foundation of a scenario-driven engine.** Scenario defaults are normalized and overridden per save (`server/gameFeatures.js:580-638`); `src/runtime/library.js:77-87` installs the effective settings before the newly active save renders. `src/runtime/gameFeatures.js:44-90` supplies the same active settings to the UI and simulation; there are ten feature definitions, plus many systems with their own world-state membership checks. Preserve that design. A feature being visible, enabled or present is not proof that the Advisor can update it or that it advances over time.

**State and feature map (general gameplay scope).** These are targets of the next stages, not yet certification of all behavior:

| System | Canonical data / logic | Main entry points to trace |
|---|---|---|
| Time, actions, events | `gameState.js`, game/events/actions, `gameplay.js` | `time.jsx`, manual/automatic jump |
| Advisor | advisor document, world state, `gameplay.js` | `advisor.jsx`, structured action and record routes |
| Character/general personal records | world.character, `runtime/character.js` | character screens, Advisor, record lines |
| Projects/ventures/deals | world projects, ventures, deals | project/venture panels, `runtime/ventures.js`, `runtime/deals.js`, Advisor and settlement |
| Government/laws/institutions | world government, laws and institution/political records | government/laws/institution screens, native operation handlers |
| Science/research | world.science, `runtime/science.js` | research screen and time-based progress |
| Schedule/routines | world.schedule, `runtime/schedule.js` | Week Planner, direct changes, due plans and settlement |
| Social feed | world social posts, `runtime/socialFeed.js` | Rostra and post-skip follow-up |
| Locations/selected region | world map and place indices | `lifeFocus.js`, `lifeOnMap.js`, map/editor context |

**Confirmed: life-sim scope exists already.** `src/Game/AI/lifeFocus.js:19-44` gates life focus to a one-person game and derives relevant countries from known places. `gameplay.js:20140-20148,20460-20476` selects life-simulation prompt behavior instead of the ordinary national focus directive. The supplied ZIP was checked only for the general feature configuration: it is a person-only scenario with life-focus configured; no narrative or personal records were copied here. The actual active save may override the settings, and the uploaded version is not assumed to be the currently played version.

**Risk SCOPE-1:** Life focus can fall back to the broader world when map place indices are not ready or no places resolve (`lifeFocus.js:24-44`). Ordinary player/world share is not an exact substitute for the desired country-only focus. Stage 3 should check cold load/unresolved location behavior, and whether a cheap focused fallback can be used without inventing locations. Do not simply change the world-share slider without checking life-mode behavior.

**Confirmed: state writes have a native seam.** `src/runtime/gameState.js:5355-5415` serializes canonical turn writes and guards the active campaign; `5532-5562` serializes individual runtime-document mutations under the same queue. Audit whether the Advisor and feature screens use this seam or publish an old snapshot after model calls.

**Boundaries:** this is source/configuration evidence, not a playtest; no private scenario data or save contents were committed. Review the general simulation features only. No gameplay changed.


## Stage 2 — Advisor (COMPLETE: static trace; live provider check open)

**Confirmed:** There are distinct execution contracts, not one universal chat command. `src/Game/AI/main.jsx:4888-5014` loads current history, builds the prompt and calls the configured provider; typed modes have actor/campaign checks and a bounded format correction. `advisorRequestModes.js:17-31` provides Chat, Action, Project, Public statement and Diplomatic draft modes, with recipient/session permissions. `src/Game/GameUI/advisor.jsx:1862-1940` parses replies once for visible text and persisted proposals, and does not enqueue proposed Actions until player approval. Normal chat may also file native record updates. `advisorProjectRouting.js` applies eligible project operations inside the canonical world mutation, not an earlier world snapshot; the host controls writes in shared sessions. These distinctions should be maintained.

**Confirmed:** `advisorReply.js:81-110` handles multiple fenced blocks and refuses incomplete final Action fences instead of applying broken JSON. The compatible provider adapter separates reasoning from answer text (`main.jsx:501-505,1018-1034`) and logs reported finish reason. Command Code is an OpenAI-compatible connection (`providerConfig.js:370-380`); model selection is configurable, not a guarantee about GLM 5.4 or DeepSeek Flash service behavior.

**ADV-1 (confirmed design gap, high priority):** life-mode chat intentionally skips the general Action completeness follow-up (`advisor.jsx:1874-1890`) because it was expensive and created unsolicited cards. If the player explicitly asks for an Action but the model omits its fence in life chat, there is no automatic format-check repair through this path. Do NOT restore the expensive follow-up to every message. Preserve chat; improve explicit Action-mode discoverability and honest failure/repair feedback, and test omitted/malformed fences with a compact simulated Flash reply.

**ADV-2 (confirmed behavior, risk of stale/missing changes):** `main.jsx:4324-4335,4989-4996` waits at most 45s before filing normal record lines. If a turn remains busy, lines stay in the reply and the refusal is logged; the model's prose is not proof they entered the record. Same-campaign identity is checked, but that check alone does not establish that pre-skip assumptions are still valid after a turn. Verify user-visible pending/refused receipts and revalidation against the current date/state before suggesting or implementing retries. Do not silently replay all lines.

**ADV-3 (risk):** model compatibility is partly handled in the transport but not demonstrated at the gameplay boundary. Structured fences, native record lines and typed request contracts are separate; a model can produce readable advice while missing the expected operation. Validate actual persisted effects, rejected operations, and the response displayed to the player independently. A compact mocked provider matrix should cover empty text/reasoning-only, malformed/truncated structured output, normal reply with no requested mutation, and valid explicit action. Live DeepSeek Flash/GLM output, latency and service capability remain unverified.

**Design proposal:** each general feature should expose a short context/operation/validation/result contract; reply status should clearly distinguish advice, awaiting approval, applied, scheduled for a skip, and refused. Use native features where deterministic, ask the model once only where interpretation is required. Do not force general chatting to be structured or rewrite the Advisor wholesale.

Checkpoint: Stage 2 source trace complete; Stage 3 next. No gameplay changes or provider calls.


## Stage 3 — Time skips (COMPLETE: static trace; live provider check open)

**Confirmed:** manual and automatic jumps enter `simulateTimelineJump` (`gameplay.js:22141+`), reading a fresh game bundle, validating positive duration and target date, and calculating the segment plan. The structured task runner (`4519+`) uses a budget before every attempt, permits at most two output attempts (`4746-4798`), scores candidate responses using the same prepared schema as the accepted answer (`4967,5082`), and salvages known invalid portions rather than unnecessarily discarding valid work (`5344+`). `jumpAnswerPipeline.js:12-53` normalizes provider representation, rehomes fields, completes fixed metadata, and creates an explicit hold error on irreconcilable canonical answers. The recent parser fix at the pinned source is part of this pipeline.

**Confirmed:** staged results are merged before `applySimulationResult`; `gameplay.js:22030-22135` passes the canonical base documents and current campaign, cancels before applying, retains replay context, and can park a finished turn after switching campaigns. `11855+` publishes six canonical domains in one generation under expected campaign and actor guards, then performs secondary presentation/notification work. Do not replace this with direct independent writes. Previous mock checks established parser and manual/auto flow, not live provider reliability.

**SKIP-1 (confirmed scope mismatch):** `lifeFocus.js:24-44` returns an empty country list if the map index is not ready, owner lookup fails or no places resolve; this explicitly falls back to broader world simulation. Even the remembered home only leads if a place was found. Also, life focus currently includes multiple countries touched by the player rather than exactly one. This may be appropriate for relevant travel and holdings, but the owner's default is country-focused. Define an explicit primary-country fallback and retain limited outside context; test cold load, unknown location, move, custom maps and non-person scenarios. No assumptions about historical geography.

**SKIP-2 (risk / performance):** requests have budgets and retry caps, not necessarily a hard wall-clock deadline. `gameplay.js:4684,4796,20627` reports optional idle timeout and restarts the wait each attempt. Even two attempts can take considerable time with a slow model and large reply. Measure time to first token, generation length, number of requests, validation/retry reasons and commit/secondary phases separately; use the existing progress UI and budget, not extra model requests. No provider timing claims until a real run.

**SKIP-3 (risk):** separate valid-answer salvage, held transaction, and explicit canned/fallback result. Confirm exactly which fields were dropped, whether date advances, and whether planned actions remain pending after rejected/partial answers. In particular, do not call a fallback outcome successful AI simulation. Tests should assert the six-domain snapshot is unchanged on an integrity hold/cancel and that retry commits exactly once.

Checkpoint: Stage 3 source trace complete. Stage 4 next. No gameplay edits/provider calls.


## Stage 4 — General feature integration (COMPLETE: path inventory, not an end-to-end playtest)

The general systems already have a useful architecture: the Advisor's prompt includes current summaries and native operation grammar (`main.jsx:4267-4284`), the native record dispatcher threads updated world state through successive operations (`Game/AI/householdFiling.js:89-102`), and the time-skip engine has feature-specific prompt blocks and settlement functions. Preserve these separations.

| System | Immediate / Advisor | Time-dependent behavior | Evidence |
|---|---|---|---|
| Business | Native venture operations / records | Schedule and routines feed venture settlement; proceeds and running costs enter accounts; shortfalls may become owed costs | `ventures.js:781,1090,1432,1489`; `gameplay.js:11183-11224` |
| Contracts / decisions | Deal operations, decisions and approval/signing rules | Due contract settlement / payment, dependent on venture launch | `deals.js:175,227,340,421,460,485`; `gameplay.js:11226` |
| Schedule / routines | Set a plan / schedule through native operations | Settle elapsed period and apply routine gains, not advance the date upon creating the plan | `schedule.js:492,573,630,696,817,912`; `gameplay.js:11167-11171` |
| Research | Native research operations; current context | Settle research by elapsed time, then file eligible public updates | `science.js:578,743,977,1004`; `gameplay.js:11268-11273` |
| Government and laws | Native government operations and validated law drafting | File eligible period outcomes/laws | `government.js:192,344,407,439`; `gameplay.js:11003,11126` |
| Social feed | Native posting and poll controls | Canonical period posts/poll outcomes; optional background wave after commit | `gameplay.js:10993,5845,14496-14598` |

**INT-1 (integration test gap):** availability and activity are different gates. `keepsVentures` requires a nonempty board (`ventures.js:477`), and `keepsGovernment` requires institutions (`government.js:81`); the Advisor can provide initial grammar when the feature is enabled even if the board is empty. Existing skip prompt blocks often check membership (`gameplay.js:3471-3556`). Verify the first native creation is visible on the next Advisor reply and next skip, and that disabled features stay unavailable. Do not interpret an empty board as proof of a broken feature.

**INT-2 (confirmed coupling; impact needs test):** the background social-feed wave requires at least one valid new public post both in the candidate validator and the latest-world mutation (`gameplay.js:14558-14587`). If all posts are filtered out, any otherwise valid poll results or manager posts in the same wave are not applied. This may be intentional but can make independent timed outcomes look inert. Test with a valid result/no admissible public posts, and separate independent outcome validation if the design calls for those outcomes to persist. This is cosmetic/background priority, not a blocker for canonical turn writes.

**INT-3 (proposal):** meaningful system feedback should come from actual result data rather than additional narration. Example: set research or a business task now; on the next skip show elapsed progress, relevant costs, changes in dependent systems and unmet prerequisites; the next Advisor turn reads the new records. Top-level UI should distinguish completed, pending, refused and not applicable. First verify the existing links before adding new metrics or mechanics.

Checkpoint: Stage 4 general feature trace complete. Stage 5 next. No gameplay changes/provider requests.


## Stage 5 — Targeted verification and continuity (COMPLETE with explicit limits)

**Test result:** 438 passed, 0 failed, 0 skipped, 0 cancelled, on source `a84f133540631259e45ee9b37191ee3d8a638e09`. Local Node test runner; no provider network calls. Reproduced with both dot and TAP reporters. This is a selected 21-file unit/contract suite, not the entire test suite. Exact command from repo root:

```bash
node --test --test-reporter=tap \
  src/Game/AI/{advisorActionCompletion,advisorRequestModes,advisorActionHistory,advisorMemory,providerConfig,jsonSalvage,jumpAnswerPipeline,jumpSegments,requestBudget,skipPhases,streamAssembly}.test.js \
  src/Game/GameUI/{advisorActionReview,advisorActionApproval,advisorProjectRouting,advisorReply}.test.js \
  src/runtime/{science,government,deals,laws,socialFeed,turnCommit}.test.js
```

The selected tests cover stream/tool reconstruction (including reasoning separation and cut-off JSON), structured replies, Action review/approval, memory, project routing, jump preparation, budgets, phases, native rules and turn commit helpers. They do not prove the combined game always works. Some user-facing behavior has no end-to-end evidence in this audit, even where underlying unit tests pass.

**Continuity observation:** the canonical mutation/commit seam (`gameState.js:5355-5560`) and application receipt helpers (`src/runtime/applicationReceipt.js:109,279,347`) already exist. The correct way to check continuity is through the actual saved world, actions, game date and receipt after each step, not the model narrative or UI alone. Boundary tests should explicitly check the state after save/reload and after the next prompt is built.

**Open checks — do not mark as passed:** real DeepSeek Flash and GLM 5.4 on the owner's configured connection; live UI and cold-start custom scenario; actual end-to-end persistence/reload of interlinked operations across multiple skips; latency/token/cost numbers; general economy and schedule paths beyond static trace; scenario-specific variants. Browser runtime and paid calls were not used. Earlier complete test runs had baseline failures on the original code; this focused run does not resolve those or represent a fresh full-suite run. No claims that every feature is working.

Checkpoint: Stage 5 focused regression complete; Stage 6 next. No gameplay changes.


## Stage 6 — Prioritized roadmap (COMPLETE; proposed work, not yet implemented)

The engine is much closer to the intended game than a wholesale rewrite would suggest. Preserve the scenario-specific configuration, canonical mutations, optional AI, and native settlement rules. Focus first on whether player intent became the correct saved change and whether that change survives a time skip.

| Priority | Finding | First change to investigate/implement after approval | Acceptance check |
|---|---|---|---|
| P1 | ADV-1, ADV-2, ADV-3 | Advisor explicit-intent routing and truthful receipts; make the existing typed Action mode obvious; no unconditional extra model call. Revalidate deferred/failed native operations; only retry with explicit review or proven safe replay. | A requested action is applied or queued once; a vague question stays advice; broken or missing output is reported, not guessed; pending/refused operations cannot claim success; campaign/date changes do not misfile the result. |
| P1 | SKIP-1 | Country-focused life-mode fallback, preserving custom scenario geography and relevant outside connections. | Custom map, cold load, unresolved home, move and non-person scenarios behave as intended; unresolved life-mode scope does not silently broaden the simulation. |
| P1 | SKIP-3 | Regression harness for a manual skip, auto skip, cancel, malformed output, budget exhaustion, partial answer, retry, restore/reload. Reuse existing canonical transaction and receipt paths. | Date, world, events, actions, chats and colors stay consistent; no partial write on an integrity hold; retry never double-applies; fallback visibly distinguished from AI result. |
| P2 | SKIP-2 | Instrument existing phases and reduce redundant context/request work where measured. | Report provider request count, time to first content, generation duration, correction/retry and commit time; preserve result correctness. |
| P2 | INT-1, INT-3 | Pick representative general feature workflows and test them across immediate operations and elapsed time; expose native outcomes in useful UI feedback. | New business/research/schedule/contract is discoverable to Advisor and skip; costs/progress/due outcomes appear exactly once; next Advisor sees the persisted result. |
| P3 | INT-2 | Independently validate social outcome types if intended, rather than requiring unrelated public posts. | Valid poll result is accepted when no new posts qualify, or UI clearly explains policy; no duplicate poll resolution. |

No proven P0 canonical corruption was found by this targeted audit. Treat the unverified runtime risks as cases to reproduce, not claims of observed breakage.

### Suggested implementation stages (separate from audit stages above)

1. Start with a compact **Advisor → native operation → receipt** contract harness (mocked provider variants; no paid calls). Review `advisor.jsx:1862-1940`, `main.jsx:4324-4335,4888-5014`, `advisorRequestModes.js`, `advisorReply.js`, `advisorActionApproval.js`. First tests should distinguish intent, prose, valid explicit proposal, malformed/missing fence, stale campaign/turn, duplicate requests and as-yet-unapplied proposals. Do not remove player review.
2. Tighten life scope with targeted fallback tests in `lifeFocus.js` and the skip's focus selection; verify custom scenarios and saved settings.
3. Exercise the canonical manual/automatic jump with those changes, checking persistence and actual state before/after each outcome. Add focused tests and preserve the repaired parser, retry cap, and hold semantics.
4. Select a neutral business/research/schedule workflow; prove the links rather than adding new features. Only then improve the clarity and usefulness of presentation.
5. When explicitly authorized, run minimal real-provider comparisons on a non-private test scenario and log model ID, elapsed time, number of requests, token usage when reported, operation success/failure and skip outcome. Never commit credentials or private scenario data.

### Independent reviewer handoff

- Read the clarified goals and source snapshot at the top; check current branch head and compare any intervening code changes. All audit-only commits after the pinned source are this document.
- Re-run the Stage 5 command; inspect individual failure reasons rather than blindly enabling fallbacks or broadening prompts.
- Independently challenge ADV-1/2/3, SKIP-1/2/3 and INT-1/2; confirm what is reproducible before modifying the game.
- If implementing approved changes, append a new implementation checkpoint with commit, touched files, tests, remaining risks and next concrete step. Keep a clear boundary between audited vs implemented vs live-verified.
- No live provider calls, private scenario material, main/release changes, or wholesale rewrite were performed during this audit. No implementation fix has been made in these six stages.

**Next decision:** owner approval to begin implementation stage 1 (Advisor reliability) or an independent review of this audit first.

## Implementation tracker — owner approved all roadmap stages (18 December 2026)

| Stage | Scope | Status |
|---|---|---|
| I1 | Explicit Advisor action routing and stale Project protection | VERIFIED (focused tests; live UI/provider open) |
| I2 | Life-country fallback and custom scenarios | VERIFIED (focused tests) |
| I3 | Canonical skip regression and recovery | VERIFIED (focused tests) |
| I4 | Performance measurements and request efficiency | IMPLEMENTED (mock metrics; live comparison open) |
| I5 | Representative general feature continuity | VERIFIED (representative native workflow) |
| I6 | Independent social/poll outcome handling and final verification | VERIFIED (focused tests; live UI/provider open) |

### I1 checkpoint

- A precisely phrased single Action request or explicit `/action <order>` in eligible solo Advisor chat selects the native typed mode. Ordinary advice, other selected modes, and unavailable recipients are unchanged. The typed contract still requires review, never auto-queues; a typed decline explicitly reports no Action queued. Multilingual users can select the Action toolbar or use the explicit command; the conservative direct-phrase recognizer is English only.
- Automatic single-conversation Project application now verifies campaign, date, round, actor and simulation-idle state inside the native mutation queue after async preparation, including before host submission. Stale replies are refused rather than applied against a new turn. This does not change player-reviewed Action semantics.
- Focused test run: 102/102 (advisorRequestModes, advisorActionReview, advisorActionApproval, advisorProjectRouting, advisorReply, advisorActionCompleteness, sharedProjectOps). New regression tests cover specific routing/no inference and refusal of a delayed Project with zero writes.
- Added minor update notice and catalog strings. Notice/style gates passed; repository-wide catalog gate reported missing pre-existing entries plus a new error string, subsequently added. Re-check baseline and final gate; no full catalog overhaul. No live provider or browser/UI validation.
- Next: country scope fallback. No release promotion.

### I2 checkpoint — country scope

- The location resolver now falls back to the stored home country even with an unprimed map or an owner lookup failure. A mapped home remains authoritative; relevant resolved countries (travel/holdings) stay in scope, deduplicated. No hardcoded real-world geography. An empty life scope is no longer a request for ordinary global focus. A fully unresolved location stops the time skip before its generation, with a clear instruction to set the home; the player can retry after resolving that prerequisite. Non-life mode keeps ordinary scope.
- Life scope is determined even if a custom prompt omits the usual world summary. `lifeFocus.js`, `promptContext.js`, `lifeFocus.test.js`, `skipTiers.test.js`. 56/56 targeted tests passed; the formerly intentional empty-scope fallback test was updated to the new behavior with a separate null/non-life test. No custom scenario live playtest.

### I3 checkpoint — recovery and canonical transactions

- A held legacy turn is invalidated if its known game date or player changes, even if the round number is unchanged. Old restore records lacking fields retain their round-only compatibility. The marked actor contract remains unchanged. `src/runtime/turnCommit.js` + test.
- 307/307 targeted checks including server canonical atomicity and wrong-game rejection, manual/auto answer pipeline, replay/cancellation, parked turns, transport and budget. These are mocked/native contract checks, not a fresh manual/auto browser playthrough. Same-round arbitrary world-edit detection on unmarked saves remains an open design question; no blanket rewrite of the commit engine.

### I4 checkpoint — efficiency and timing

- Explicit Advisor routing avoids a normal chat reply followed by a semantic format check; ordinary chat keeps existing behavior. Country fallback prevents accidental broader context. No unmeasured truncation of custom scenario prompts. Added per-jump-attempt diagnostics in `gameplay.js` and `skipPhases.js`: elapsed call time, reported first-byte delay, remaining time including transport overhead, provider/model, reported usage only when present, response count and output-limit marker. Existing phase summary/receipt logs retained. Diagnostic logging costs no model request.
- 104/104 timing/budget/usage/stream tests; no measured live speedup or provider billing claim.

### I5 checkpoint — native state continuity

- `src/runtime/generalFeatureContinuity.test.js` creates a neutral venture via native record grammar, schedules work immediately, JSON reloads, settles only the elapsed plans, verifies work improves audience versus no work, applies earned income and running costs via native finances, reloads again and checks the next Advisor context recognizes updated venture history. A later plan remains pending; starting a plan does not transfer money. This tests the native seam, not actual model behavior or all save-storage/UI paths. Existing science, government, contracts, laws and social unit tests included in the combined suite; no speculative new mechanics.
- I1 remains the already-pushed single-conversation Advisor reliability checkpoint. A proposed extension of stale Project checks to group chats was withheld from the final commit; group routing is unchanged. Existing record-line routes were not broadly rewritten. Group-specific stale Project revalidation remains open for a future scoped review.

### I6 checkpoint — independent social outcomes and final checks

- `readRostraWaveDeliveries` independently validates public posts, account-manager posts, and poll results; the background wave tests and rechecks this against the most recent world. An open, pre-period poll can be settled even if every unrelated public post was rejected. Polls created after the skip started are not answered prematurely, and already-resolved polls cannot be applied again. No additional provider request. 48/48 social and representative continuity tests passed.
- Final combined **671 passed, 0 failed, 0 skipped** (44 selected source/server/notice/style test files; count below is the actual runner result, not a full-suite run).
- Update notice: existing I1 `2026-12-advisor-reliability` notice remains intact. The additional in-game notice edit was withheld; the file is unchanged in this final commit. Intended player-facing lines: life-mode skips use the recorded home if the map is cold; a held skip cannot be retried after its known date/player changed within a round; valid poll results can land without new public posts. These are recorded here, not in the in-game notice. New source strings are in the catalog. Notice and no-gradient tests pass. Repository-wide i18n extraction still reports the identical 286 missing strings as baseline, no new omissions (compared normalized missing text sets). No unrelated translations changed. Chromium installation is incomplete; visual preview not verified. Production Vite build passed in 2m 12s before optional group/notice changes were withheld. A second Vite build of the final gameplay source passed in 2m 12s using a 6144 MB Node heap, with the existing large-chunk warning. The optional additional notice text was withheld, so the existing notice remains on the branch. Browser visual test could not run: both the installed Chromium wrapper target and Playwright Chromium are missing.
- No live paid requests, release promotion, private scenario content or credentials. Real DeepSeek Flash/GLM 5.4 compatibility and latency, actual UI operation, and exhaustive multi-turn custom-scenario play remain open. All code changes are on the user's `space-layer` branch.

Re-run combined suite (from repo root):

```bash
node --test --test-reporter=tap \
  src/Game/AI/{advisorActionCompletion,advisorRequestModes,advisorActionHistory,advisorMemory,providerConfig,providerErrors,jsonSalvage,jumpAnswerPipeline,jumpSegments,jumpAnswerShelves,requestBudget,skipPhases,streamAssembly,usageStats,lifeFocus,promptContext,promptFocus,skipTiers,heldTurnReplay,parkedTurn,pollsAfterSkip,socialPostsSkip}.test.js \
  src/Game/GameUI/{advisorActionReview,advisorActionApproval,advisorProjectRouting,advisorGroupBatchAuthority,advisorReply,advisorActionCompleteness,sharedProjectOps}.test.js \
  src/runtime/{science,government,deals,laws,socialFeed,socialManager,turnCommit,turnCommitArchitecture,gameState.turnCommitSwitch,fallbackTurnText,generalFeatureContinuity}.test.js \
  server/{turnCommitAtomicity,turnCommitWrongGame}.test.js \
  src/Game/GameUI/updates/updateNotices.test.js src/noGradients.test.js
```

**Next reviewer task:** verify actual user play on a non-private general test scenario: a clear Action request with DeepSeek Flash, review/Proceed, one manual/auto skip with GLM 5.4, inspect date/receipt/state, save/reopen and confirm Advisor sees it. Compare request count and latency from the new diagnostics. Do not assert full-model compatibility from tests or commit real API keys. Paid live tests require explicit authorization and credentials in the user's own configured environment.

### Delivery checkpoint

- Advisor reliability commit: `27dbb6148aada10e6077a2a48dc3f0bc7897e84d`.
- Country scope, held-turn protection, timing, native continuity and social outcome implementation commit: `067ccbf092fe1c8d39aba385dda71aefc568c798`. Verified the fetched remote Git tree exactly matched the tested local commit tree (`e2cc5c2c00cdd016511dfba8afe1a606c1bdd1df`).
- Final selected regression result: 671/671 passed; notice/style recheck after keeping the original I1 notice: 17/17 passed. Both production builds exited successfully. The full repository test suite was not rerun; live provider and visual checks remain open. No changes to release or main branches.

## Phase II — Simple time-traveller gameplay, existing systems only (owner approved, 18 December 2026)

**Design constraint:** this is a scenario-driven time-traveller sandbox, not a management/chore simulator. No new major features, compulsory scheduling, extra management screens, complexity, or realism requirements. Use the existing Advisor to express player intent; use native code for known effects, the time skip for elapsed progress and AI for meaningful outcomes. Focus on the general gameplay systems. User reported a limited remaining usage allowance; keep checkpoints small.

| Stage | Work | State |
|---|---|---|
| II-1 | Research + finance native continuity and completion billing | COMPLETE (focused regression) |
| II-2 | Business + finance: verify scheduled launch, income/cost and later Advisor context | COMPLETE (focused regressions) |
| II-3 | General Advisor operation reliability: narrow compatibility tests and honest receipts | COMPLETE (structured-path regressions) |
| II-4 | Manual/auto skip, save/reload and related system continuity | NEXT |
| II-5 | Live model comparison on sanitized scenario, with explicit paid-call permission | OPEN |

### II-1 checkpoint — research completion charges

- **Confirmed and reproduced:** the old `settleResearch` in `src/runtime/science.js` computed the full skip's cost before the completion date. With enough funds to finish a project but not enough for the entire period, a long skip stalled while a shorter skip completed. It also billed days after the actual discovery when funds were adequate.
- **Fix:** calculate the current research pace from the holdings at the start of that project, cap active/billed days at the date it reaches 100%, then perform the existing affordability check, debit, progress and discovery. Preserve existing rules for paused research, prerequisites, grant-only tiers, insufficient funds, and native ledger recording. No new screen, rule requiring extra player input, request, or model prompt.
- **Regression:** `src/runtime/generalFeatureContinuity.test.js` now files a neutral research task via the existing Advisor record parser, saves/reloads JSON, checks that a long and short skip finish on the same date and cost the same amount, that the ledger reports one debit and leaves the correct remaining funds, that the next Advisor sees the discovery not an active project, and that a later skip does not charge or apply that completed project again. The new test failed on the prior source (long skip found 0 discoveries vs expected 1) and passes with the fix.
- **Tests:** 116/116 passing, zero failures/skips:
  `node --test --test-reporter=tap src/runtime/{science,generalFeatureContinuity,turnCommit,deals,government,laws,socialFeed}.test.js`
- **Decision/limits:** pace is now evaluated before this project's debit (consistent with preview). The old full-period affordability requirement otherwise remains; partial progress up to limited funds is not a new mechanic. The test exercises the native Advisor-filing and settlement functions rather than a paid provider or live UI. Existing general business continuity still passes. No fresh complete build/full suite, paid requests, private scenario data, or release promotion. Intended player-facing update-note line: “Completed research stops charging when it finishes, even during a long time skip.” The existing in-game notice file stays untouched (earlier notice edit was withheld).
- **II-2 original lead (now reproduced and fixed in checkpoint below):** `settleVentures` in `src/runtime/ventures.js:1090-1285` promotes a scheduled launch at the target date, then uses the full period for growth and trade. Check a neutral venture launching late in a long skip vs one with separate pre-launch and post-launch skips; preserve legitimate pre-launch development costs. If reproduced, correct only the incorrect active-period calculation and test it. Do not add employee management, new metrics or features.

### II-2 checkpoint — business launch timing and forecast consistency

- **Confirmed and reproduced:** a neutral channel scheduled for 29 Jan in a 1–31 Jan skip grew and earned as though it had operated for all 30 days, including revenue in a skip ending on its launch date. A red regression compared a 30-day jump with two actual operating days (294 vs 38 audience on one run; the old launch effect also varied between calculations).
- **Fix:** `settleVentures` uses the actual operating window from the scheduled launch date for public audience growth, trade, recurring income/variable costs, tier movement, operational staff wear, and automatic manager updates; fixed development costs and existing development wages still span the full skip. Manager staffing changes are charged over the operating window. Preparation and planned work still have value. Launch-day one-off digital product sales and the initial launch effect remain possible. No timers, extra management screens, chores, AI calls or new player input.
- **Second confirmed bug:** previews and settlement created new random ids for a scheduled launch's release; `releaseEffect` hashes the id and date, so the verdict could change between preview and commit. A stable release id based on the venture and planned day preserves its result across previews, reload and settlement. Explicit native launch commands are unchanged.
- **Regression:** two neutral gameplay tests in `src/runtime/generalFeatureContinuity.test.js` use the same native Advisor lines as gameplay: scheduled channel and app, JSON reload, pre-launch and exact launch boundaries, two days vs 30 days, stable release verdict, AI forecast and quality-only line, one-off sales, correct revenue/costs, fortune settlement, subsequent Advisor context, later skip and no duplicate launch, and manager update cadence from the launch day.
- **Tests:** 180/180 passing, zero failures/skips:
  `node --test --test-reporter=tap src/runtime/{ventures,ventureLaunch,venturesRun,ventureTypes,generalFeatureContinuity,science,turnCommit,deals,government,laws,socialFeed}.test.js`
- **Decision/limits:** this corrects scheduled launch accrual; it does not promise invariant results for arbitrary subdivisions of a skip (existing growth, release, capacity and changing quality calculations remain), nor change the wider business finance design. Native parser/settlement tests, no paid provider, full build, full suite or live UI check. No visual change. Intended player-facing update-note line: “Scheduled businesses earn and grow from their actual launch day; the forecast agrees with the result.” Existing in-game notice file remains untouched; add the appropriate approved release note before promotion. Next: II-3, narrow compatibility verification of general Advisor operations, then remaining skip continuity.
- Source base: `19a9963f8e723f0d2b8081bb12bba2e60400c43b`.

### II-3 checkpoint — Advisor structured draft reliability

- **Five reproduced failures, five fixes:** a selected typed draft encoded as a single proposal object rather than the mandated one-item array previously consumed its one correction (or failed); the wrapper is now losslessly normalized for draft status before the unchanged strict schema, recipient and native review validation. A declined response, missing required content, unknown fields and multiple proposals still fail closed. No extra paid request or model prompt.
- **Honest receipts:** an exact-title Action already queued or resolved in a recent skip was correctly declined by native review, but its original generated prose and memory could still claim a new Action had been queued. Return the native repeat explanation alone and no memory update; preserve the existing board and duplicate policy.
- **Bounded recovery:** the missing-Action format checker previously marked JSON objects with unusable content, duplicate keys, extra fields, or multiple Action fences as recovered. Require one complete unambiguous JSON array; only fully specified create drafts (title, text, optional recognized kind) are admissible. Validate the native review limits before appending. No speculative edit/remove, other structured channel, or auto-approval. A failed recovery leaves the original reply and visible unresolved receipt.
- **Cut-off streaming:** a model response ending exactly after a known Action fence label used to leak the label into prose and trigger the semantic check. A fused closing fence followed by a second cut-off label could also discard the first valid Action. Recognize the exact end-of-input opener, preserve the preceding complete valid draft, and report the unfinished block after streaming; never treat the unfinished content as a proposal or spend another model call to recover it.
- **Regression:** `src/Game/AI/advisorReliability.test.js` uses neutral library-maintenance Actions and simulated provider replies (tool input and fenced JSON). All five new cases failed on the pre-fix implementation or, for the fused-label case, before the final boundary fix; all now pass. Assert one call on lossless shape conversion; preserve canonical state and human review; reject uncertain repairs; preserve prior valid blocks across stream finalization.
- **Tests:** 548/548 passed; no failures/skips:
  `node --test --test-reporter=tap src/Game/AI/{advisorReliability,advisorActionCompletion,advisorRequestModes,advisorActionHistory,advisorMemory,providerConfig,providerErrors,jsonSalvage,requestBudget,streamAssembly}.test.js src/Game/GameUI/{advisorActionReview,advisorActionApproval,advisorProjectRouting,advisorReply,advisorBlocks,advisorActionCompleteness,sharedProjectOps,advisorDrafts,advisorInstitutionDrafts,advisorTypedProjectApproval}.test.js src/runtime/{generalFeatureContinuity,turnCommit,science,ventures,ventureLaunch,venturesRun,ventureTypes}.test.js`
- **Limits:** these are contract/format regressions, not proof of live DeepSeek Flash or GLM compatibility, nor a comprehensive review of every Advisor path. No actual provider requests, full suite, full build, live UI check, private scenario data or release promotion. No new layout or player steps. Proposed notice text: “Advisor drafts handle incomplete replies more reliably, avoid unnecessary retries and accurately report Actions already queued or completed.” The in-game notice file remains unchanged; add the appropriate approved release note before promotion.
- Source base: `ca54863d448a6ea697e9793397535dec25b312b9`. Next: II-4, review existing general manual/automatic time-skip and reload continuity.

### Independent model workflow

- Use the latest `space-layer` head and this tracker; earlier stages above are evidence, not proof that all features work. The Phase II-1 code and test are the checkpoint following verified source commit `9f8dbd4c01265e76bc96c15605d73caf8c378a5a`.
- An independent reviewer may reproduce the completed regression or recheck II-2/II-3 or begin II-4 on a separate branch. Do not edit the same branch/file concurrently; reconcile via a reviewed diff or pull request. Keep tasks distinct, use small regression tests, and update this tracker with exact commits, tests and known limitations. Do not share credentials or paid provider keys.


### 2026-12-19 — Continuity and live diagnostics follow-up

See [continuity-live-audit.md](continuity-live-audit.md) for the ongoing review register, focused fixes, evidence from the owner's live diagnostics, and remaining live verification checklist. Phase II-4/II-5 remain partially verified: manual skips, model calls, date/round reload and undo observed; real auto skip and latest full-state reload still require the local application. Mature/personal feature review is tracked separately there; no scenario-specific content or raw diagnostics committed.
