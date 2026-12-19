# rework-delegation: Advisor, AI development and business (handover)

Owner role: **Opus | Advisor and delegation** from [roboticist-gameplay-sprint.md](roboticist-gameplay-sprint.md), sections 1, 7 and 9 (C and X). Branch `rework-delegation`, based on `astra-integration` at `85fa202`.

## What is in it

| Area | Modules | Tests |
| --- | --- | --- |
| 1 Advisor: standing orders | `runtime/advisorLife.js` (plain-English clauses), `runtime/commitments.js` (records, settlement, reports), `runtime/advisorCommands.js` (routing, queries, retries), `GameUI/standingOrders.jsx` (under the calendar) | `runtime/commitments.test.js` |
| 7 AI development | `runtime/ais.js` (specialty, permissions, pause, memory, `researchBoostOf`, `aiDirectorsFor`), `runtime/aiOrders.js`, `runtime/capabilities.js`, `runtime/science.js` (AI and foresight factors), `GameUI/ais.jsx` | `runtime/aiDevelopment.test.js` |
| 9C Companies | `runtime/companyDesk.js`, `GameUI/companyDesk.jsx` (Start a business, company front pages), `runtime/ventures.js` (AI directors in `companyBoost`) | `runtime/companyDesk.test.js`, `GameUI/companyDesk.test.js` |
| 9X Market | `runtime/marketRegistry.js`, `runtime/enterprise.js` (market section only: `listedRecord`, registry pricing and dividends in `settleMarket`, `ensureMarket`, `quoteOf`, `withMarketLines`) | `runtime/marketRegistry.test.js` |
| 9X.5 Investing | `runtime/enterprise.js` (stake, board, takeover, mandate commands; `runMandates` and `settleAcquisitions` inside `settleEnterprise`; `portfolioReport`, `mandateReturn`) | `runtime/investments.test.js` |
| Advisor reliability | `runtime/advisorProposals.js`, `Game/AI/householdFiling.js` (vetting when given `asked`), `advisorCommands.js` (`applyOrderLines`, "do it") | `runtime/advisorProposals.test.js`, `Game/AI/householdFilingProposals.test.js` |
| Future knowledge | `runtime/foresight.js` (read from the scenario's own rules), used by `ais.js`, `science.js`, `capabilities.js`, `companyDesk.js`, `marketRegistry.js`, `enterprise.js` | `runtime/foresight.test.js` |
| Invitation answers | `runtime/commitments.js` (`inviteResponse`, `answered`, `withSuggestionAccepted`) | `runtime/commitments.test.js` |

### Player steps

1. Advisor tab, chief thread: *"JAX, keep my evenings free for family, coordinate Sophie's event and let my research team carry on. Only bring me decisions that need me."* Four records are made at once, with no AI call. Skip a month. Schedule tab → **Standing orders** shows the evenings kept, what Sophie booked and when it was held, and what research started. *"What did I miss?"* gives the same with dates and sources.
2. *"Invite Sophie for Friday and remind me an hour before"*, then *"Move it to Saturday"*, *"Cancel it"*. Undo from the reply takes back the invitation, its plan and its reminder together.
3. *"Establish a robotics company, recruit an excellent CEO, continue developing my advanced AI, arrange Sophie's charity event and keep my evenings free for my family. Handle routine decisions yourself."* After a month the company is running, a rated-5 CEO has joined (paid by the company), and the AI development shows progress.
4. Workshop → Your AIs: specialty, permissions, Pause; the research forecast shows the earlier finish date. Chief: *"put Atlas on research"*, *"assign Ledger to Northgate Robotics as its finance specialist"*, *"pause Atlas"*, *"revoke Atlas's trading permission"*.
5. Ventures tab → **+ Start a business** (every venture kind plus the robotics manufacturer). Company cards show cash, last result, change, bottleneck and one recommendation; *Policy and more* sets strategy, protected cash and ceiling. Chief: *"set Aldwych Holdings to delegate with £25k protected and a £60k ceiling"*, *"approve the second line"*.
6. Ventures tab → **Listed companies**: search by name, ticker, sector or city; buy and sell. Chief: *"search the market for robotics"*, *"quote NSTR"*, *"buy 100 Halden Robotics at up to £5"*.

7. Invite someone: the answer arrives with the invitation, from her records (closeness, whether she is free, what she likes). A busy person suggests another time; with routine decisions handed over, the chief agrees for him.
8. *"Imagine starting a robotics company"*: the chief may describe it, but its lasting changes are held. *"Do it"* files them. Model `[ORDER]` lines run only through the game's parser.
9. Investing: *"buy a 15% stake in Automata Systems"*, *"set Automata Systems's dividend to 70%"*, *"take over Automata Systems at a 30% premium"*, *"give JAX a £50k trading mandate in robotics and energy, keeping £10k in my account"*, *"what will do well?"*. The same controls are on the Ventures tab.

Screenshots (rendered from a simulated month): `docs/screenshots/rework-delegation/standing.png`, `companies.png`, `ais.png`.

## Stress test (1, 3, 6 and 12 months)

`node scripts/stress/delegationStress.mjs [--issuers 500]` runs a delegated campaign for 1, 3, 6 and 12 months. Each length runs twice: month by month, and as one skip. It uses the time skip's settlement order: standing orders, company managers, ventures, research, then the market. It checks for duplicates (periods, businesses, CEOs, developed AIs, mandate positions, dividends). It checks that his cash matches his trades and dividends to the penny. It also checks that automation is working and that nothing stands still that should move. `src/runtime/delegationStress.test.js` runs the same checks in the suite.

Fixed from the runs:
- A business started from Start a business served its customers for nothing. Its kind's usual prices and staffing were never filled in.
- A new site the manager approved was paid twice: by the company when approved, and by the business when it opened.
- Research carried on found one thing per skip and then idled. It now starts the next technology from the day the last one is found, inside the same skip. A project already moved is never moved twice.
- A trading mandate traded once in a year-long skip. It now looks again every quarter. The market settles up to each look, so dividends go to the shares held on their day.
- A full place in a long skip opened one site and then stood still. Its manager now plans a site for each quarter of the period, each within the ceiling and together within the money that may be spent.
- Generated names could collide and drop a company from a sector. Every sector now gets all its companies.

Timings with 500 extra listed companies: a 12-month campaign settles in about 0.7 s month by month (market about 30 ms a month) and 0.5 s in one skip, most of it creating the 500 companies. No model calls.

## Shared edits for the integrator

All three are in separate commits labelled **Integration hook**, so they can be taken, moved or rewritten:

- `Game/AI/gameplay.js`, before the schedule block: `settleCommitments`, `settleCompanyPolicies`, `withMarketLines` (each settles its period once, by a key of player, from and to).
- `Game/AI/gameplay.js` skip prompt: `skipCommitmentsBlock` (only while an invitation awaits an answer) and `SKIP_MARKET_RULE` (only where a registry exists).
- `Game/AI/main.jsx` Advisor prompt: `commitmentsBlock` beside the schedule block.

- `Game/AI/main.jsx`, proposed only, **not applied**: [integration/advisor-proposals-main.patch](integration/advisor-proposals-main.patch) passes the player's question to `fileRecordLines`, so the automatic record check vets a reply against what he asked. Every other Advisor reply filer should pass `asked` to `fileHouseholdReply` in the same way. Without it, filing behaves as before.
- Mandates and earnings from acquired companies run inside `settleEnterprise`, which the skip already calls through `settleInvestors`. They need no new hook.

Records live in `world.advisorOrders` (`commitments`, `commitmentLog`, `operations`, `focus`, `settled`, `lastSettlement`, `companyPolicies`, `companySettled`), already an undo section of `recordChanges.js`, so no change to save migration or undo was needed. The market registry lives in `world.ventures.enterprise.registry`, which is created only on first use.

Typed operations for the shared scheduler: `advisorOrders.operations` = `{ id, type: "commitment.<kind>", ref, date, player }`. The ids are stable (`<request id>-<clause index>`), and a retry keeps the id of each step that is not yet done.

The People worker may own Sophie's own initiative. The Advisor's delegated event is a separate record (`domain: "event"`, `assignee.kind: "person"`). Map it to the People worker's event record when theirs lands.

## Known limits

- Vetting applies only where a caller passes the player's message (`asked`). Applying the main.jsx patch covers the automatic record check. Lines the player ticks himself are trusted, as before.
- Invitation answers read the household, Mirror and circle records. When the People worker's NPC availability and preference records land, `inviteResponse` should read them. Story `[COMMITMENT]` lines still override an answer.
- The legacy Northstar and Linden keep their old prices and flat dividends, so the £1,820 example still holds. Stakes, takeovers and mandates use registry companies only.
- Stakes and mandates are held personally. A company can fund a takeover, and the acquired company is then that company's.
- Registries stored before the 12-sector change keep their 8×3 universe. There is no migration, as you asked. New campaigns get 12×4.
- An AI with the trading job earns its usual trading takings at each skip and can also run a mandate. The two are separate and both are kept.
- Sophie's shared event reconciliation is left to the integrator, as asked.
- `i18nCatalog.test.js` still fails on strings from other work that were missing before this branch. Everything this branch added is in the catalog.
