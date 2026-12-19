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
