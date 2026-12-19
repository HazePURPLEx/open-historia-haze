# Roboticist | Single-person life simulation rework

## Priority order and scope

This replaces the previous business-first dispatch. Follow the owner's ranking below when time or usage is limited. Business remains in scope at nine. Mirrors and timeskips connect the ranked systems. Fate London Roboticist 5.4.1 is the scenario reference. Ignore the obsolete original Fate document. Keep the engine reusable with other scenarios.

**First playable goal.** Tell the Advisor “Keep Friday evenings free for family and remind me about my promise to Sophie.” A real reminder refers to an established promise. If no promise exists, the Advisor asks what was agreed. A conflicting invitation leads to a choice. The calendar, Sophie's own plans and what she actually learns determine the outcome. After a skip the player can ask “Why did she change her mind?” and receive a grounded answer without learning her private thoughts.

## Dispatch for the next working session

| Worker | First assignment | Then |
| --- | --- | --- |
| First available Opus | 1 Advisor, branch rework-advisor | Lead the promise and scheduling example through to a working result |
| Current Mirror Astra | Keep existing work on astra-relationships, push a checkpoint first | 2 Relationships and Mirror behaviour. Own NPC decisions and knowledge |
| Astra returning at 14:00 UK | 3 Adult mechanics, branch rework-intimacy | Own encounter records and appearance context. Coordinate shared household fields with 2 |
| Second Opus if available | 4 Shadow Architect, branch rework-architect | 5 Warlord after the shared knowledge rules are available |
| Coordinating Astra | Integration and independent tests on rework-candidate | Review each pushed SHA and assign the next unclaimed priority |
| Additional capacity | 6 Cults, 7 AI development, 8 Personal life, 9 Business in that order | Take only one unclaimed feature at a time |

If only one Opus is available, finish 1 before assigning it 4. If usage is limited, protect the first three. Do not wait for another account. Use synthetic inputs at an unfinished boundary and declare what remains unwired. Reserve shared file edits for one owner at a time, especially gameplay.js, main.jsx and household.js. Integration owns shared settlement, save migration and conflict resolution. Keep existing gameplay branches intact.

### Copy to each worker with a priority number

> Implement priority [NUMBER] in HazePURPLEx/open-historia-haze. Read docs/roboticist-gameplay-sprint.md on astra-integration and AGENTS.md. This assignment authorises gameplay implementation for that priority, superseding earlier planning-only guidance. Start a separate branch from current astra-integration or resume your existing assigned branch without resetting it. Preserve other agents' changes. Build a reachable player action with a lasting consequence and automated tests. Push the smallest working commit early. Report its SHA, what the player can try, what actually passed and the next unfinished step. No merges into shared branches, paid calls or private uploads.

### Three-to-four-hour working window

- First 20 minutes. Check branch tips and existing saves, claim a role, agree on who writes each record and capture a failing example.
- By 90 minutes. Push one working path. Demonstrate the before and after state through the existing game interface.
- By 150 minutes. Test an alternative decision, an interrupted skip, a reload and duplicate delivery. Integrator starts combining exact SHAs.
- Remaining time. Run the shared scenario below, address failures and leave an honest handover. This is a checkpoint for playable progress, not a deadline for all nine systems.

## 1. Advisor | Make ordinary language useful

Start with advisorCommands.js, advisorMemory.js, main.jsx and the Advisor screen. Support making, changing, cancelling and recalling commitments, resolving names and following up across turns. Use one shared calendar and one record of each promise. Keep a distinction between a reminder, an invitation that awaits an answer and an accepted commitment.

- “Imagine moving in with Sophie” is discussion. No household change, order or skip event.
- “Invite Sophie for Friday and remind me an hour before” creates an invitation and a linked reminder. She may decline. Do not invent her acceptance.
- “Move it to Saturday” resolves the prior invitation in the current campaign, checks availability and asks for clarification only if ambiguous. Update the original reminder. A changed invitation needs a fresh response.
- “What did I miss?” reports actual missed plans and visible consequences. Cite the date and source in the response. Do not expose private motives or turn chat into world history.

Use native handlers for clear orders and queries. If interpretation needs the model, reuse the existing reply, validate proposed operations and never treat quoted speech as authority. Recheck campaign, actor, turn and target before writing. If the invite succeeds but the reminder fails, retry only the reminder. Undo restores both. Test two similarly named people, a campaign switch and a request withdrawn before execution.

## 2. Relationships | NPCs have their own plans

Give recurring people a small set of authored or evidenced goals, boundaries, commitments, obligations and dated memories. Use existing circle, people, household and Mirror records. Distinguish trust, affection, loyalty and availability. One score cannot substitute for all four. Track what happened, who witnessed it and how each person interpreted it.

First build an invitation that an NPC can accept, decline or counteroffer because of a real conflict. Have one NPC reschedule while another prioritises work. A broken promise can cost trust when the person knows about it. A repair takes a specific later action. A skipped week cannot charge the same disappointment seven times. Keep their private reasoning out of the Advisor unless disclosed.

## 3. Adult mechanics | Continuity and individuality

Keep adult eligibility, consent and boundaries explicit. Unknown age or refusal stops intimate progression. Personal preferences, confidence, familiarity, attraction, physique, established skills and comfort influence individual reactions. Avoid automatic agreement, identical responses or escalating stats from discussion.

First build observation and memory. A visible tattoo or piercing can draw attention, a covered one cannot be newly observed, and a prior observer remembers it without repeating the introduction. Separate seeing a name from knowing its meaning. Keep private relationship history, affairs, family and pregnancy records consistent. Record each confirmed encounter once by source and participant. Test two distinct encounters on one day, a failed recap, reload, replay and undo. Family records remain separate from adult scenes.

## 4. Shadow Architect | Secrecy has consequences

Create a private network of adult allies with independent public identities, loyalties and obligations. A favour requires access, availability and a reason to cooperate. Evidence, suspicion and confirmed knowledge are different states. A witness can share an observation without knowing the whole network. Private parentage and publicly understood family roles remain separate.

First build a confidential request to Valeria. She can accept, refuse or offer another contact. Record the obligation, who knows and what evidence remains. Compare a discreet approach with a public one. A third party cannot discover the network from the player's private conversation alone. Rejoining cannot reset debts or reveal unrelated secrets.

## 5. Warlord | Power, reputation and risk

Track respect, fear and genuine loyalty separately. Rivals remember concessions, broken agreements and challenges. Adult relationships retain independent choices. Seraphina can suggest an aggressive course while actual orders remain the player's decision.

First build an escort order that reserves a named team, incurs a real cost and leaves another route uncovered. Compare negotiation, escort and ignoring the threat. Resolve at the correct date, release resources once and write the outcome to the existing ledger. A rival cannot retaliate over an event they could not know about.

## 6. Cults | Organisations with internal politics

Give groups named officers, duties, member motives, a shared objective and a succession rule. Members can disagree, leave, organise meetings or challenge leadership. Membership does not imply intimacy or unlimited loyalty.

First build a delegated meeting. Attendance depends on commitments and travel. A neglected officer may propose a different leader. Responding, delegating or ignoring it changes cohesion and future participation. No repeated recruitment or duplicate departures on replay.

## 7. AI development | Build a capable autonomous assistant

Keep JAX distinct from custom systems. Model specialist knowledge, compute, tools, memory access, permitted tasks, operating costs and revocable authority. Unlock capabilities through actual research, builds and testing. Do not simulate intelligence by adding provider calls per assistant per day.

First compare JAX and a research specialist on the same project. Show the bottleneck, progress, resource cost and uncertainty. A specialist without lab access can advise but cannot complete a physical experiment. Revocation during a skip stops later work. No parallel credit for the same milestone.

## 8. Personal life | Time, home and identity

Use one calendar for home, family, friendships, work, research, travel, rest and hobbies. Give homes, possessions, visible appearance and routines concrete effects on availability, privacy and opportunities. Routine administration can be delegated. Surface exceptions and choices rather than repeated daily chores.

First build the Friday family routine. A late trip conflicts with it. Keep the promise, ask to reschedule or delegate the trip. Show the effect on rest, the household and the missed opportunity. Skip a month without generating thirty repetitive notices. Verify home changes and wardrobe choices affect later interactions only where relevant.

## 9. Business | All industries and investment

Keep the existing company and market assignments below as two parts of priority nine. Business shares the same time, permissions, relationships and resources as the rest of the game. Preserve the existing robotics workflow and every original venture type. No separate business-only milestone can substitute for the first eight priorities.

### C | Companies and autonomous operations | rework-companies

Own src/runtime/ventures.js, company management modules and src/Game/GameUI/ventures.jsx. Read enterprise.js and character.js. Coordinate changes to their shared writers with I.

**First playable result.** Replace the robotics-first entry with one visible Start a business flow above the portfolio. Preserve every original kind. Offer independent ownership or a company account, starting cash, operator and strategy. Existing ventures appear immediately. Attaching an existing café to a company keeps its ID, audience, staff, location, launch date and history. Never infer a transfer of personal cash or historic income.

1. Implement a shared management policy for an existing café and an app first. The café earns from customers served and is constrained by staffing, rent, hours and capacity. The app earns from subscriptions or sales and is constrained by conversion, churn, quality and release cadence. Reuse existing calculations. Manufacturers retain inventory, research and delivery. Add service businesses through contracts and billable staff next.
2. Give the player a choice of conserve cash, grow or delegate. A delegated manager may hire, market or propose expansion within a reserve, spending ceiling, date and permission scope. Respect committed bills and whole-project cost. Revoke future authority without deleting signed commitments. One decision summary should replace routine approvals.
3. Make a CEO change an actual decision, not just a percentage. Demonstrate the same demand shock with a cautious and an ambitious CEO. A specialist AI may reduce measurable waste or improve scheduling at a recorded cost. No automatic bonus for unproven capabilities. Compare against JAX and no manager with identical inputs.
4. Front page shows cash, last-period operating result, change since last period, bottleneck and one recommendation with a reason. Advanced controls remain expandable. A new industry must not require a separate top-level screen.

**Pass.** In a controlled £100k company with £25k protected and £10k committed, a £70k expansion waits. A £60k project fits only if authorised. No double charge after reload. Check a profitable but cash-poor firm, idle demand and insolvency. Verify every original creation option remains reachable.

### X | Investable companies and a simulated market | rework-market

Own new market modules, market components and the market-specific section of enterprise.js. Keep other edits to enterprise.js in a separate commit. Preserve current transactions and existing Northstar, Linden and Orbit holdings.

**First playable result.** Replace the fixed issuer array as the only source of opportunity. Search by company, ticker, sector or location from the existing holdings screen. Support scenario-authored firms, eligible campaign businesses and stable seeded fictional competitors. A scenario containing only two firms must support adding a third through actual gameplay and trading it after reload without editing code.

1. Create a persistent registry with stable IDs, listing and delisting dates, currency, outstanding shares, tradable supply, sector, financial inputs, ownership and provenance. Provide a demonstration universe covering at least six sectors with multiple competitors. Generate once per campaign. Adding companies must be data-driven. An invented name cannot trigger a purchase. Offer research or a private approach when no listing exists.
2. Allow scenario authors to supply real company identities and dated starting data. Label simulated prices and fictional financials clearly. Never present invented prices as historical quotes. No live feed needed. Exclude future listings and unsupported currencies until an exchange rate exists.
3. Replace arbitrary price changes with dated earnings, sector demand, company debt and exposure to committed events plus seeded variation. Show the two biggest drivers in plain language. A supplier disruption affects exposed manufacturers only. Do not let rerolling the same skip change prices or let a future event leak into an early stop.
4. Reconcile enterprise.market, private holdings, legacy Advisor quotes and existing percentage floats through explicit ID mappings. Never merge two holdings merely because names match. Use one quote and one transaction path for the panel and Advisor. Include cost basis, fees, pending orders, available supply and dividends paid once. Show profit separately from deposits.
5. Next milestone after public trading works: negotiated minority stakes, voting rights, board seats and takeover offers. Require willing sellers, funding and a recorded decision. Control does not convert company cash to personal cash. Add constrained JAX mandates with sector limits and a cash floor.

**Pass.** Add a new issuer, buy via chat, sell via UI, skip past a dividend, reload, undo and compare balances. Repeat after an issuer rename. Reproduce the £2,000 to £1,820 losing investment from business.md. Confirm a rejected or stale order moves no cash.


## Cross-system acceptance test

Use a disposable save. Begin with a known promise, an NPC with a conflicting plan, an available AI and one hidden affiliation. Compare silence, hypothetical conversation and an explicit instruction. Advance to the next meaningful event, then through a month. Check the calendar, visible explanation, private knowledge, resources and relationship records. Reopen, undo and replay. Each real effect applies exactly once. Branch into an alternative choice and verify an observable difference.

The three Mirrors belong across these systems. Sophie can organise a funded public event with a private motive, Valeria can negotiate a confidential favour, and Seraphina can allocate actual protection. Keep existing work on astra-relationships. No automatic acceptance, spending or duplicate benefits on returning.

## I | Integration and release | rework-candidate

Own shared scheduling, gameplay.js, order receipts, recordChanges.js, save migration, notices and catalogue reconciliation. Prioritise the shared personal scenario before economic stress tests. Start from the chosen base and merge tested SHAs only. Leave astra-integration and space-layer available for rollback. Do not replace whole files from older branches.

1. Run existing tests before merging. Verify new feature entry points on an old save. Check missing launch options, duplicate CEO payroll and personal versus company balances.
2. Settle to the actual stop. Apply due commitments, deliveries, collections and expenses once. Move company results into valuation before calculating market effects. Define same-day dividend eligibility before applying trades. No unearned information or double counting.
3. Replace turn-wide success as evidence of coverage with per-operation receipts. E7 test: successful trade, recorded meeting and failed appointment. Retry only the unresolved appointment. One failed mandatory operation cancels its atomic group. Reopen, undo and switch campaigns mid-request.
4. Replay a 90-day campaign and equivalent shorter windows with fixed inputs. Compare cash, residuals, inventory, obligations, holdings and known facts. Test stop on day three before a day-thirty completion. Benchmark 1 and 30 companies, 50 and 500 issuers, 7/30/90/365 days. Compare engine latency and model calls separately. No added provider calls for idle settlement.
5. Build and run a browser smoke test. Capture screenshots of start, delegation, investment and results. Report exact branch and SHA, failed or blocked tests, migration limits and rollback. Keep the candidate separate until the owner approves promotion.

## T | Optional independent tester | rework-verification

Own new test fixtures only. Use synthetic data. Compare commits with the original baseline. Try a non-robotics start, a hostile cash-flow shock, an unaffordable trade, simultaneous UI and chat requests, a withdrawn order, no available AI, a lost shipment and an interrupted save. Verify state after undo, not just text. Write one failing test per defect and identify the owning role. Keep private saves and logs off GitHub.

