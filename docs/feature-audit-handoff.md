# Open Historia Haze — feature and integration audit

**Status: IN PROGRESS — Stage 2 (Stage 1 completed)**  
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
| 2 | Advisor: read/write paths, action routing, feedback, DeepSeek Flash compatibility and context | IN PROGRESS |
| 3 | Time skips: GLM/DeepSeek prompt and parse path, validation, state application, scope, latency and retry behavior | NOT STARTED |
| 4 | Integration audit: general economy, ventures, government, laws, science, scheduling, records and social systems; immediate vs timed actions | NOT STARTED |
| 5 | Cross-system continuity, feedback, save/reload, performance, and targeted mock/test coverage | NOT STARTED |
| 6 | Consolidated findings, prioritized roadmap and independent-review checklist | NOT STARTED |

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
