# Advisor | A1–A2
The original [brief](../roboticist-rework.md) and examples below describe the intended behaviour. See [implementation and verification](#implementation-and-verification) for the supported subset on astra-advisor.

## A1 | Talk naturally, act only on authority

Observed under src/Game/AI. advisorRequestModes.js offers opt-in chat, action, project and public statement modes. Preparing a typed proposal is distinct from executing it. main.jsx hands eligible replies to householdFiling.js and has two asynchronous fileRecordLines checks. A chat label alone is insufficient proof that an operation was authorised.

| Player words | Proposed route and reply | Allowed world effect |
| --- | --- | --- |
| “Imagine I bought that company.” | Role-play the implications. | None, even if a model emits an operation tag. |
| “How would Valeria handle this?” | Advice within the speaker's knowledge. | No appointment or delegation. |
| “Buy 100 Northstar shares from my account at up to £10 each.” | Resolve issuer and owner, then validate an order. At £9.80 with no fees report “Bought 100 at £9.80. £980 paid.” | One debit and holding, or an explicitly pending order if the product supports it. Never silently convert units to percentage stake. |
| “Have JAX handle payroll from next month.” | Resolve employer, authority and next effective date. Ask which company only when ambiguous. | Dated delegation. Existing payroll continues through one writer. |
| “Tell me what happened.” | Read last committed receipts locally, distinguish pending decisions. | None. No extra model call needed for a balance. |

Keep personality, hypotheticals and private conversation in speaker-scoped memory. A submitted event, accepted record or real system consequence may affect skips. Raw dialogue, suggested actions and rejected tags must not. Visibility still depends on who is present and what they know. An in-character remark about a visible mark is not proof of a relationship.

## A2 | Example with partial failure

“Imagine us owning the whole market. Buy 100 Northstar at £10 or less and appoint Maya as CEO of the robotics firm.”

1. Separate the imagined premise. Resolve instructions against the current campaign, sender, company, named person and price. If an action depends on the previous one succeeding, defer it until that condition holds. For “both or neither” preflight both and decline if atomic execution is unavailable.
2. For independent instructions, commit a valid £980 purchase. Maya has no accepted employment agreement. Reply “Bought 100 Northstar shares for £980. Maya hasn't accepted a contract, so the CEO post is unchanged. Should I send an offer?” Do not send an offer without authority.
3. On retry, retain the purchase receipt and reconsider only the unfilled appointment. A second intentional purchase with identical wording gets a new request ID. A stale campaign callback changes neither save.
4. After acceptance, apply the appointment on its effective date, charge salary once and report the actual director effect. If the owner already hired someone else, report the conflict.

### Routing and cost

Use existing company and venture writers for funding and launch, investor functions for supported floats, project review for proposed research, household filing for validated personal records, and existing order submission for future events. An external share order or delegated policy without a native handler must report “unsupported” until built. Maintain a table of handler, authority, validation, effective date, receipt and undo for each feature before enabling it.

Reuse one structured result for chat and action feedback. Retrieve only relevant balances, people, dated obligations and recent receipts. Avoid sending entire books. An operation tag in a quote, NPC reply or diagnostic is data. Reject unauthorised tags before filing, including delayed checks. Preserve mayLaunch false on both background paths. Do not expose hidden facts via the recap.

**Independent test.** Compare identical seeded skips after silence, a hypothetical containing a plausible trade tag, an explicit order and a replay of that order. Only the explicit order and its replay should show the same single trade. Check save/reopen, undo and a delayed response after switching campaigns. Verify request counts with a mock provider. Full typed-mode execution remains unverified here.

## Implementation and verification

Branch `astra-advisor` starts at `ff032ffa23f2ba585c70e0dfe73617b552358f13` on space-layer. No merge is required for these tests.

### What a player can do

Use the solo chief chat. A local result appears without a provider call. Try “Fund Astra with £200”, “Schedule lunch tomorrow at 13:00”, “Launch Atlas on 2027-02-01”, “Float 20% of Astra”, “My holdings”, “Balance” or “Tell me what happened”. Names must match saved records. An unsupported instruction can be rephrased or drafted separately.

“and” separates independent instructions. “then” requires the preceding step to succeed. “Both or neither” stages all supported actions and discards them on failure. “Retry” rechecks only unfilled steps of the latest partial receipt in this turn. A fresh message with identical words is a new order. A failed transport retry uses the saved request ID. A completely rejected request creates no future task.

The grammar is English and deliberately narrow. Quotation, diagnostic, negation and hypothetical guards reject ambiguous text. An imagined opening sentence may precede a separate imperative. Free discussion uses speaker memory. Its output, tags, automatic completeness checks and meeting participants cannot authorise a record. Existing explicit review, power and scene controls remain separate.

### Authority and writers

All local writes require a captured actor, campaign, date and round and a current solo chief conversation. The world queue checks these again before applying. Finish any scene and reveal pending events first. An order and its receipt share one world write. Transcript saves are separate. Use the local recap if a reply is lost.

| Request | Required evidence and writer | Date and receipt | Undo |
| --- | --- | --- | --- |
| Buy units | One scenario GBP quote for this player, issuer and date, price within limit, sufficient personal Fortune. Full debit with withMoneyOut, explicit unit holding | Today, actual units, price and cost including fees | Record history restores Fortune, ledger and holding |
| Fund a company | Exact directly controlled account, sufficient Fortune. withMoneyOut and withMoneyIn checked together | Today, amount and company | Record history restores both books |
| Launch | One prelaunch venture owned personally or by a controlled employer. withLaunch | Today or specified date, launched or scheduled | Venture snapshot |
| Float | Eligible wholly owned company with account, supported percentage. floatCompany | Today, actual bank change and percentage | Deals and character snapshots |
| Calendar | Valid date and time, planner capacity, no duplicate. withPlan | Today, tomorrow or ISO date. Personal entry only | Schedule snapshot |
| Appoint director | Unique contact, controlled company, vacant role and matching signed deal. Revalidate identity, terms and vacancy at settlement | Now or deal start. Report directorEffect or cancellation in recap | Record history before settlement, turn restore after settlement |
| Delegate payroll | One eligible employer and available named AI. Existing settleCharacterPeriod salary writer attributes payments | First of next month. No advance payment or second payroll | Order history before settlement |
| Action, public statement, project, deployment, personal records | Explicit existing proposal, approval or checked filing controls | No execution from a reply. Use the relevant board or review screen | Existing system controls |
| Balance, recap, holdings, role-play, unsupported orders | Read only | No pending trade or inferred contract | No write |

### Save and integration notes

- Old saves need no migration. Optional private world.advisorOrders holds per-player receipts, current-turn request IDs, units, payroll assignments, pending appointments and outcomes. History retains 40 receipts and 20 appointment outcomes. No new scenario data is exported.
- Unit trading requires scenario data in world.advisorQuotes. For a test only use an array containing `{"id":"n","name":"Northstar","player":"UK","date":"2026-12-19","currency":"GBP","priceMinor":980,"feeMinor":0}`. Quotes are fixed for that day and imply unlimited liquidity. There is no live price feed, resale, exchange conversion or editor for external quotes. Native percentage floats remain separate.
- For appointments use a known household contact and a uniquely identified company with an account and majority stake. The deal needs a signed date, accepted status, matching party and matching his/theirs values for Employer, Role and Annual salary (such as £36500). Optional starts controls the effective date. Roles are CEO, CFO, CTO, COO and CMO. A contract with an end date or its own payment stream is unsupported. The Advisor never sends an offer on a rejected appointment.
- A payroll delegation labels the existing salary entry when the AI is available on the payment date. It changes neither the amount nor the AI's other job. A later replacement is unsupported.
- Cross-branch enterprise systems and their reservations are outside this base. Reconcile account authority, pricing, transaction IDs and the single payroll writer before enabling the same commands against another business engine. No automatic use of other branches.

### Verification log

The local run passed 477 tests covering the runtime, Advisor memory, record changes, continuity, investors, ventures, notices and styles in a partial checkout. The seeded week test runs settleCharacterPeriod on four inputs, not an entire generated skip. A separate mock exercised the chief handler with zero provider calls for funding, balance and recap, one for discussion and no write after switching campaign. The regression entry point is `node --test src/runtime/advisorCommands.test.js`.

Remaining checks require a complete dependency install. Run the typed and group Advisor suites, the catalog extractor, browser save/reopen and undo, and preview `?updateNotice=2026-12-chief-local-orders`. Compare a full manual and automatic skip with the same seed. No live provider test was performed.
