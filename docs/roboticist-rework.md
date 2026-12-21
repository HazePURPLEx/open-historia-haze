# Roboticist rework | Five-agent design brief

## Current checkpoint · 19 December 2026

All eleven planning steps have first drafts. Start with the [independent tests and 07:34 UK resume sheet](roboticist-design/verification.md). No gameplay implementation has been approved in this workstream. Review existing evidence before repeating work.

- [B1–B3 business](roboticist-design/business.md)
- [A1–A2 Advisor](roboticist-design/advisor.md)
- [R1–R2 relationships and Mirrors](roboticist-design/relationships.md)
- [I1–I2 integration](roboticist-design/integration.md)
- [V1–V2 verification and tester assignments](roboticist-design/verification.md)

## Start here

**Fate: London, Roboticist 5.6 is the main scenario (confirmed by the owner, 21 December 2026). It replaces 5.4.1, which earlier drafts named. The original Fate document is obsolete.** Do not import old rules, personalities or starting conditions from it. Use the owner's latest requirements below for desired behaviour, the latest owner-supplied Roboticist export for authored facts and the current space-layer code for existing mechanics. Report disagreements. If the export is unavailable, flag scenario-dependent claims as unverified. Never substitute the original Fate document or publish private saves, prompts or logs.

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

## Work in any order

**Planning only. No gameplay changes are authorised by this brief.** Agent names are suggested assignments. If only one account is available, take one unfinished item. Start with B1 for business. If a different role is available it can start its own first item immediately. No meeting or simultaneous reset is needed.

Use one document per role under docs/roboticist-design/ with the filenames above. Read existing progress before starting. When authorised to publish documentation, save progress to that role's file on its own branch and share the link and commit. Otherwise return the checkpoint in chat for the owner to pass on. Never overwrite another agent's draft. Keep one writer per file. A different account resuming the same item should use the last checkpoint and branch.

| Order within role | First small deliverable | Next deliverable |
| --- | --- | --- |
| B1 → B2 → B3 | Trace one company from funding to first sale. Identify current records and missing steps. | B2 work through the 90-day example below. B3 compare delegation, shares and executive performance. |
| A1 → A2 | Classify five examples from the Advisor table. Identify which existing function would act. | Trace a compound instruction, partial rejection and retry. Show the exact reply after each. |
| R1 → R2 | Compare the three Mirrors in one crisis before and after joining. | Trace private knowledge, marks, relationship records, family continuity and route changes through a skip and undo. |
| I1 → I2 | Map who reads and writes money, ownership, orders and personal records today. | Design recovery for mixed outcomes and early stops. Mark assumptions where another proposal is pending. |
| V1 → V2 | Record current focused test results and any unavailable dependencies. | Design independent replay, performance and save tests for each proposal as it arrives. |

If time is short, finish one row's first deliverable or one worked example. Leave the next concrete step before starting another. Review each proposal as it arrives. Only the final cross-system review needs the other drafts. The coordinator resolves conflicting ownership and brings design choices back to the owner before implementation.

## Owner requirements

### Business should run while the player lives

The player chooses strategy, appoints capable people and sees material results. Routine accounting and settlement belong in the engine. JAX or a custom AI should explain changes and handle authorised work. Avoid a spreadsheet as the main screen. Support revenue, spending, investment, progression, and buying and selling shares in other companies. Exceptional executives and advanced AI must change outcomes in ways the player can see.

**Design proposal.** Show cash, profit over the last period, a short explanation of the biggest change and any decision that cannot be delegated. Keep detailed ledgers optional. Distinguish company cash, personal cash, portfolio value and ownership. A purchase exchanges cash for an asset. A valuation gain creates no spendable cash. Track dividends once. Show what progressed from prototype to production, sales and expansion, including bottlenecks and failures.

Example fixture in GBP. A firm opens with 100,000, receives 30,000 in sales, pays 18,000 operating expenses and buys 20,000 of equipment. Closing cash is 92,000 and operating surplus before depreciation is 12,000. A separate personal purchase of 100 shares at 10 reduces personal cash by 1,000 before fees and leaves company cash unchanged. Quote the price and date. Reject unavailable funds or holdings.

Compare the same firm with a novice, an exceptional CEO, JAX and a specialised player-built AI. Show concrete differences in throughput, waste, negotiations or detection of risk, with costs and limits. Respect demonstrated capabilities, permissions and budgets. Delegation can be revoked. Avoid compounding the same benefit through multiple managers. In-game intelligence must not require an external model request per employee, asset or day.

#### B2 worked example for review

The player says “JAX, start a commercial robotics company with £2m, find an exceptional CEO and automate whatever you can.”

- Check available personal cash and existing companies. Move £2m once into the new company. The transfer is capital, never sales income. If formation is pending, report that state. A failed formation must not strand the money.
- Start recruitment. Report candidates, salary and expected impact. A search cannot guarantee an exceptional hire. Respect existing hiring authority and ask once for a limit if needed. An executive takes effect on their actual start date.
- Inspect proven technology, production capacity, staff and orders. Use automation the player actually owns. Present missing research or equipment as a proposed project. Never count future capability as installed.
- During skips, settle only elapsed periods and dated milestones. Orders require delivery and payment terms before cash arrives. Distinguish signed contracts, sales, receivables and cash. If cash runs short, flag runway and pause discretionary purchases under the agreed policy.

**Illustrative cash test** in thousands of pounds. Three 30-day periods assume immediate collection, paid operating costs and no financing or tax due. The numbers test reconciliation and are not guaranteed gameplay outcomes.

| Days | Opening cash | Sales collected | Operating costs | Equipment | Closing cash |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1–30 | 2,000 | 0 | 100 | 75 | 1,825 |
| 31–60 | 1,825 | 260 | 300 | 0 | 1,785 |
| 61–90 | 1,785 | 420 | 365 | 0 | 1,840 |

A single 90-day skip and three equivalent skips should both end at £1.84m. The final period generated £55k of operating surplus while cash fell £160k over the whole quarter. JAX should make that distinction clear. Keep the table in the test plan. The player sees a short brief like this.

> You have £1.84m available. Operations generated £55k in the last 30 days. Demand exceeds capacity. Shall I commit £350k to expansion?

Only show the capacity claim if orders support it. If asked for an estimate, explain the assumptions and uncertainty. The player can answer “Approve it and let the CEO handle future expansions under £500k.” Apply that approval once. If paid immediately, cash becomes £1.49m. Future authority covers expansions strictly below £500k for this company. Test £499,999 and £500,000, insufficient funds, revocation and attempts to split one purchase. A queued project must not increase output until commissioned.

#### B3 what makes delegation worthwhile

Compare identical companies with the same demand and resources. A capable CEO might negotiate better payment terms, an engineer might reduce downtime, and a specialised AI might improve scheduling. Show the actual changed input, resulting benefit and cost for each. A perfect scheduler cannot sell nonexistent stock. Give JAX and custom AI a common permission model and explain who has final authority if both propose the same action. Let the player choose which decisions to delegate and see exceptions without opening a ledger.

For share ownership, cover buying, selling, cost basis, dividends, losses, price freshness and whose cash is used. Include one losing investment. Explain how the engine updates prices during skips without per-company AI calls. Keep detailed calculations available on request.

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

Use this checkpoint at the top of each role document or in a handoff message. A blank entry means unknown. Record design completion separately from implementation and live verification.

```text
Role and item ID
Status (available / in progress / paused / ready for review / blocked)
Branch, source commit and draft link
Completed work and supporting evidence
Open decision or dependency
Next single task and relevant file or test
```

If a task is blocked, record exactly what is missing and continue with a different available item. A resumed agent should check only the relevant changes since the saved commit. Suggested first implementation after owner approval is a single Advisor share order through settlement, skip, reload and undo.
