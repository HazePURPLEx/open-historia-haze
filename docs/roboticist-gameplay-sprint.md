# Roboticist | Gameplay rework assignments for 19 December

Use this as the implementation brief when the owner assigns a role. Base gameplay commit 7e93c58ce03b8ff2fe37d5f55a3c17bbd632b731 on astra-integration. Use the latest London Roboticist 5.4.1 export for authored facts. The original Fate document is obsolete. Keep the engine usable with other scenarios. This plan makes no gameplay changes.

## What success looks like

From an existing save, tell JAX “Put £100,000 into a café in Hackney, keep £25,000 in reserve and let the manager run it.” The player sees what the money bought, who is responsible and what still needs a decision. Skip 90 days. The café has served customers, paid bills and reacted to constraints. A second location is proposed only if justified. “Why didn't we expand?” must be answered from actual demand, cash, permissions and staffing. Repeat with an existing shop, app and robotics company. Each should play differently.

A second test starts with “Find three companies making industrial sensors and compare them.” The player can inspect rivals, buy an eligible stake, approach a private founder or choose to build a competing product. A supplier loss can affect both the player's business and investment. A future newspaper headline cannot.

No credit for an extra tab, a larger hardcoded list, a prompt alone or an isolated calculator. A feature needs a reachable action, a persisted result, a consequence after time passes and a test that would fail without it.

## Dispatch and handoffs

Start around 14:00–15:00 UK when accounts are available. Times below are checkpoints, not a promise of full completion in one session.

| When | Work |
| --- | --- |
| Now | M commits its smallest tested change and pushes its branch. Preserve uncommitted work before any switch. |
| First 20 minutes | Each agent fetches the base, reads AGENTS.md and its role, checks other branch tips and names its files. C and X publish sample input/output fixtures before touching shared callers. |
| 20–90 minutes | C and X each build a complete playable example. A builds against fixtures. M finishes one intervention. I reproduces the original issues in a disposable save. |
| 90–150 minutes | Push a tested commit per role. I assembles a candidate from exact SHAs. Others extend the same mechanics to the second example and fix failures. |
| 150–240 minutes | Test integration, old saves and a fresh start. Publish the candidate SHA, working commands and outstanding limitations. Carry larger features into the next session. |

Use C for the first available Opus, X for a second independent Opus slot if available, A for the Astra returning at 14:00, M for the current Mirror agent, I for the coordinating Astra. With one Opus slot, start C first, then X. A can use the existing two market fixtures until X lands. If an extra worker is available, assign T. Nobody waits for another account to reset.

### Copy this with one role letter

> Implement role [LETTER] in HazePURPLEx/open-historia-haze using docs/roboticist-gameplay-sprint.md on astra-integration. Implementation is authorised for your assigned role. Earlier planning-only instructions are superseded for this task. Read AGENTS.md. Work on the named branch, preserve existing saves and other agents' work. Build your first playable example before the stretch goals. Do not replace the current feature with a disconnected parallel system. Run targeted tests, push working commits early, and return the exact SHA, how to try it, results and the next unfinished step. No merge into shared branches, paid provider calls or private uploads.

### Shared rules

- Start new branches from the latest astra-integration. Resume an existing branch without resetting it. Only I combines branches. Use separate commits for notices and catalogue entries to ease merging. Follow AGENTS.md for player-facing changes.
- Company ID, venture ID and issuer ID are separate. A listing references a company when one exists. Names and tickers are searchable labels. Never use a display name as an ownership key. Store money in minor units in new calculations, converting once at the existing account boundary.
- Proposed common interface for C and X, with separate modules. Each exports a preview, an apply function and a summary reader. Input includes player, campaign generation, effective date, request ID, target ID and typed arguments. Return an updated world plus status, actual movements, reason and next decision. A routes requests through these functions. I connects settlement. UI and Advisor read the same state.
- One writer per effect. Keep existing character accounts, venture settlement, enterprise orders and investor records. No duplicate payroll, valuation, dividends or sales. Old saves load with neutral defaults. Migration must be idempotent. Unknown ownership remains unresolved. No automatic sale or transfer.
- No routine AI calls per firm, day, employee or holding. Batch on relevant dates. Simulate AI capability in the engine. Use a model only for interactions or narrative already requested. Keep ordinary dialogue private and free of side effects.

## C | Companies and autonomous operations | rework-companies

Own src/runtime/ventures.js, company management modules and src/Game/GameUI/ventures.jsx. Read enterprise.js and character.js. Coordinate changes to their shared writers with I.

**First playable result.** Replace the robotics-first entry with one visible Start a business flow above the portfolio. Preserve every original kind. Offer independent ownership or a company account, starting cash, operator and strategy. Existing ventures appear immediately. Attaching an existing café to a company keeps its ID, audience, staff, location, launch date and history. Never infer a transfer of personal cash or historic income.

1. Implement a shared management policy for an existing café and an app first. The café earns from customers served and is constrained by staffing, rent, hours and capacity. The app earns from subscriptions or sales and is constrained by conversion, churn, quality and release cadence. Reuse existing calculations. Manufacturers retain inventory, research and delivery. Add service businesses through contracts and billable staff next.
2. Give the player a choice of conserve cash, grow or delegate. A delegated manager may hire, market or propose expansion within a reserve, spending ceiling, date and permission scope. Respect committed bills and whole-project cost. Revoke future authority without deleting signed commitments. One decision summary should replace routine approvals.
3. Make a CEO change an actual decision, not just a percentage. Demonstrate the same demand shock with a cautious and an ambitious CEO. A specialist AI may reduce measurable waste or improve scheduling at a recorded cost. No automatic bonus for unproven capabilities. Compare against JAX and no manager with identical inputs.
4. Front page shows cash, last-period operating result, change since last period, bottleneck and one recommendation with a reason. Advanced controls remain expandable. A new industry must not require a separate top-level screen.

**Pass.** In a controlled £100k company with £25k protected and £10k committed, a £70k expansion waits. A £60k project fits only if authorised. No double charge after reload. Check a profitable but cash-poor firm, idle demand and insolvency. Verify every original creation option remains reachable.

## X | Investable companies and a simulated market | rework-market

Own new market modules, market components and the market-specific section of enterprise.js. Keep other edits to enterprise.js in a separate commit. Preserve current transactions and existing Northstar, Linden and Orbit holdings.

**First playable result.** Replace the fixed issuer array as the only source of opportunity. Search by company, ticker, sector or location from the existing holdings screen. Support scenario-authored firms, eligible campaign businesses and stable seeded fictional competitors. A scenario containing only two firms must support adding a third through actual gameplay and trading it after reload without editing code.

1. Create a persistent registry with stable IDs, listing and delisting dates, currency, outstanding shares, tradable supply, sector, financial inputs, ownership and provenance. Provide a demonstration universe covering at least six sectors with multiple competitors. Generate once per campaign. Adding companies must be data-driven. An invented name cannot trigger a purchase. Offer research or a private approach when no listing exists.
2. Allow scenario authors to supply real company identities and dated starting data. Label simulated prices and fictional financials clearly. Never present invented prices as historical quotes. No live feed needed. Exclude future listings and unsupported currencies until an exchange rate exists.
3. Replace arbitrary price changes with dated earnings, sector demand, company debt and exposure to committed events plus seeded variation. Show the two biggest drivers in plain language. A supplier disruption affects exposed manufacturers only. Do not let rerolling the same skip change prices or let a future event leak into an early stop.
4. Reconcile enterprise.market, private holdings, legacy Advisor quotes and existing percentage floats through explicit ID mappings. Never merge two holdings merely because names match. Use one quote and one transaction path for the panel and Advisor. Include cost basis, fees, pending orders, available supply and dividends paid once. Show profit separately from deposits.
5. Next milestone after public trading works: negotiated minority stakes, voting rights, board seats and takeover offers. Require willing sellers, funding and a recorded decision. Control does not convert company cash to personal cash. Add constrained JAX mandates with sector limits and a cash floor.

**Pass.** Add a new issuer, buy via chat, sell via UI, skip past a dividend, reload, undo and compare balances. Repeat after an issuer rename. Reproduce the £2,000 to £1,820 losing investment from business.md. Confirm a rejected or stale order moves no cash.

## A | Advisor as the control surface | rework-advisor

Own advisorCommands.js, advisorEmployment.js, Advisor UI and the Advisor request path in Game/AI/main.jsx. Do not write a second financial model.

**First playable result.** The café instruction at the top works from normal conversation. Recognise founding, reserve and delegation as separate operations with dependencies. Resolve “that company” only when an unambiguous recent company ID exists in this campaign. If two firms match, ask one targeted question and hold the original request. A reply must not repeat a successful debit.

- Support “Leave JAX in charge but ask before spending £20k”, “Why did profit fall?”, “Compare these suppliers”, “Buy £2k worth at no more than £12 each” and “Sell half my holding”. For a money budget, calculate whole units including fees. Report unspent cash and exact price. Identify ambiguous accounts before spending.
- Use cheap deterministic parsing for known instructions. For unfamiliar wording reuse the existing generation to suggest structured intents. Validate authority, target, amounts and preconditions locally. A model suggestion alone cannot commit money. Distinguish an explicit order from quoted speech, hypotheticals, third-party requests and withdrawn instructions.
- Show actual results and outstanding decisions. Explain performance from the period ledger. Context follows the active campaign, character and company. Discard delayed callbacks after switching or undo.

**Pass.** “Imagine buying the chain” changes nothing. “Fund the café and hire Maya” can fund once and leave hiring pending. Retrying after her acceptance cannot fund twice. An explicit all-or-nothing request must roll back on failure. A portfolio answer must agree with the UI.

## M | Mirrors and relationship consequences | astra-relationships

Keep the existing branch and any work in progress. Push a tested checkpoint before the account pauses. Own relationship and Mirror modules. Use the latest authored roles and avoid hardcoding scenario names into generic rules.

**First playable result.** Move one Mirror from recommendation to an authorised, dated action. Sophie can arrange a charity demonstration with an existing foundation or propose its creation. Record sponsor, cost, event date, available equipment and return obligation. No reputation gain until the event takes place. Decline, cancellation, leaving and rejoining must work.

Then give Valeria a negotiation that changes a real contract only after acceptance. Give Seraphina an escort assignment that consumes an available team and changes route exposure. Use one lost shipment to compare all three. No duplicate deliveries or invented culprit. Use C's public operations or a pending request until available.

Continue R2 in relationships.md with knowledge scoped to actual witnesses, persistent motivations, visible marks, loyalty, independent decisions and household continuity. Preserve adult eligibility and consent safeguards. A hidden affiliation cannot become public solely through a summary. Confirm one saved encounter increments records once and that switching routes preserves history.

## I | Integration and release | rework-candidate

Own shared scheduling, gameplay.js, order receipts, recordChanges.js, save migration, notices and catalogue reconciliation. Start from the chosen base and merge tested SHAs only. Leave astra-integration and space-layer available for rollback. Do not replace whole files from older branches.

1. Run existing tests before merging. Verify new feature entry points on an old save. Check missing launch options, duplicate CEO payroll and personal versus company balances.
2. Settle to the actual stop. Apply due commitments, deliveries, collections and expenses once. Move company results into valuation before calculating market effects. Define same-day dividend eligibility before applying trades. No unearned information or double counting.
3. Replace turn-wide success as evidence of coverage with per-operation receipts. E7 test: successful trade, recorded meeting and failed appointment. Retry only the unresolved appointment. One failed mandatory operation cancels its atomic group. Reopen, undo and switch campaigns mid-request.
4. Replay a 90-day campaign and equivalent shorter windows with fixed inputs. Compare cash, residuals, inventory, obligations, holdings and known facts. Test stop on day three before a day-thirty completion. Benchmark 1 and 30 companies, 50 and 500 issuers, 7/30/90/365 days. Compare engine latency and model calls separately. No added provider calls for idle settlement.
5. Build and run a browser smoke test. Capture screenshots of start, delegation, investment and results. Report exact branch and SHA, failed or blocked tests, migration limits and rollback. Keep the candidate separate until the owner approves promotion.

## T | Optional independent tester | rework-verification

Own new test fixtures only. Use synthetic data. Compare commits with the original baseline. Try a non-robotics start, a hostile cash-flow shock, an unaffordable trade, simultaneous UI and chat requests, a withdrawn order, no available AI, a lost shipment and an interrupted save. Verify state after undo, not just text. Write one failing test per defect and identify the owning role. Keep private saves and logs off GitHub.

## Definition of a usable first release

The player can find and run an existing non-robotics firm, delegate a consequential decision, invest beyond the starter companies and ask the Advisor why the numbers changed. At least one Mirror can do something measurable. The same world survives a reload. Every unsupported capability is labelled. Each role reports what shipped, what remains and the next exact test. If time runs short, finish the existing playable path before expanding scope.
