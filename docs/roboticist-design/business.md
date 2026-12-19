# Business | B1–B3
Design ready for independent tests. Source 54cfec19 on space-layer. [Shared brief](../roboticist-rework.md). London Roboticist 5.4.1 is the scenario baseline. The examples below are synthetic. No game changes.

## B1 | From the player's instruction to the first sale

“JAX, start a commercial robotics firm with £2m, recruit an exceptional CEO and automate production.” Show one progress card. First report what happened, then what is waiting and why. The player can leave the company alone until a decision exceeds delegated authority.

| Step | Current engine evidence | Proposed behaviour |
|---|---|---|
| Funding | runtime/character.js under src handles business add, business money, business pay, companyAccountOf and personal delta. venturesRun.test.js covers company balances. | Identify the founder and unique firm. Validate cleared personal funds before posting both sides of a £2m transfer together. Failure leaves neither an orphan account nor a debit. Retried instructions reuse the original result. |
| Hiring | ventures.js companyBoost reads paid directors and requires a company account. | Start a search, report an actual candidate, salary and earliest start. Ask only for missing authority. No bonus before acceptance and start. Pay director salary through existing settlement once. |
| Prototype | ventures.js applyVentureOps, withLaunch and fileVentureReply distinguish building and launched. | Link R&D to a recorded project. Prototype testing allows feedback only. Retain the player's launch authority, including during automatic checks. |
| First order | businessTrade prices served demand, limits capacity and calculates costs. | Use general business for immediate orders. For manufactured units require commissioned capacity, materials and delivery. Keep contracts, deliveries and cash collection distinct. Never count a contract again as audience sales. |
| Settlement | Game/AI/gameplay.js calls settleCharacterPeriod, then settleVentures and posts via withMoneyIn and withMoneyOut. | A company's recurring income cannot include the same product's takings. Post only confirmed movements. Unexpected short payment leaves a named liability or cancels an optional purchase. No free equipment. |

For example, signing an order for three £10k units creates no cash. Delivering two on 30-day credit creates £20k receivable and leaves one open. Collection moves £20k from receivable to cash. A skip stopping before delivery shows only the order. Persist each milestone against a stable order ID. Legacy instant-sale ventures keep existing behaviour.

Progress comes from evidence. A working prototype unlocks a pilot. A successful pilot and a launch decision unlock sales. A backlog plus funds can justify expanding. Commissioning increases capacity. Loss of a major client can reverse growth. Use the existing venture stages and expose the current bottleneck rather than adding a separate progression meter.

## B2 | What the player sees

> £1.84m available. Operations earned £55k this month. Cash is down £160k since founding, including £75k of equipment. Your CEO wants £350k to expand.

Offer approve, defer and ask why. Only display an expansion recommendation when actual demand exceeds capacity. Detailed books are optional. In this fixture all receipts are immediate and costs include payroll. No tax, financing or depreciation is assumed.

| Days | Receipts | Operating costs | Equipment | Closing cash |
| --- | ---: | ---: | ---: | ---: |
| 1–30 | £0 | £100k | £75k | £1.825m |
| 31–60 | £260k | £300k | £0 | £1.785m |
| 61–90 | £420k | £365k | £0 | £1.840m |

The revenue helper reproduced the receipts with controlled demand. Costs and equipment were supplied manually. This is not a full campaign replay. Quarter operating result is −£85k. Paying the expansion immediately leaves £1.49m. Committing a future payment reserves cash without debiting twice.

**Observed rounding risk.** Calling businessTrade with kind business, rate 0, price 10000, orders 7, capacity 100, cut 100 and constant customers 26/30 gave £260,000 over 30 days, £260,000.01 over 7+7+7+7+2 and £260,000.10 over thirty one-day calls. For rate-based income carry sub-penny remainders or post the difference between cumulative rounded amounts at each boundary. For discrete robots accumulate demand and recognise whole deliveries. Persist residuals through save and undo. Test both before changing legacy economics.

## B3 | Who actually makes a difference?

Observed with two staff, orders enabled and paid officers. CEO ratings 1, 3 and 5 gave growth multipliers 1.0333, 1.10 and 1.1667. COO ratings gave capacity 533, 600 and 666 weekly. Explicit capacity 400 stayed 400 in every case. A growth multiplier is not guaranteed revenue. Preserve the engine's best-per-role logic. CMO influences promotion, CFO costs and CTO release benefits.

Proposal for a 400-unit plant with demand 440. A specialist bringing defects down from 5% to 2% yields 392 good units instead of 380. At £100 contribution each, £1,200 additional contribution less £500 operating expense yields £700 benefit. At demand 350 there is no extra sale. Show the saved waste separately. Test against identical inputs without the AI.

JAX oversees budgets and delegates routine work. A player-built AI can outperform JAX on its evidenced speciality. Reuse ais.js aiRoutines, venture automation and assigned jobs. A single task has one executor. Two schedulers cannot both book the same savings. Compute, maintenance and commissioning consume recorded resources. Existing aiTakings trading income cannot also be credited as portfolio gains for the same capital.

“Approve this expansion and let the CEO handle future ones under £500k.” Record the current approval separately from a company-specific, revocable policy. Check the total linked project, available funds after commitments, and any reserve. £499,999 qualifies, £500,000 does not. Two £300k phases need approval. Recheck at execution. Revocation blocks new commitments, leaves already signed ones visible and does not transfer authority automatically to a successor.

### Share dealing

investors.js floatCompany and tradeShares already cover percentage trades in recognised floated firms. Reuse the same ownership record there. Propose a separate issuer registry for external firms with stable IDs, dated prices, outstanding units and trade eligibility. Private stakes need an agreed transaction. Avoid counting the same holding in company stake and portfolio value.

Example with £2,000 personal cash. Buy 100 at £10, collect a £0.20 dividend per eligible share once, sell 40 at £8. Cash ends at £1,340, remaining 60 shares are worth £480, realised loss £80 and unrealised loss £120. Total wealth £1,820. Company cash is untouched. Use average cost for this example and show fees separately when present. Reject stale quotes, insufficient funds and sales beyond ownership. Limit orders remain pending unless terms are met. Update prices on dated market or company changes using a repeatable simulation, no model call per holding.

**Next independent test.** Compare split periods, a duplicate collection and a CEO replacement before execution. Decide with the owner whether early external trading should cover only named simulated issuers. Recommend named issuers first. No implementation until approved.

## Implementation checkpoint · 19 December 2026

The owner authorised B1–B3 after the design above. Work is on `astra-business` from `ff032ffa23f2ba585c70e0dfe73617b552358f13`. No merge or promotion. Open the Character sheet, then Ventures, with a scenario that records personal Fortune. Start a robotics company and fund it. After the pilot, approve launch and accept a distribution contract or record individual signed orders. View company books, leadership and production on the same card. External shares use personal cash.

### Published commits

| GitHub SHA | Change |
| --- | --- |
| 48a38e36eab98115b5acc898d6e6d7267a72b613 | Saved fractional venture amounts and updated the launch guard regression |
| 5bdaa2ec579f559d8537288c4e40042b92dd3e22 | Funding, prototype, pilot, launch, production, collection and expansion |
| fab7c78f2656d6fa5ce7e8b070287af4c22ba713 | Executive effects, automation, policy, share orders and Advisor context |
| c5666a813ebf0e8b766f502851cec3dc83e6c837 | Ventures interface, normalized save and undo tests |
| 19dcd15eeac2d3484c543a455ff3234b6aa518ff | English strings |
| 007bacf1f3f5cc70a02c7c6d84a52c7e17f88c9f | Dated bills, delivery windows, exact transfers and quarter regression |
| 41293563cae9ee43049cf9c354ba6bfc160d37f5 | Account isolation, payroll reservations and React rendering test |

### Rules and integration

- Company accounts stay on the character. Version 1 operations, source IDs, receivables and personal holdings live in the normalized Ventures record. The time skip calls settleEnterprise through settleInvestors with the actual stop. No provider calls are added. A repeated instruction ID or previously settled interval produces no second payment.
- This first manufacturing path uses a company-local project with a seven-day prototype, fourteen-day pilot and explicit launch. A line costs 75,000 initially, has 400 inputs per 30 days and consumes 4,000 per input before CFO savings. An additional line costs 350,000 with 14 days to commission. Terms are 0, 30 or 60 days. The recurring partner buys at 10,000 each on 30 days of credit. Signed orders and delivered sales are separate from collected cash. Figures use scenario currency and integer hundredths internally.
- The search takes three days. A hire starts seven days after acceptance. New executives use one dedicated payroll on the company account, avoiding a second salary through character directors. Production uses the existing best-per-role calculation with both groups. CEO and CMO affect recurring demand, COO throughput, CFO cost and CTO waste. Outstanding executive pay suspends the new team’s bonuses. CEO limits are exclusive and company-specific. A commissioned expansion checks commitments again. Revocation preserves previously signed commitments.
- JAX is the default production lead. Eligible player AI must already have power and the company or general job. Production, robotics or manufacturing in its recorded speciality changes defects from 5% to 2% for a 500 compute cost per run. Manual work uses 7%. The selected lead is the only executor. The named external market uses two simulated issuers with monthly quotes, average cost, pending limits and a dividend of 0.20 per eligible share. Existing floated companies retain the original ownership path.

### Verification

Production build passed in 2m 18s with the large-chunk warning.

Published gameplay tree `fc41253828dce37d2d9c46c7bba377ebaad85715`. Node v24.24.0, 195 passed, zero failed or skipped on the following command.

```bash
node --test src/runtime/{enterprise,investors,venture*,recordChanges,ais,turnCommit,generalFeatureContinuity,character}.test.js src/noGradients.test.js src/Game/GameUI/{enterprise,updates/updateNotices}.test.js
```

- The capacity-limited legacy fixture closes at 428.57 for monthly, weekly and daily runs with JSON reload. The company fixture closes at 1,840,000 for 90 days, three months and daily settlement. Equipment is paid at commissioning immediately before this operating quarter. The final month earns 55,000. The full quarter loses 85,000 from operations. The external share fixture closes at 1,340 cash and 480 in shares.
- Tests exercise real account writers, actual investor settlement, early stops, delayed payments, duplicate collection, exact funding, failed optional purchases, payroll arrears, CEO replacement, revocation, AI assignment, market orders, world normalization and record undo. React rendering used a synthetic runtime document and server rendering.
- Local settlement benchmark with recurring partner orders, one warmup and median of three calls on unchanged input. At 7, 30, 90 and 365 days respectively, one firm took 0.1, 0.4, 3.8 and 6.6 ms. Thirty firms took 0.5, 3.8, 14.5 and 96.6 ms. Excludes UI, persistence and model latency.

### Remaining verification and scope

- The workflow is through Ventures. The Advisor receives committed manufacturing facts. Natural-language compound instructions, general scenario research prerequisites, external private-company agreements and a cross-company net-worth total remain outside this implementation. The local project follows fixed milestones. Materials are purchased at production. No warehouse, variable supplier prices or separate maintenance simulation. The new executive roster is scoped to manufacturing. Legacy non-manufacturing businesses retain their existing operation.
- Automatic approval review blocked publication of a broad gameplay file for a legacy sub-0.51 liability fix because it contained unrelated mature functionality. Legacy shortfalls of 0.50 or less can still be missed. New company bills and salaries retain shortfalls down to 0.01.
- Browser testing and screenshots remain open because the installed Chromium launcher lacks its executable. No live provider, private scenario, device or real save-slot test. The English catalog includes the new panel strings. The repository-wide extraction check still reports 301 missing entries elsewhere. The player notice remains outstanding. Suggested wording follows.

> Start a robotics firm from Ventures, hire a leadership team and choose who runs production. See which orders were delivered, what customers owe and how much cash is available. Review expansion decisions and follow simulated shares from your personal account.

## Follow-up implementation · 19 December 2026

These results supersede the earlier scope notes where the behaviour changed. Branch `astra-business` continues from `c96e0d37acda91209b3b0cea2f320d1e12019b20`. Advisor work belongs to the integration agent. No merge into space-layer.

| Published SHA | Change |
| --- | --- |
| 2bc7f5e874ec64041c1d814aff070873515b6f46 | Discovery gate, executive departures and valuation |
| ebb4fd245425ce1f2d990f2e4e6812df2ce9e82a | Same-turn research, production status and private agreements |
| 392ea4f516b6600557b2297452a6283ce752b8d2 | Opening notice, preview, history and tests |
| 10b12130e205fe00d14ebaaaf0c2ca24031da7e8 | Inventory, accrual accounting, maintenance and controls |
| dea6d3543f52a3e3bf68b7cba2d4ad9039ba560d | Valuation decline, ownership and old-save regressions |

### Current rules

- New firms select the lowest-tier matching robotics or automation technology. A scenario without a match can use a selected technology or the local pilot. Existing firms retain their progress. Discoveries start the seven-day prototype and fourteen-day pilot clock. The Science settlement catches up newly unlocked milestones after the investor step, including on a long skip. Launch remains a player decision.
- Cash, inventory and the cost of inputs consumed are distinct. Optional purchases protect committed bills, payroll and reserves. Automatic procurement continues. After three runs the supplier price varies deterministically by up to 5 percent. Maintenance costs 1,500 per line every twelve runs. A bill is expensed once at maturity. A retry clears its unpaid balance, including a single penny. Dismissal settles earned pay and removes the CEO's authority.
- The Ventures panel estimates equity from cash, stock, equipment at cost, receivables and goodwill less liabilities. Goodwill uses twice the combined positive margin of the last three runs, floored at zero, and falls when orders disappear. Company cash stays separate from non-cash value on the character sheet. The consolidated figure in Ventures includes outside shares and respects the stake held. Floated firms retain market pricing. One simulated private issuer, Orbit Tools, offers blocks of up to 500 shares with seven-day terms and a separate acceptance step.
- The independent business notice module feeds the opening screen and history. Preview with `?updateNotice=2026-12-company-operations`. The shared notes file was left untouched because its full contents were previously blocked from publication.

### Verification and open items

The published source tree `95f79f9a1e4c406bd9c77e7f6375a30637304083` matched the local files. 248 focused tests passed, zero skipped or failed.

```bash
node --test src/runtime/{enterprise,investors,venture*,recordChanges,ais,turnCommit,generalFeatureContinuity,character,science}.test.js src/noGradients.test.js src/Game/GameUI/{enterprise,updates/updateNotices,updates/releaseNotice}.test.js
```

- Automatic review blocked full-file publication of the shared English catalogue because it includes unrelated mature material. The published catalogue test reports 340 missing entries, including 39 new ones and 301 existing ones. English copy remains visible. Legacy venture shortfalls up to 0.50 remain open under the prior gameplay file restriction. New company payments use the separate tested path.
- React server rendering, native science and investor settlement, normalized saves, undo and notice selection were tested. The local Chromium executable is missing. Browser screenshots, a real save-slot replay and paid provider checks remain unverified. No Advisor changes.
- Production build succeeded in 2m 12s with the bundle-size warning. The local catalogue at build start included the 39 strings subsequently withheld. The published translation test was run again after removing that change.
