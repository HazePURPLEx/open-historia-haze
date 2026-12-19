# rework-delegation: Advisor, AI development and business (handover)

Owner role: **Opus | Advisor and delegation** from [roboticist-gameplay-sprint.md](roboticist-gameplay-sprint.md), sections 1, 7 and 9 (C and X). Branch `rework-delegation`, based on `astra-integration` at `85fa202`.

## What is in it

| Area | Modules | Tests |
| --- | --- | --- |
| 1 Advisor: standing orders | `runtime/advisorLife.js` (plain-English clauses), `runtime/commitments.js` (records, settlement, reports), `runtime/advisorCommands.js` (routing, queries, retries), `GameUI/standingOrders.jsx` (under the calendar) | `runtime/commitments.test.js` |
| 7 AI development | `runtime/ais.js` (specialty, permissions, pause, memory, `researchBoostOf`, `aiDirectorsFor`), `runtime/aiOrders.js`, `runtime/capabilities.js`, `runtime/science.js` (AI and foresight factors), `GameUI/ais.jsx` | `runtime/aiDevelopment.test.js` |
| 9C Companies | `runtime/companyDesk.js`, `GameUI/companyDesk.jsx` (Start a business, company front pages), `runtime/ventures.js` (AI directors in `companyBoost`) | `runtime/companyDesk.test.js`, `GameUI/companyDesk.test.js` |
| 9X Market | `runtime/marketRegistry.js`, `runtime/enterprise.js` (market section only: `listedRecord`, registry pricing and dividends in `settleMarket`, `ensureMarket`, `quoteOf`, `withMarketLines`) | `runtime/marketRegistry.test.js` |

### Player steps

1. Advisor tab, chief thread: *"JAX, keep my evenings free for family, coordinate Sophie's event and let my research team carry on. Only bring me decisions that need me."* Four records are made at once, with no AI call. Skip a month. Schedule tab → **Standing orders** shows the evenings kept, what Sophie booked and when it was held, and what research started. *"What did I miss?"* gives the same with dates and sources.
2. *"Invite Sophie for Friday and remind me an hour before"*, then *"Move it to Saturday"*, *"Cancel it"*. Undo from the reply takes back the invitation, its plan and its reminder together.
3. *"Establish a robotics company, recruit an excellent CEO, continue developing my advanced AI, arrange Sophie's charity event and keep my evenings free for my family. Handle routine decisions yourself."* After a month the company is running, a rated-5 CEO has joined (paid by the company), and the AI development shows progress.
4. Workshop → Your AIs: specialty, permissions, Pause; the research forecast shows the earlier finish date. Chief: *"put Atlas on research"*, *"assign Ledger to Northgate Robotics as its finance specialist"*, *"pause Atlas"*, *"revoke Atlas's trading permission"*.
5. Ventures tab → **+ Start a business** (every venture kind plus the robotics manufacturer). Company cards show cash, last result, change, bottleneck and one recommendation; *Policy and more* sets strategy, protected cash and ceiling. Chief: *"set Aldwych Holdings to delegate with £25k protected and a £60k ceiling"*, *"approve the second line"*.
6. Ventures tab → **Listed companies**: search by name, ticker, sector or city; buy and sell. Chief: *"search the market for robotics"*, *"quote NSTR"*, *"buy 100 Halden Robotics at up to £5"*.

## Shared edits for the integrator

All three are in separate commits labelled **Integration hook**, so they can be taken, moved or rewritten:

- `Game/AI/gameplay.js`, before the schedule block: `settleCommitments`, `settleCompanyPolicies`, `withMarketLines` (each settles its period once, by a key of player, from and to).
- `Game/AI/gameplay.js` skip prompt: `skipCommitmentsBlock` (only while an invitation awaits an answer) and `SKIP_MARKET_RULE` (only where a registry exists).
- `Game/AI/main.jsx` Advisor prompt: `commitmentsBlock` beside the schedule block.

Records live in `world.advisorOrders` (`commitments`, `commitmentLog`, `operations`, `focus`, `settled`, `lastSettlement`, `companyPolicies`, `companySettled`), already an undo section of `recordChanges.js`, so no change to save migration or undo was needed. The market registry lives in `world.ventures.enterprise.registry`, which is created only on first use.

Typed operations for the shared scheduler: `advisorOrders.operations` = `{ id, type: "commitment.<kind>", ref, date, player }`. The ids are stable (`<request id>-<clause index>`), and a retry keeps the id of each step that is not yet done.

The People worker may own Sophie's own initiative. The Advisor's delegated event is a separate record (`domain: "event"`, `assignee.kind: "person"`). Map it to the People worker's event record when theirs lands.

## Known limits

- Model-proposed operations are not validated yet. Only the native parser executes orders. Anything it does not read goes to the model as before, and the model's record lines still apply as they did.
- Invitation answers come only from a `[COMMITMENT] answer` line in a skip or from the player's own button. Nothing invents an answer, so an invitation can lapse as "no reply recorded".
- The legacy Northstar and Linden keep their old seeded prices and flat dividends, so the existing tests and the £1,820 example still hold. Only registry companies use drivers.
- Not done from 9X item 5: negotiated minority stakes, voting rights, board seats, takeovers and constrained JAX mandates.
- Foresight is read from a power's `effects` containing "foresight" or "future knowledge", or from a Core AI on research. The Fate 5.4.1 scenario has neither until the player adds one. The scenario archive was left unchanged.
- `i18nCatalog.test.js` still fails, as it did before this branch, on 282 strings from other work. Everything this branch added is in the catalog.
