# Roboticist rework | Five-agent design brief

## Start here

**Fate: London, Roboticist 5.4.1 is the main scenario. The original Fate document is obsolete.** Do not import old rules, personalities or starting conditions from it. Use the owner's latest requirements below for desired behaviour, the latest owner-supplied Roboticist export for authored facts and the current space-layer code for existing mechanics. Report disagreements. If the export is unavailable, flag scenario-dependent claims as unverified. Never substitute the original Fate document or publish private saves, prompts or logs.

Design baseline 2dd24548ccb3d9d1b8461b94a0dd9af0a7f462dc. Check current HEAD and [the continuity audit](continuity-live-audit.md) before starting. The audit contains historical findings followed by fixes. Preserve the newer fixes. One campaign must support changing direction, including a player who leaves robotics behind. Keep reusable mechanics in the engine and names, powers, starting assets and route tuning in scenario data.

## Dispatch

Give each agent the following instruction and one role from the table.

> Read this brief on space-layer. Work only on your assigned role. Design first, without gameplay edits. Inspect the named entry points and follow the actual call paths. Return a short proposal with evidence, one worked player interaction, exact state changes, failure behaviour, cross-team dependencies, tests and unresolved decisions. Label observed behaviour and proposals separately. Use synthetic fixtures. No paid calls. Stop after design.

| Agent | Owns | First code to inspect | Deliverable |
| --- | --- | --- | --- |
| Opus 1 | Business, shares, executives, JAX and player-built AI | src/runtime/ventures.js, science.js, character.js | business.md with a worked 90-day company example and delegation rules |
| Opus 2 | Advisor intent, role-play, memory and execution | src/Game/AI/main.jsx, householdFiling.js, advisorRequestModes.js, src/Game/GameUI/advisor.jsx | advisor.md with a conversation-to-action decision table and failure messages |
| Opus 3 | Adult relationships, households, cults, paths and Mirrors | src/runtime/people.js, household.js, scene.js, mirrors.js, threeForms.js, dicksBook.js | relationships.md with knowledge rules, character reactions and Mirror effects |
| Sonnet 1 | Shared state, timing, event filing, mixed failures and migrations | src/Game/AI/gameplay.js, timelineDates.js, recordCheckState.js, src/runtime/turnCommit.js | integration.md with current writers, proposed interfaces and a replay trace |
| Sonnet 2 | Independent verification, performance, exploit and regression cases | Existing tests beside those modules and the continuity audit | verification.md with a baseline, reproduction steps and pass criteria |

Run the three domain designs in parallel. Sonnet 1 can map existing writers while Sonnet 2 measures the baseline. Give both Sonnet agents the three proposals for one integration review. Return drafts in chat or separate branches under docs/roboticist-design/ using the filenames above. One coordinator reconciles conflicts and presents decisions to the owner before coding. No concurrent edits to shared files. For implementation use separate branches, small reviewed changes, repository AGENTS.md and one integration owner.

## Owner requirements

### Business should run while the player lives

The player chooses strategy, appoints capable people and sees material results. Routine accounting and settlement belong in the engine. JAX or a custom AI should explain changes and handle authorised work. Avoid a spreadsheet as the main screen. Support revenue, spending, investment, progression, and buying and selling shares in other companies. Exceptional executives and advanced AI must change outcomes in ways the player can see.

**Design proposal.** Show cash, profit over the last period, a short explanation of the biggest change and any decision that cannot be delegated. Keep detailed ledgers optional. Distinguish company cash, personal cash, portfolio value and ownership. A purchase exchanges cash for an asset. A valuation gain creates no spendable cash. Track dividends once. Show what progressed from prototype to production, sales and expansion, including bottlenecks and failures.

Example fixture in GBP. A firm opens with 100,000, receives 30,000 in sales, pays 18,000 operating expenses and buys 20,000 of equipment. Closing cash is 92,000 and operating surplus before depreciation is 12,000. A separate personal purchase of 100 shares at 10 reduces personal cash by 1,000 before fees and leaves company cash unchanged. Quote the price and date. Reject unavailable funds or holdings.

Compare the same firm with a novice, an exceptional CEO, JAX and a specialised player-built AI. Show concrete differences in throughput, waste, negotiations or detection of risk, with costs and limits. Respect demonstrated capabilities, permissions and budgets. Delegation can be revoked. Avoid compounding the same benefit through multiple managers. In-game intelligence must not require an external model request per employee, asset or day.

### Advisor should act when instructed and let conversation remain conversation

Keep role-play in conversational memory. Never feed the raw chat into a skip as a list of events. A world change requires an authorised system operation, submitted event or genuine system consequence. Route clear instructions directly to existing systems and ask only for missing information that changes the result. Inventory every writable system and report unsupported actions honestly.

| Example | Expected behaviour |
| --- | --- |
| “Imagine I bought that company.” | Discuss it. No purchase, order, scheduled event or change to the skip. |
| “How would Valeria handle this?” | Give advice using only available knowledge. No appointment. |
| “Buy 100 shares in Northstar from my personal account at up to £10 each.” | Check identity, price, funds and trading rules. Report filled, pending or rejected using the actual record. |
| “Have JAX handle payroll from next month.” | Record a dated delegation if authorised. Do not pay early or duplicate existing payroll. |
| “Tell me what happened.” | Read committed results and distinguish uncertainty. Avoid another generation just to retrieve a balance. |

A request can contain role-play and a real instruction. Execute only the instruction. Keep private facts out of other speakers' knowledge. A retry, repeated response or reopened save must not execute an order twice.

### Adult relationships and social continuity

Preserve persistent adult personalities, independent goals, boundaries, relationships and decisions. The protagonist's exceptional appearance, physique, intimate skill and physical attributes should noticeably influence context-appropriate reactions and satisfaction. Responses should vary by partner, prior experience, preference and circumstances. Preserve age and consent checks. No automatic agreement or loyalty from high stats.

Track established encounters, partner-specific history, affairs, loyalty, cult membership, household changes, pregnancy and parentage through existing records. Distinguish biological parentage, public family roles and what each person knows. Keep family records separate from adult encounters. A private fact should need a credible discovery before it affects someone unaware of it.

Shadow Architect supports a covert network of adult women with independent public lives, marriages, private loyalties and concealed parentage. Warlord supports frequent consensual adult encounters and a more impulsive lifestyle. Neither path forces a choice or erases other routes. Account for cult commitments, conflicting loyalties, exposure and consequences through actual events.

Visible tattoos, names, piercings and other marks should affect descriptions and reactions when observable. Check clothing, viewpoint, familiarity and meaning. A visible name can prompt a question without revealing a hidden allegiance. Test covered and uncovered versions. Update encounter statistics once per established outcome, never for hypothetical chat, replayed summaries or duplicate callbacks.

### Mirrors must make a difference after joining

Keep their personalities exaggerated and distinct. The final column gives options for design review. Tie benefits to a recorded joining state, relevant capabilities and actual participation. Define what ends when a Mirror leaves and what persists.

| Mirror | Owner direction | Proposed observable effect and trade-off |
| --- | --- | --- |
| Sophie | Public benefactor, privately ruthless, intensely loyal and sexually unconventional. Her benevolent image is calculated. | Brings or establishes foundations, charity events and contacts. A funded event can increase public trust while attracting scrutiny. Account for who actually paid. |
| Valeria | Tactical, business-minded and transactional. Treats people as assignments. Favours Shadow Architect. | Negotiates a concrete contract term or coordinates a covert objective. Treating allies as expendable can cost trust. |
| Seraphina | Military and security specialist. Cruel, provocative and inclined to encourage reckless adult encounters on the Warlord path. | Improves threat response or security readiness. Aggressive choices can escalate conflict or damage reputation. |

Give each Mirror the same crisis and show three different recommendations, actions and measurable consequences. Advice alone changes nothing. Check before joining, after joining, after leaving, and after reload. Never grant a second foundation or recurring bonus on re-entry.

## Shared timeskip proposal and acceptance checks

1. Capture the campaign, turn, authorised orders and relevant records. Supply compact facts and dated constraints to the narrator. A forecast is provisional. Do not narrate a completed project beyond an early stop.
2. Resolve the actual stop using existing date safeguards. Settle routine changes in batches to that date only. Keep pending orders when an answer fails. Do not assume every request succeeded.
3. Link each proposed effect to its source event, target and operation. Validate in the owning system. Record applied, duplicate, rejected or pending with a reason. Reconcile event-driven stats with the actual receipt. Never charge a cost already settled by the engine.
4. When two effects succeed and one fails, retry only the missing effect if safe. Otherwise expose the unresolved item. Do not repeat successful payments, relationship updates or stat gains. This is the remaining mixed-record audit gap.
5. Render summaries from committed facts. Save, reload and undo the full turn including knowledge, orders, ownership and receipts. A delayed response must never mutate a different campaign.

### Required evidence before release

- Replay a week with and without hypothetical Advisor chat under the same inputs and seed. World changes must match. Repeat with an authorised order and show its exact effect.
- Test an automatic skip with an invalid stop, a notable event on day three and a project due on day thirty. No day-thirty completion, revenue or premature knowledge. Ambiguity must not silently advance a year.
- Benchmark 7, 30, 90 and 365 days with small and large portfolios. Record engine time separately from provider latency, prompt size, call count and retries. Compare against the same baseline. Propose a performance budget from measurements before accepting changes.
- Test one long skip against shorter equivalent periods with fixed inputs and identical dated events. Reconcile rounding, payroll, dividends, pregnancies, project milestones and one-off effects.
- Reopen an old save, change routes, save again, undo and repeat. Verify private facts stay private. Test provider failure, cancelled skip, duplicate delivery, manual and automatic skips.
- Separate unit results, source checks, mocked integration and live browser evidence. Real-provider automatic skips and full-world reload still need direct verification. Never mark them passed from source checks alone.

### Coordination tracker

All five briefs start unassigned. The coordinator records agent, base SHA, proposal link, dependencies, open decisions, test evidence and next step for each. Suggested first implementation after design approval is one end-to-end share order from Advisor through settlement, skip, reload and undo. Use that to prove the shared rules before extending them to all systems.
