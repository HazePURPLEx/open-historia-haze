# Roboticist | Single-person life simulation rework

The shared [Fate London Roboticist 5.4.1 scenario](../scenarios/Fate-London-Roboticist-5.4.1-Scenario.zip) is an intact scenario import. Read scenario.json inside the ZIP for the starting world. Use the active campaign for subsequent facts and the chosen player name. Keep the archive unchanged.

## Priority order and scope

This replaces the previous business-first dispatch. Follow the owner's ranking below when time or usage is limited. Business remains in scope at nine. Mirrors and timeskips connect the ranked systems. Fate London Roboticist 5.4.1 is the scenario reference. Ignore the obsolete original Fate document. Keep the engine reusable with other scenarios.

## Owner direction | Power fantasy first

The player character is a time traveller with practically unlimited power. His extraordinary advantages are intentional. This direction takes precedence over balancing suggestions in older design documents, including the assignments below. Keep the advantage through the engine, Advisor, NPC reactions and timeskips. Preserve the rules of other scenarios.

Use the player character’s name from the active save for display and their stable ID for game logic. No ability or storyline depends on a particular name.

Read the active Roboticist save for his established powers, knowledge, allies and AI permissions. Apply relevant capabilities before calculating effort, travel, duration, risk or cost. If a capability already solves the problem, let it succeed. Known future developments can provide a head start. Distinguish his remembered history from what has happened in this timeline and from what other people know. Never silently grant an unrelated ability or assume he wants to change history.

Ordinary success can be effortless. Show depth through scale, freedom, distinctive reactions, opportunities and what he builds over time. No automatic balancing rival, suspicion meter, loyalty decay, scandal, exhaustion, artificial cooldown, resource drain or invented collateral damage for using power. Do not seed major setbacks to make a quiet skip interesting. Reserve serious complications for an authored event, a direction the player invites or an unavoidable established fact after accounting for his abilities. Keep ordinary friction minor and let authorised allies resolve it. Preserve NPC individuality, adult consent, private knowledge and accurate records.

**First playable goal.** “JAX, keep my evenings free for family, coordinate Sophie's event and let my research team carry on. Only bring me decisions that need me.” After a month show which commitments were kept, what Sophie organised and which milestones were reached. Routine work should proceed in parallel where capabilities allow. No contrived crisis, forced sacrifice or repeated confirmations.

## Three worker dispatch

This assignment replaces older branch and staffing suggestions below. Read AGENTS.md and the owner direction above. Implement gameplay and automated tests on your own branch. Use Fate London Roboticist 5.4.1. No paid calls, private uploads or merges to shared branches. Never reset existing work. Push a playable checkpoint before starting the next feature. Report exact SHA, player steps, state changes, tests run and any missing integration.

### Astra Medium 1 | People

Resume astra-relationships. Preserve and checkpoint any Mirror work first. Own 2 Relationships, 3 Adult mechanics and 8 Personal life in that order. Own NPC choices, individual knowledge, household and encounter records, appearance and Mirror personalities. First let Sophie independently organise a foundation event and remember the player's response after reload. Then implement persistent adult preferences and reactions with consent, and household routines that respect protected family time. Expose commitments to the common calendar without maintaining a second calendar. Supply Mirror decisions to the paths worker, who owns their organisational effects.

### Astra Medium 2 | Paths

Use rework-paths from astra-integration. Own 4 Shadow Architect, 5 Warlord and 6 Cults. First give Valeria a confidential assignment that establishes lasting access visible only to informed people. Then let Seraphina delegate protection that deters a threat and let a cult chapter carry out a standing instruction independently. Own network, command and chapter state and effects. Consume the people worker's knowledge and Mirror records, using fixtures until available. No automatic exposure or rebellion.

### Opus | Advisor and delegation

Use rework-delegation from astra-integration. Own 1 Advisor, 7 AI development and 9 Business including both C and X below. First implement the JAX request above through Advisor, including amendment, cancellation and recall. Separate ordinary conversation from instructions. Emit typed operations with stable IDs for the shared scheduler. Then let a player-developed AI unlock real delegation and run a company under a standing policy. Preserve all venture starts and existing holdings. Complete company and market work in separate commits as capacity allows. Test with a mock provider.

### Integration | Coordinating Astra

Use rework-candidate. Own main.jsx, gameplay.js, shared scheduling, settlement, receipts, save migration, undo, shared UI wiring and cross-system tests. Workers own domain modules, feature components and tests. If a shared edit is needed, supply a separate proposed patch with the hook and test fixture. Identify any blocked player entry point explicitly. Integration checks one month of protected family evenings, Sophie's event and research in parallel, then repeats with an early stop, retry, reload and undo. Compare actual records and provider calls. Keep space-layer untouched pending approval.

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

First build NPC initiative. A close partner who remembers his interests arranges a surprise. Another brings a personal ambition to him because she trusts him. Let established devotion and familiarity change what people volunteer to do. Time apart alone cannot erase loyalty. An invitation can be accepted, declined or rescheduled without a relationship penalty.

## 3. Adult mechanics | Continuity and individuality

Keep adult eligibility, consent and boundaries explicit. Unknown age or refusal stops intimate progression. Personal preferences, confidence, familiarity, attraction, physique, established skills and comfort influence individual reactions. Avoid automatic agreement, identical responses or escalating stats from discussion.

Apply the player character's exceptional attractiveness, physique and established intimate skill to individual adult reactions, positive memories and rapport. Do not cap him at ordinary levels or introduce a compensating drawback. First build observation and memory. A visible tattoo or piercing can draw attention, a covered one cannot be newly observed, and a prior observer remembers it without repeating the introduction. Separate seeing a name from knowing its meaning. Keep private relationship history, affairs, family and pregnancy records consistent. Record each confirmed encounter once by source and participant. Test two distinct encounters on one day, a failed recap, reload, replay and undo. Family records remain separate from adult scenes.

## 4. Shadow Architect | Quiet influence

Build a network of adult allies with independent public lives and private loyalties. Established secrecy and protection work. A secret stays private unless a specific person learns it through a credible event. Separate private parentage and public family roles.

Give Valeria a confidential objective. Let her use established contacts and delegated resources, build lasting access and return with concrete opportunities. Verify that a second request benefits from the network she built. No automatic exposure roll, debt or betrayal.

## 5. Warlord | Overwhelming presence and command

Reputation can settle a confrontation before it starts. People may seek his protection, offer allegiance or stand down. Let Seraphina be bold and distinctive. Preserve individual choices and the player's authority over escalation.

First demonstrate deterrence. With overwhelming protection already present, a routine escort succeeds without creating a new vulnerability elsewhere. Show what Seraphina secured and how the opposing party reacted. Do not manufacture a stronger enemy to cancel the player's advantage.

## 6. Cults | Organisations with internal politics

Give groups named officers, duties, member motives and shared objectives. Established devotion creates initiative and continuity. Membership alone does not imply intimacy.

First build a delegated gathering. An officer organises it, recruits through actual contacts and advances an agreed goal without supervision. Show persistent progress after a long absence. No automatic rebellion, neglect punishment or repeated recruitment on replay.

## 7. AI development | Build a capable autonomous assistant

Give JAX and custom AIs distinct specialties, tool access, memory and revocable permissions. Advanced AI can remove routine management, solve problems in parallel and dramatically accelerate research. Use existing automation and actual resources. Do not invent bottlenecks or add provider calls per AI per day.

Compare ordinary research with future knowledge plus an advanced AI. Skip already understood steps and accelerate the remaining work where supported. Show the earlier completion date and usable result. Stop delegated work on revocation and never grant a milestone twice.

## 8. Personal life | Time, home and identity

Use one calendar for home, family, friendships, work, research, travel, rest and hobbies. Give homes, possessions, visible appearance and routines concrete effects on availability, privacy and opportunities. Routine administration can be delegated. Surface exceptions and choices rather than repeated daily chores.

Build an evening routine that stays protected while delegated work progresses. Give the player time to enjoy homes, hobbies, travel, appearance, family and friendships. Let others plan things for him. A month can pass happily without compulsory alerts or chores.

## 9. Business | All industries and investment

Apply his future knowledge, inventions and advanced AI to competition, timing, costs and opportunities. Financial stress tests are synthetic edge cases, never mandatory story events. Keep the existing company and market assignments below as two parts of priority nine. Business shares the same time, permissions, relationships and resources as the rest of the game. Preserve the existing robotics workflow and every original venture type. No separate business-only milestone can substitute for the first eight priorities.

### C | Companies and autonomous operations | rework-delegation

Own src/runtime/ventures.js, company management modules and src/Game/GameUI/ventures.jsx. Read enterprise.js and character.js. Coordinate changes to their shared writers with I.

**First playable result.** Replace the robotics-first entry with one visible Start a business flow above the portfolio. Preserve every original kind. Offer independent ownership or a company account, starting cash, operator and strategy. Existing ventures appear immediately. Attaching an existing café to a company keeps its ID, audience, staff, location, launch date and history. Never infer a transfer of personal cash or historic income.

1. Implement a shared management policy for an existing café and an app first. The café earns from customers served and is constrained by staffing, rent, hours and capacity. The app earns from subscriptions or sales and is constrained by conversion, churn, quality and release cadence. Reuse existing calculations. Manufacturers retain inventory, research and delivery. Add service businesses through contracts and billable staff next.
2. Give the player a choice of conserve cash, grow or delegate. A delegated manager may hire, market or propose expansion within a reserve, spending ceiling, date and permission scope. Respect committed bills and whole-project cost. Revoke future authority without deleting signed commitments. One decision summary should replace routine approvals.
3. Make a CEO change an actual decision, not just a percentage. Demonstrate the same demand shock with a cautious and an ambitious CEO. A specialist AI may reduce measurable waste or improve scheduling at a recorded cost. No automatic bonus for unproven capabilities. Compare against JAX and no manager with identical inputs.
4. Front page shows cash, last-period operating result, change since last period, bottleneck and one recommendation with a reason. Advanced controls remain expandable. A new industry must not require a separate top-level screen.

**Pass.** In a controlled £100k company with £25k protected and £10k committed, a £70k expansion waits. A £60k project fits only if authorised. No double charge after reload. Check a profitable but cash-poor firm, idle demand and insolvency. Verify every original creation option remains reachable.

### X | Investable companies and a simulated market | rework-delegation

Own new market modules, market components and the market-specific section of enterprise.js. Keep other edits to enterprise.js in a separate commit. Preserve current transactions and existing Northstar, Linden and Orbit holdings.

**First playable result.** Replace the fixed issuer array as the only source of opportunity. Search by company, ticker, sector or location from the existing holdings screen. Support scenario-authored firms, eligible campaign businesses and stable seeded fictional competitors. A scenario containing only two firms must support adding a third through actual gameplay and trading it after reload without editing code.

1. Create a persistent registry with stable IDs, listing and delisting dates, currency, outstanding shares, tradable supply, sector, financial inputs, ownership and provenance. Provide a demonstration universe covering at least six sectors with multiple competitors. Generate once per campaign. Adding companies must be data-driven. An invented name cannot trigger a purchase. Offer research or a private approach when no listing exists.
2. Allow scenario authors to supply real company identities and dated starting data. Label simulated prices and fictional financials clearly. Never present invented prices as historical quotes. No live feed needed. Exclude future listings and unsupported currencies until an exchange rate exists.
3. Replace arbitrary price changes with dated earnings, sector demand, company debt and exposure to committed events plus seeded variation. Show the two biggest drivers in plain language. A supplier disruption affects exposed manufacturers only. Do not let rerolling the same skip change prices or let a future event leak into an early stop.
4. Reconcile enterprise.market, private holdings, legacy Advisor quotes and existing percentage floats through explicit ID mappings. Never merge two holdings merely because names match. Use one quote and one transaction path for the panel and Advisor. Include cost basis, fees, pending orders, available supply and dividends paid once. Show profit separately from deposits.
5. Next milestone after public trading works: negotiated minority stakes, voting rights, board seats and takeover offers. Require willing sellers, funding and a recorded decision. Control does not convert company cash to personal cash. Add constrained JAX mandates with sector limits and a cash floor.

**Pass.** Add a new issuer, buy via chat, sell via UI, skip past a dividend, reload, undo and compare balances. Repeat after an issuer rename. Reproduce the £2,000 to £1,820 losing investment from business.md. Confirm a rejected or stale order moves no cash.


## Cross-system acceptance test

Run the same month twice in disposable saves, once with ordinary capabilities and once with the player character's established advantages. Record concrete differences in time, options, completed work, NPC initiative and interruptions. Fail the test if only the prose changes or an invented penalty cancels the advantage. Verify a quiet month can stay quiet. Reopen, undo and replay without duplicate effects.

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

