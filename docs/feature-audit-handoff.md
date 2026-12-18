# Open Historia Haze — feature and integration audit

**Status: PAUSED — Stage 1 not completed**  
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
| 1 | Inventory: scenario configuration, feature gates, state owners and entry points | PAUSED (not complete) |
| 2 | Advisor: read/write paths, action routing, feedback, DeepSeek Flash compatibility and context | NOT STARTED |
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
