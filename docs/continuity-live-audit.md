# Continuity and live AI audit — working register

**Owner:** HazePURPLEx · **Working branch:** space-layer · **Started:** 2026-12-19  
**Reviewed baseline:** `25a73cdfdfabb885e9c468d69ca02681076254cc`

This is the running evidence register for the feature audit, not a replacement for [feature-audit-handoff.md](feature-audit-handoff.md) or the scenario handovers. Follow the scenario-driven sandbox design: no new game mechanics, compulsory chores, scenario changes, or changes to release. Other agents may append dated, commit-pinned findings. Keep private scenarios, transcripts, raw provider answers, credentials and saves out of GitHub.

## Current status

| ID | Area | Status |
|---|---|---|
| C-01 | Live manual time skip | Observed; 8 AI commits, 1 player cancellation |
| C-02 | Extra event closing brace | Fixed in focused parser; two actual failed responses replay successfully |
| C-03 | Delayed automatic record checks | Guarded at queued filing; focused regression; browser verification open |
| C-04 | Normal / held / parked skip record check | Unified UI path; focused source-contract test; browser verification open |
| C-05 | Campaign ownership during skip preparation | Captured before async reads and checked after preparation; browser race test open |
| C-06 | Record coverage | Open: history counts proposed characterUpdates, not all accepted native changes |
| C-07 | Automatic time skip | Static flow and regression covered; real provider run still required |
| C-08 | Save, reopen, undo | Observed date/round continuity; latest full-world reload still required |
| C-09 | Live provider comparison | Recorded live GLM and DeepSeek calls; no fresh paid calls from this audit |
| A-01 | Mature/personal features | Initial safety, persistence and access-control trace; further review open |

## 19 December — live diagnostics evidence

User-supplied local log, partially truncated (1,514 entries, 84 discarded) and spanning multiple scenario versions. Do not upload it. Visible manual skips: 8 successful from AI, 1 cancelled; median successful wall time approximately 61 seconds, range 36–88 seconds. Latest 5.4.1 campaign: 1 January 2016 round 1 -> 8 January round 2, 4 events, restore point recorded. First GLM attempt 64.2 seconds, retry 20.2 seconds, total 88 seconds. Both calls total 61,856 reported tokens; 26,432 cached input tokens on retry. No autoJumpForward request appears. A reload preserved the earlier cancelled turn's date/round; an undo restored the preceding turn and a late Rostra result was blocked. Latest campaign was not reopened after its final skip in the supplied capture.

| Observed operation | Actual served model | Median answer time (visible answers) |
|---|---|---:|
| Manual time skip | zai-org/GLM-5.4 | 45.3s (11 answers) |
| Advisor | deepseek/deepseek-v4.1-flash-fast | 6.8s (45) |
| Record checker | same DeepSeek | 2.1s (35) |
| Action completeness | same DeepSeek | 1.1s (28) |
| Rostra | same DeepSeek | 54.6s (7) |

Different scenarios/prompt sizes; this is not a controlled provider comparison, billing estimate, or end-to-end signoff. Rostra is background work.

## Implementation checkpoint

- `jsonSalvage.js`: after strict parse failure, detect one mismatched event-object closer outside strings at the root events array boundary. Permit only a complete strict parse with unique keys and complete events. No truncation, invented values or changes to valid output; normal schema validation still follows. A synthetic regression covers both sibling and final array boundaries, braces inside strings, duplicates, incomplete data, unrelated arrays and multiple extra braces. Local replay of the two previously rejected responses gives 6 and 4 events, respectively; the separate storyline-echo regression remains working. Raw answers are not committed. Replay proves extraction, not that each event passes every downstream gameplay check.
- `recordCheckScope.js`, `main.jsx`, `householdFiling.js`: capture actor revision, date, round and latest committed turn identity before automatic checker requests. Check campaign identity, idle state and the original basis again inside the queued world mutation. A stale proposal is not silently applied to a later round. The original narrative remains available for manual review. The result logs actual journal save rather than claiming all proposals filed. Limit: this protects checker requests, not every asynchronous writer or a reply already stale before its checker starts; exact identical restored state is not a durable epoch.
- `time.jsx`: one eligibility function for ordinary, held/retried and parked commits; exclude fallback, scene and same-day turns; ensure the checker receives the committed round and its event IDs. Skip checker verifies the latest persisted turn before requesting AI. Still only triggers when zero proposed lines, not when all proposed lines get rejected.
- `gameplay.js`: capture campaign ID and runtime game URL before reading, use original ID during preparation, fail closed if preparation switches campaign. Existing post-generation parking behavior remains unchanged.
- Local focused test command: `node --test src/Game/AI/*test.js src/runtime/{generalFeatureContinuity,jumpDates,turnCommit}.test.js` against the selected pinned source copy plus changes. 294 passed, 0 failed; this is not the complete repository suite or a Vite/browser build.

## Adult / mature feature review (initial static audit)

Review scope: adult-only access controls, consensual participation, privacy and native continuity, not generation or elaboration of explicit content. No adult feature behavior was changed.
- `sceneGate.js` checks named participant age from persisted circle birth date and household records, rejects conflicting underage evidence and requests missing ages; `playSceneBeat` calls the gate before each beat, including retries. Shared-game play is refused on this path.
- A-02 (high): gate requires known player age only when `keepsPerson(world)` is true. Review whether non-person campaigns can reach the scene route; require known adult age consistently before adult-only functionality.
- A-03 (high): `household.js adultOnRecord` treats absence of underage evidence as eligible for private rules in contact/group prompt paths. It is not affirmative age verification. Audit cross-route gating (unknown ages, aliases, conflicting ages, child records), require affirmative adult evidence and a consistent consent/stop boundary before adult-only content. Do not rely solely on model instructions.
- A-04: separate personal feature availability from adult-only access; `personalScreens` is a broad feature, not an adult access control. Verify shared-game and feature-disabled routes fail closed.
- A-05: verify privacy of user-authored rules, relationship records, scene state and logs; provider-bound prompts/debug exports can contain personal scenario material. Do not copy raw content to issue threads or test fixtures.
- A-06: verify lifecycle/continuity via non-explicit fixtures: participant identity, relationship state, ending/cancelling, retry, reload and undo; record changes must be native and idempotent. Existing household tests cover several record paths; initial attempt at bedroom/household/record tests gave 47 passes and 5 missing-source failures in the partial checkout (not reproduced application failures). Full checkout and targeted age/consent/continuity tests remain necessary.

## Live verification plan (on a disposable local campaign)

No provider credentials or the player's local save are available in this environment. Do not request secrets or claim live verification from tests. Use the local app on this branch with configured providers:
1. Make a backup; record source commit, campaign ID privately, starting date/round, key neutral records, selected task/model and feature switches.
2. Manual one-week skip and automatic next-notable skip, each once. Verify actual task/model, start/end, generated event IDs, calendar/round, AI vs fallback, request count, outcome and elapsed time. Check no duplicate events or actions.
3. Close and reopen after each, compare selected character/world/storyline records, queued actions and timeline. Ensure undo restores exactly the previous turn, including records.
4. On a disposable fixture, start a record check then advance or undo before it returns. Expect no stale native filing, an honest diagnostic, and the original narrative available to review. Repeat with no state change and confirm one valid filing.
5. Verify held/retried/parked skip runs the same eligible zero-line recovery once and only once. Check cancellation leaves the original save intact.
6. Return a redacted diagnostics export and the before/after checks, not API keys or raw private save data. Record outcomes here.

For future work: add findings by ID, evidence, exact source commit, observed vs inferred status, regression command, remaining verification, and owner decision. Update the main handoff status without marking live checks complete until evidence exists.


### 2026-12-19 — Adult-access and lifecycle follow-up (source 5dfca145)

Neutral local fixtures against the real sceneGate and household normalization functions confirmed:
- A known adult participant with a known adult player passes; a known underage participant is blocked; missing participant age requests age rather than beginning.
- A non-person campaign with no player birth date and otherwise confirmed adult participant is accepted by the gate (A-02 reproduced; actual UI reachability still to verify).
- A profile explicitly recording an underage participant blocks the dedicated scene gate, but adultByRecords does not reject that numeric profile age by itself. A contact age field is discarded by current contact normalization. Inconsistent age evidence handling across routes is confirmed (A-03); require a single affirmative, fail-closed source-of-truth policy and tests across record shapes.
- A-07 (high, static): endScene performs a provider-based summary without rerunning sceneGate. A stale/imported scene must be able to close safely without sending adult-only content when its participants cannot be verified. Recheck active scene eligibility at every provider and filing boundary.
- A-08 (continuity, static): playSceneBeat and endScene revalidate campaign and scene ID at mutation; scene state is stored on the world, and household record journal supports undo. However, endScene removes the scene and applies native changes, then advisor.jsx separately files the report and saves its chat entry. An interruption between these writes could leave a partial ending; test failure/cancel/reload with neutral fixtures, and consider an atomic or resumable ending transaction. This is a code risk, not reproduced corruption.
- Existing shared host projection explicitly treats scene as a private single-player field. Verify projections and exports across seats; do not assume this covers every route.

Expanded source-copy run: 48 existing household-related assertions passed; four failures were missing dependencies/source files in this limited checkout. The isolated age fixtures ran to completion. This is still an initial review, not adult-feature signoff. No adult gameplay changes were made.


### Functional recording audit — 2026-12-19 (owner clarification)

The owner wants the adult systems audited for intended gameplay behavior and accurate persistent recording, not a redesign. The following results use neutral fixtures, the existing household regression tests and source tracing at c2eee600.

**Working:** 13/13 selected household recording tests passed (report deduplication, distinct same-date reports, group logging/chronicles, pregnancy rules, arrangements, partner/totals and stage handling). A synthetic scene exercised real normalizeScene -> sceneCounts -> sceneNightReport -> fileReply -> JSON roundtrip, with the first event counted and retained correctly. Scene records are generated from stored beats, not solely the AI ending summary. Native time skips settle standing arrangements, due births and household totals; Advisor/keeper reports use household filing. No live provider or browser run was made.

**Functional findings (no changes to gameplay):**
- **A-09 high, reproduced — distinct scene IDs are not used for household log deduplication.** Two independently created neutral completed scenes with different IDs but the same participant, date, place and recorded counts produce the same report key. The first files one row; the second leaves only one row. Native report deduplication also correctly prevents identical replay, so a future fix should use stable source-scene identity rather than remove deduplication. Same-day reports with different counts are counted separately. JSON reload preserved the first record.
- **A-10 high, reproduced — long scenes lose earlier recorded beats.** The retained-history cap in scene.js is 80 beats; after adding 80 more neutral beats following an initial recorded activity, the initial activity vanished from sceneCounts. The native ending report and bests are based on retained beats, so earlier recorded results can be lost (also risks incorrect completion classification). Verify UI reachability and preserve independent cumulative state or an explicit safe cap. Do not alter the scenario's counting rules.
- **A-08 high, further trace — split ending and filing.** endScene writes scene memory, profile changes/bests and schedule completion, removes the active scene, then returns to advisor.jsx which separately files the report and posts chat. An interruption or filing failure can leave the first changes without the household log or chat. endScene also returns a result even if its queued mutation returned null due to changed campaign or missing scene. Require confirmed commit and correct ownership before downstream filing. This is a static risk, not a reproduced browser interruption.
- **A-11 medium, static — incomplete scene undo scope.** The pre-ending snapshot passed to record filing contains household, circle and character, but not the schedule changed by ending. sceneNights is not a recordChanges section. Undo of the household journal can therefore leave a completed plan or remembered event behind, even if household counts revert. Verify neutral end/undo/reload and make the existing undo restore all intended effects.
- Provider replies still determine some profile/relationship changes and outcomes, so native counting tests do not prove their semantic accuracy in all scenarios. Verify with a redacted local playtest. No raw scene text saved.

Priority for functional follow-up: A-09 (stable event identity), A-10 (preserve cumulative records), A-08 (one consistent ending/filing result), A-11 (undo/reload consistency). The owner requested review, not changes in this checkpoint.


### Base time-skip architecture review — 2026-12-19

Reviewed against space-layer head e3fb8f8 (same engine code as the preceding fix). Design constraint: this is an open-ended, scenario-driven alternate-reality life simulation. Keep story decisions and meaningful character events AI-driven; make deterministic facts/elapsed progress authoritative in native code. No gameplay code changed in this review.

- C-10 (high; reproduced with a neutral fixture): auto date recovery in timelineDates.js clampTimelineDates replaces an invalid auto stop with the maximum target date (simulateAutoJump defaults to 365 days), even when the response contains an earlier valid notable event. A candidate with a same-day invalid stop and a notable event three days after origin was clamped to the year-end limit rather than that event. This is existing tested behavior, not a live observed failure. Auto skips should not guess a lengthy jump when the model failed to establish its stop; prefer a provable valid stopping point, or hold/retry without advancing.
- C-06 (existing confirmed source gap): history.recordLines counts proposed characterUpdates rather than accepted native effects; even one valid line does not prove all other meaningful events were filed. Use application receipts and focused validation instead of another unconditional AI request.
- C-11 (high, static): fallbackJumpSimulation builds generic events carrying the first three planned action IDs, sets clearActions true and stopDate to the target. Native order settlement can accept those IDs despite the absence of meaningful AI-generated outcomes. Fallback is visibly labelled, and no fallback was observed in the supplied log. Recommend fail/hold by default for unresolved meaningful player actions or auto stops, while retaining explicit user choice where suitable.
- C-12 (static): auto jump prepares project/front forecasts out to its requested upper window before the actual AI-selected stop is known. Project settlement subsequently uses the real window; narration may still be influenced by a later forecast milestone. Verify with a neutral scheduled project and an earlier auto stop; do not suppress AI creativity or deterministic project outcomes.
- C-13 (deliberate limitation, not a primary bug): jumpDates rounds sub-day time to a date-only clock. Six hours leaves the day unchanged, twelve hours advances one day. Short skips may advance story and round without elapsed-day native settlement. Keep simple unless the owner needs intra-day time progression.
- Existing strengths: validated date windows, segments combined into one committed round, held/parked states, restore point/undo, native settlement and scripted-event decisions. Keep these. Avoid a wholesale engine rewrite or extra management mechanics.

Recommended priority: prove the auto-stop and missing-record issues, protect meaningful actions against canned resolution, then measure selective native forecasts/prompt reductions with the same scenario. Existing focused tests and live log are evidence of functionality, not a full end-to-end signoff.

## 19 December — scene and skip continuity fixes

Implementation against space-layer base 6e4290e11ae7f8e95ec569aa55afe43c94cae923. Scope is record integrity and recovery, not changing scenario content, narrative decisions, counting rules or simulation difficulty.

| Finding | Change | Verification / remaining work |
|---|---|---|
| A-09 | Source scene ID persisted with household log entries; same source/participant deduplicated, distinct equal reports counted, legacy reports keep previous matching. | Neutral source-ID test including JSON reload; group/legacy regression subset passed. Check old saves and group scenes in UI. |
| A-10 | No truncation of stored scene beats during the active scene; model transcript stays bounded separately. | 101-beat save/reload regression preserves first recorded activity, transcript still recent-only. Extremely long active saves will grow; monitor. |
| A-08 | Native ending, schedule, profile/record filing, undo journal and private pending Advisor summary saved in one queued world mutation; confirm campaign, clock, actor and scene; no success after a stale/null write. Advisor upserts one card in latest stored thread and acknowledges only after save. | Static wiring checks and pure filing regression; interruption/reopen and chat delivery failure need app verification. |
| A-11 | Journal begins from entire pre-ending world; schedule and scene-memory snapshots cover the plan and remembered scene. | Static check; real end/undo/reload not run. Phone heat and other non-journal sections are not restored by this change; investigate separately. |
| C-06 | Committed turn tracks whether direct character record operations actually applied, not only whether the model proposed lines. The existing opt-in checker can run when every proposed line was unusable. Stable turn-specific journal identity prevents duplicate saved filing. | Source regression checks and previous freshness tests pass. This is a conservative all-missed check, not proof of per-event coverage: partly filed turns and hidden events still need selective reconciliation. No blanket replay of additive financial records. |
| C-10 | Invalid auto stopping date may be inferred only from the final ordered, valid, in-window notable event; conflicting/ambiguous dates fail validation rather than advancing to the maximum. Fixed-date salvage unchanged. | Date regression includes invalid date, valid previous milestone, missing evidence, late events, BC ordering. |
| C-11 | Canned recovery defaults off. Only a caller explicitly opting in for a manual skip with no orders may use it; the fallback rejects automatic skips or outstanding orders and cannot clear actions. | Static regressions; provider error/held/retry flow needs live test. |

Tests on the pinned partial source snapshot: 296 focused AI/continuity/date/turn-commit tests passed; 4 new scene continuity tests passed (including one static seam test); 13 selected existing household recording tests passed. No full build, full repository suite, live provider call, real save, or browser test. No scenario files edited. Next: run on a disposable local game, interrupt Advisor delivery after a committed ending, reopen, verify single chat card and records, undo and compare memory/plans, then exercise invalid auto stop and failed manual skip with orders. Check partially filed events separately before enabling broader automatic record recovery.

## 19 December — narrow scene data/undo follow-up

Base: 8cb6a46490f5c8959ef7e7716fe2ac747b94ac44. Reviewed existing numeric indicator flow: the provider's optional value is stored per beat, normalized, and displayed by the scene screen. An absent value was being displayed as zero by one existing widget; generic numeric normalization also admitted booleans/empty containers and whitespace. Missing/malformed values now remain unknown, and the UI distinguishes unknown from an actual zero. No new sexual-performance measurements, generated content, or scenario rules were added.

- A-11 follow-up: contact metadata affected by scene completion is now journalled as a narrow before/after patch (only existing contacts with changed metadata). Undo restores it if still at the recorded value; leaves newer different values, messages, read state, settings, and unrelated contacts untouched. It does not recreate deleted threads. Coincidentally identical later values cannot be distinguished without an additional revision field; monitor in live testing.
- History labels now cover all journalled sections, including scene memory, contact state, ventures, and deals. A regression checks the labels against the section registry.
- Scene header now shows the count of completed exchanges and current request status from existing state, with no new model calls or saved fields. Numerical missing-state regression uses neutral fixtures.
- Updated the existing journal seam test to reflect the previously refactored filing wrapper, not the obsolete local variable name. Full focused run: 318/318 tests passed, including the restored runtime journal suite and new save/undo fixtures. No live provider or browser test/full build. Partial-event record coverage (C-06) remains open; no replay of possibly already-filed events.

## Seven-area follow-up — focused reliability pass

Base: 3edcbca34352c121cd55b7bba7c24935583e5442. Scope: existing data/state, neutral interface feedback, general character systems, background request reliability and continuity; no new scene content, sexual-performance mechanics, power definitions, prompts or scenario changes.

- **Indicator/interface:** the live status readout distinguishes a response error from waiting for a choice. A committed summary whose chat delivery failed now offers a visible retry in Advisor; retry reuses its persisted message and makes no model request. The upsert removes duplicate copies of the same card while retaining its position. Captures the same actor-write options for delivery and acknowledgement.
- **Generation reliability:** delayed responses require the exact persisted scene snapshot, campaign URL, controlling actor and game date/round, plus a still-valid gate and unchanged power record. Cancellation is checked before dispatch and commit; a null write is not success. Local cancel/take-back operations use the same scene/actor freshness checks, with the UI's expected scene ID; actor-controlled writes use the native server fence. Exact identical restored snapshots remain indistinguishable; cross-process clock/transaction races and provider interruption still need app verification.
- **Character/relationship memory:** a card rename now follows existing historical memory participant links and any pending correspondence, without rewriting historical narrative or merging two distinct participants when both names already appear. No new relationship attributes or generator instructions.
- **Powers:** general native effect multipliers respect an explicit Off setting (previously they applied even when switched off). Distinct choices are canonicalized case-insensitively, an invalid/stale selection preserves the current setting, and malformed use dates or zero-duration limits no longer count. A single explicit Off choice remains off. No power's authored effect or limit was replaced.
- **Records:** undo clears an undelivered summary linked to the undone journal entry, not someone else's outbox item. An already delivered summary has the existing journal/undo status; delivery racing a separate undo remains a live integration case to test.
- **Performance:** a per-campaign, exact-turn lease coalesces simultaneous automatic record checks, and a bounded in-memory completed set avoids repeat no-op/saved checks within the session. Failed requests release their lease for retry. This prevents duplicate provider calls but does not claim smaller generation prompts or measured live token savings.
- **Verification:** full focused run plus the complete character suite and new neutral continuity fixtures passed. Additional pure people tests passed in isolation except the full-world integration and missing phone dependencies; the complete people/full application suite is still not runnable from this partial source snapshot. No live AI, browser, or full build. C-06 only covers entirely missed direct record operations: mixed successes still need explicit event-to-record provenance to avoid duplicate additive transactions. Existing authored scenario files unchanged.

## Advisor-facing narrative recap pass

Base: 97ae3f1af72325875c8529cda6f387445f693349. Scoped to the non-graphic opening and Advisor-facing recap, not the active explicit scene-beat generator or scenario-authored rules.
- Opening card now includes the actual participant names and location when present instead of a fixed sentence with no setting.
- Ending task's existing request now guides only its visible summary to be concise, grounded in evidenced events, distinguish the people involved, and avoid formulaic opening/closing lines; it must not invent choices, emotions, changes, or explicit details. No additional AI request, changes to the structured record schema, or new gameplay mechanics.
- If generation fails, the display identifies the unavailable recap and states only the stored participant names, location and exchange count. The pre-existing native filing and journal path is unchanged; no fictional outcome is substituted.
- Three new neutral tests verify presentation, fallback, and narrow task wiring. Combined focused suite: 380 tests passed. This is a prompt/presentation change, not evidence that actual provider outputs have improved; no live generation quality comparison or full browser/build run. Explicit scene narration, scenario templates, and pending partial-event reconciliation were not changed.
