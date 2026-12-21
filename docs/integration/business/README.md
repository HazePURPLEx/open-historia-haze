# Roboticist business overhaul · four-agent plan

21 December 2026 · Planning only · HazePURPLEx/open-historia-haze

**The first milestone is a trustworthy week in charge of a company.** A player can delegate hiring, launch a paid product, consider an investor and close the week. The company desk shows who made each decision, how many people subscribed, where the money went and who owns the company. The next conversation, timeline and reloaded game agree.

Target existing Roboticist 6.6 saves and fresh games. The release number is open. All examples below use invented test data. Keep the owner's export, logs, names and screenshots private.

## Start here

Read [START-HERE](../../../START-HERE.md), [AGENTS](../../../AGENTS.md), [Astra learning guide](../../Astra-Learning.md) and [handoff format](../../agents/handoff.md). Work on the fork only. This document lives on `business/plan`. Read it there even if it is absent from your working branch.

Common code base checked on GitHub — [fix-advisor-integration at 8719ea39](https://github.com/HazePURPLEx/open-historia-haze/commit/8719ea392727637d2c2788d55c9f799a05bc9b3c). Check the live trunk before branching. If it has moved, Agent 1 records the new shared base and checks for overlap before agents branch. Use a fresh topic branch from the agreed trunk commit. Leave trunk, release, upstream and other agents' branches alone.

| Agent | Branch | Responsibility | Report under this directory |
|---|---|---|---|
| 1 · Astra, this session | `business/integration` | Advisor, time skips, saved results, integration and independent checks | `integration.md` |
| 2 · Astra | `business/growth` | Customers, product quality, pricing, revenue, marketing and valuation | `growth.md` |
| 3 · Astra | `business/management` | CEO, JAX, staff, spending authority, departments and company desk | `management.md` |
| 4 · Claude Opus 5.5 | `business/finance` | Deals, investment, ownership, company accounts and settlement | `finance.md` |

**First deliverable from each agent** — reproduce one failure against the shared base with a synthetic fixture, describe the expected saved outcome and confirm the interfaces below. Agents can do this in parallel. Resolve disagreements in this plan before writing dependent code. Put additional tests beside your own modules. Send proposed edits outside your files to Agent 1 with a test case.

## Milestone 1 · repair the existing game

### Agent 1 · integration and truth in chat

Own the shared paths in `src/Game/AI/`, Advisor routing, save/history plumbing, `src/runtime/recapBusiness.js`, native event integration, shared UI, English catalog and update notice. Maintain the integration log with exact SHAs, test results and unresolved issues.

- Trace the actual path from chat through approval, company records, settlement, recap, timeline and reload. Use the same underlying actions as the panels. Keep questions, drafts and quotes read-only. Never infer intent by searching player words or model prose.
- Example — “Move £200 of my money into the company.” A held request shows pending with neither balance changed. A confirmed transfer leaves one matching debit and credit. Replaying the reply cannot pay again. A second deliberate transfer can. A late reply after undo or a campaign switch cannot write.
- Reconcile structured receipts before displaying success. Distinguish a proposal, an approved future action and a posted result. Keep fictional narration out of the books. Check the next mock conversation and recap for stale figures. Report any free-form claims that cannot be verified locally.
- Wire the three workstreams together and independently reproduce each reported fix. Own all edits to shared call sites, including the window loop in `src/Game/AI/gameplay.js`. Keep ordinary nation games working.

### Agent 2 · product economics

Own `src/runtime/ventures.js`, `ventureReach.js`, `ventureTiers.js`, new growth helpers, their tests including `companyWorth.test.js`, and `src/Game/GameUI/ventures.jsx`.

- Reproduce the late quality jump on a launched app with 2,000 users and quality 89. Compare a release taking it to 93 with marketing off and on. Preserve blockbuster launches and extraordinary intelligence. Separate genuine launch reach from later release growth. A later threshold crossing must not silently reset the audience to a launch minimum or erase paid acquisition.
- Break down opening users, organic joins, campaign joins, press/referrals, departures and closing users. Keep total users, paying users and tier prices distinct. A paid-only product may legitimately have all users paying. Explicit ad-free settings earn zero ads. Never infer settings from story text or silently change historical revenue.
- Show how acquisition, churn, payroll, promotion and configured operating costs produce the operating result. Preserve existing physical sites and client businesses. Test launch day, no release, duplicate release, no spend, different tiers and old saves with and without the launch flag.
- Explain an isolated marketing change in the valuation calculation. Compare daily rates across unequal periods. Propose and test a trailing earnings measure before changing the valuation formula. Coordinate with Agent 4 on which income is included exactly once.

### Agent 3 · management and reporting

Own `src/runtime/companyDesk.js`, new management helpers, `src/Game/GameUI/companyDesk.jsx` and their tests. Agent 2 owns the automation code inside `ventures.js`.

- Reproduce 40 staff with a policy targeting 41, venture auto-management active and a skip returning an extra hire. One authorised target of 41 must end at 41 with one payroll calculation. Test the same conflict for marketing. Distinguish an explicit player decision from a background suggestion.
- Apply scoped delegation, reserves, existing commitments and approvals across all ventures sharing a bank. Two projects cannot each spend the same remaining funds. Track who acted, when, why, the amount and which decisions await the owner. Revocation stops future delegated actions. Preserve manual controls.
- Show the dates, duration, operating result and actual cash movement separately. £100 over one day followed by £700 over seven days means £0 change per day. Show unavailable comparisons when history is missing. Do not treat company valuation as available cash.
- Test a company with no manager, delegated CEO, JAX only, restricted authority, two ventures, an unfunded proposal and an undo. Respect existing grants of authority.

### Agent 4 · finance and ownership

Own `src/runtime/deals.js`, `investors.js`, financial functions in `character.js`, new finance helpers, their tests and `src/Game/GameUI/{deals,investors,companyAccount}.jsx`. Coordinate any other changes to character records with Agent 1.

- A structured offer of £30,000 paid once must never recur. Support the exact existing record values for a single payment including `one-off` and `once`. Unknown or ambiguous schedules need clarification. Test two months, expiry, refusal, retries and a genuine monthly contract. Never guess an old agreement's intent from its description.
- Link an investment surfaced on two screens by stable offer identity. One refusal closes both views. An acceptance must settle the stated consideration and ownership together or leave both untouched. A conversation alone cannot complete a sale. Preserve unrelated deals with the same party.
- Make the preview, signed terms, recipient and resulting ownership agree. A 90% owner selling 10% of their own stake transfers 9 percentage points, leaving 81%. Selling 10 points leaves 80%. Issuing 10% new equity dilutes 90/10 to 81/9 plus the new 10. Keep each operation explicit. Preserve existing unambiguous agreements and flag unclear ones before acceptance.
- Reconcile starting cash plus posted credits minus posted debits to closing cash, including pay, tax, withdrawals, financing and unpaid costs. Test a partial payment, a full acquisition, joint ownership, a failed transfer and a retry. Separate operating profit from financing and from cash.

## Proposed interfaces for parallel work

These are proposed additions to existing functions. Keep old callers and return fields working. Use plain serialisable data, existing game dates and account currency units rounded to pennies at posting. No second ledger or parallel company register.

1. **Management → growth.** Agent 3 extends `settleCompanyPolicies(world, player, from, to)` with `controls` alongside `world` and `notes`. An example for one venture follows. Keys are existing venture IDs. Each present field is already settled in the returned world. A target can deliberately hold the current value. Missing fields retain existing authorised behaviour. An explicit restriction must lock that field. A budget is a ceiling for this window, never a debit.

   ```json
   {"v1":{"staff":{"by":"ceo","target":41},"marketing":{"by":"player","level":"light","maxSpend":300}}}
   ```

   Use `player`, `ceo`, `jax` or `policy` for the actor. A confirmed player action takes precedence, followed by the designated manager within scope, then permitted fallback automation. Agent 1 passes `controls` unchanged into the options of `settleVentures`. Agent 2 honours each lock in both prediction and actual settlement, including structured skip updates. Keep unrelated valid updates. No import from ventures back into companyDesk.

2. **Growth → accounts.** Keep `payments`, `costs`, `ventures`, `notes` and `recordChanged`. Agent 2 adds `ventureId` to payment and cost entries. Agent 1 applies them through the existing money functions once per window, matching arrears by ID. Agent 4 handles actual posting and ownership. Budget reservations, projections, summary rows and story text never post money. Preserve separate salary and tax handling. Trace the existing settlement order before proposing changes.

3. **Finance → chat and panels.** Agent 4 exports `resolveBusinessOffer(world, { offerId, decision, date, player, leader, into })` from `src/runtime/businessOffers.js` for linked investor decisions. Decisions are `accept` or `refuse`. Return `{ world, status, offerId, reason }` with status `accepted`, `refused`, `alreadyResolved`, `needsTerms` or `blocked`. The last three leave the world unchanged. Store the canonical `offerId` on a linked deal and retain its original deal ID. Never link by similar names alone. Route existing UI and chat paths through this operation after the normal authority checks.

4. **Reports.** Agent 3 extends `companySummary` with `period: { from, to, days, operatingResult, changePerDay, cashDelta }`. Use null for unknown values. Agent 2 supplies dated venture history with optional `from`, `days` and `operatingResult` alongside the existing closing `date`. Never substitute lifetime earnings for a missing period result. Agent 4 supplies `companyCashDelta(world, company, from, to)` in `src/runtime/businessAccounts.js` from posted entries, excluding the opening date and including the closing date. Return null if trimmed books make the total unverifiable. Agent 1 connects this via an optional fourth argument `{ cashDeltaOf }` to `companySummary` at integration. Agent 3 tests with an injected function. Use the same window for all companies involved.

For retries, scope action identity to campaign, source message or turn, operation and entity. Include the date window for scheduled entries. Persist necessary identities through normalisation, reload and undo. Keep existing exports readable. Never re-run old launches, rewrite settled history or charge backdated costs on load.

### One shared check for all four branches

Use a seven-day synthetic fixture with £1,000 company cash, £500 personal funds and a 90/10 ownership split. The owner transfers £200 on day one. A paid, ad-free app opens at 100 users, gains 12 and loses 2. Supply fixed settlement inputs of £350 receipts and £140 operating costs including staff and marketing. Isolate this arithmetic case with no other salary, tax or payments due. Refuse one linked investment from either screen.

The combined run must show 110 users, £210 operating result, £30 per day, £410 cash increase, £1,410 company cash, £300 personal funds, 90/10 ownership and no open copy of the offer. Repeat delivery and reload must preserve every figure. Test real growth, salary and tax calculations separately with the normal engine enabled.

## Milestone 2 · expand once the numbers agree

Keep additions separately reviewable. First prove the repaired week. Then play a quarter and a multi-year campaign with the same starting conditions and dated inputs.

| Owner | Next playable outcome |
|---|---|
| 2 | A release can attract customers from rivals. Retention, pricing, service costs, competition and local demand explain the next month's figures. |
| 3 | Delegate hiring and departmental budgets across product, operations and marketing. A CEO can act within limits and escalate material exceptions. |
| 4 | Model capital raises, subsidiaries, acquisitions and transfers between separate accounts. Show how the group and each shareholder are affected. |
| 1 | Connect dated outcomes to native events, such as a capacity decision or an expiring offer. Use existing choice IDs and verified facts. Keep the 13 current cards intact, removed events out and reviewers disabled. |

Preserve exceptional abilities and future knowledge as advantages. Avoid arbitrary penalties. New economic assumptions, changes to existing contracts and additional events need an explicit design decision before shipping.

## Integration and acceptance

- **Parallel branches.** Test against the agreed base with small fixtures and injected dependencies. Each agent sends the branch, commit, exact tests, failures, before/after figures, remaining questions and the report path. Include new interface strings, update wording and synthetic screenshots for visible changes. Only Agent 1 edits shared catalog, notices and themes for the combined change.
- **Candidate.** Agent 1 integrates finance, management, then growth on the integration branch, wires the interfaces and checks each step. Review each other's work — 2 checks management, 3 checks growth, 4 checks cash in the integrated run, 1 checks the ownership and chat paths. Record severity, reproduction and proposed fix. Resolve P0/P1 before release. Recheck the latest trunk and retest any overlap. No automatic trunk merge.
- **Browser proof.** From a disposable 6.6 game, use the main Advisor to delegate and fund a company. Try a hypothetical first, then a paraphrase and a compound action. Inspect the company desk, accounts, investors, venture, history and next reply. Advance time, reload, retry, undo and reopen. Repeat on a legacy save privately. Test competing actions, save switching, restricted authority and a non-Roboticist game. Use stable IDs for native choices. No prose matching.
- **Simulation proof.** Compare equal dated inputs on repeat runs, longer skips versus smaller windows, and save/reload midway. Explain timing differences. Duplicate payments, ownership drift, duplicate hires, lost approvals or cross-save writes block release. Report exact opening and closing figures.
- **AI budget.** Mock AI only. Run `bash scripts/demo/nativeEvents.sh /tmp/business-base.jsonl` on base and again with a different output path on candidate. This checks 6.5 skips only. Also capture matched 6.6 business chat, skip, background checks and summary requests. Compare calls, payload hashes, sizes and token counts where measurable. Check identical states for added context separately from changed simulation results. No additional calls or prompt tokens, including summaries. Do not claim token parity from character counts. Report any unverified path.
- **Checks.** Run the relevant Node tests on each branch. On the combined build run the commands below, plus new regression tests, browser checks, and the update notice preview if applicable. Compare full-suite failures by name against the same base. The repository lists 24 known failures. Report every difference.

```sh
node --test src/runtime/{deals,investors,companyDesk,companyWorth,ventures,venturesRun,ventureLaunch,ventureTypes,staffing,tax,businessGaps}.test.js
node --test src/Game/GameUI/{companyAccount,companyDesk}.test.js
node --test src/runtime/i18nCatalog.test.js src/noGradients.test.js src/Game/GameUI/updates/updateNotices.test.js
npm test
npm run build
```

## Planning handoff

21 December 2026 · Agent 1 · `business/plan` · based on `8719ea39`

This is the work split and proposed interface agreement. No gameplay code or save data changed. Checked the fork's trunk, project guidance, ownership boundaries and existing settlement path. No visual change, no model requests and no gameplay tests for this document. Implementation, contract confirmation and release approval remain open.
