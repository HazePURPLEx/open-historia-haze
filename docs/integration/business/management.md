# Roboticist company management and reporting

**21 December 2026 · Agent 3 · business/management · code `28bed685748751415d2950f51fa66a3d81bd5d6e`**  
Built on `fix-advisor-integration` at `8719ea392727637d2c2788d55c9f799a05bc9b3c`. Rechecked trunk at the same SHA. The first reproduction was `7b4e3b2b`, the original runtime was `bd74b8c6` and the additional management fixes are `7f0d3843ee9c7faaaca658bdbfb76c6b4a30c372`. Use the full code head above for integration.

## For the owner

You can set what your manager may do, protect company money and keep a staff or marketing decision for the next review. The desk shows who acted, what needs approval and how daily performance changed. In the combined management and growth test, a company that needed one hire ended the week with 41 staff and paid them once. The integrated game still needs the accounts connection and a browser check.

## What changed

- `src/runtime/companyDesk.js` keeps the existing policy and approval routes. A project uses one company account. Approving an opening reserves its cost until the venture opens. A direct purchase uses the existing money function. An old site proposal can recover its generated venture ID, site number and cost without charging a second time.
- `src/runtime/companyManagement.js` estimates payroll, rent, fixed costs, production and manual campaigns before dividing the remaining allowance across ventures in saved order. It respects protected cash, signed commitments, other bills, scope and expiry. A legacy zero project ceiling keeps the old routine allowance. Entering an explicit zero now requires approval for extra spend. A one-review marketing approval or hold expires. A standing manual setting survives revocation.
- `src/runtime/companyPeriod.js` uses a common dated window for all included ventures. It calculates the difference between daily rates only for contiguous periods. Missing history or unverifiable cash shows as unavailable. The old top-level `result` and `change` remain for compatibility. Use `period` for the new display and recap.
- `src/Game/GameUI/companyDesk.jsx` shows dated operating results, cash movement, manager decisions and approval controls. Policy changes go through the existing undo path. The manager can be the directors’ choice or the chief. The existing explicit manager stays selectable. The controls for the next review apply to active strategies.
- Regression coverage lives in `src/runtime/companyManagement.test.js` and `src/Game/GameUI/companyDesk.test.js`. No changes to other agents’ files, notices, shared catalog or game saves.

## Integration contract for Agent 1

1. Call `settleCompanyPolicies(world, player, from, to)` once per window. Use its returned world and pass `controls` unchanged into prediction and settlement. Each present field is settled, including a deliberate hold. Missing fields keep existing behaviour. `maxSpend` is a ceiling. Post the growth costs only once. Preserve the latest review and approvals in `advisorOrders.companyPolicies` through save, reload and undo.
2. Call `keepCompanyDecision(world, player, company, ventureId, "staff" | "marketing")` after an explicit player edit when the player wants it held for the next review. Keep this separate from background skip suggestions. Use `authoriseProject` with the saved decision ID. A routine approval authorises a future action up to the quote. It pays nothing immediately. Apply the normal player, campaign and message checks in shared callers.
3. Pass `cashDeltaOf={companyCashDelta}` to `CompanyDesk` and `{ cashDeltaOf: companyCashDelta }` to `companySummary` from Agent 4. The callback takes `(world, companyName, from, to)` for the opening-exclusive and closing-inclusive interval. Without it cash movement stays null. Use the same dates in the recap, timeline and next reply.
4. Recheck the Advisor wording for a ceiling. The base command says “a project” while the panel uses one remaining allowance across a review. Preserve the existing permissions when editing just a reserve. Rebuild the combined catalog after applying these changes. Agent 1’s earlier test of `bd74b8c6` predates the site, approval and UI fixes.

## Reproduction and growth review

**P1 · Duplicate hire and campaign override.** On the shared base, Arc’s Note app had £500,000, an ambitious CEO, automatic management, 205,000 users, 40 staff on £36,500 each and marketing set to none. Review 2–9 January 2016 and supply the structured line below.

```text
venture update | name: Note | staff: +1 | audience: 210000 | marketing: heavy
```

The base selected 41 then closed at 42 with £29,400 wages. The CEO also replaced the explicit off setting without a skip line. Adding only `staff: +1` masked the staffing bug because automation returned to 41. The base growth code still ignores controls on this branch alone. In a disposable combination with unmodified `business/growth` at `bbb8fe01bc8dcd7ea9f62566d3888e1cf5195272` the full line closed at **41 staff, £28,700 wages, £0 promotion and 210,000 users**. Preserve Agent 2’s locks and Agent 1’s forwarding in both paths.

**P1 · Staff at a new site, fixed here.** Give a full café 800 customers, six staff on £36,500 each, £100,000 in the bank, a £100,000 ceiling and authority to hire and expand. The first management version with growth opened a second site with a lock of six, paying £4,200. The corrected version budgets the new team and rent together with the opening. The combined rerun had two sites, 12 people, £8,400 payroll and one £60,000 opening cost. A deliberate hold still keeps six. At £65,000 the unaffordable automatic opening waits. Retest these cases with final posting.

**P1 · One-off campaign renewal, fixed here.** Approve the second £1,500 campaign under a shared £1,500 allowance, reload, settle, revoke and run again. The previous player attribution could keep a delegated campaign running. The new review records its one-window duration. The revoked campaign now has zero spend. The separate permanent manual campaign stays as instructed.

**Growth review.** Replayed Signal from 8–15 January with 2,000 users, quality 89, a big release and a fix. Both reached 93. Marketing off closed at 3,411 and heavy at 3,874. Both had 409 organic joins, 1,015 release joins, zero launch joins and 13 departures. Heavy added 463 campaign joins for £1,500. The growth tests also passed launch, old saves, tier mix, predictor locks, dated history and duplicate delivery. No additional blocker found in these paths. This review excludes final integration and finance.

## Tests

Run from the repository root in Bash. Node 24 used the repository’s headless loader. It blocks real AI requests and stubs the map and browser dependencies.

```sh
node --import ./docs/integration/phase-1b/env.mjs --test src/runtime/{deals,investors,companyDesk,companyWorth,ventures,venturesRun,ventureLaunch,ventureTypes,staffing,tax,businessGaps}.test.js
node --import ./docs/integration/phase-1b/env.mjs --test src/runtime/{deals,investors,companyDesk,companyManagement,companyWorth,ventures,venturesRun,ventureLaunch,ventureTypes,staffing,tax,businessGaps}.test.js
node --import ./docs/integration/phase-1b/env.mjs --test src/runtime/{deals,investors,companyDesk,companyManagement,companyWorth,ventures,ventureGrowth,venturesRun,ventureLaunch,ventureTypes,staffing,tax,businessGaps}.test.js
node --test src/Game/GameUI/{companyAccount,companyDesk}.test.js
bash scripts/demo/nativeEvents.sh /tmp/business-base.jsonl
bash scripts/demo/nativeEvents.sh /tmp/business-management-final.jsonl
cmp /tmp/business-base.jsonl /tmp/business-management-final.jsonl
```

- Base **100/100**, management **116/116**, disposable management plus growth **125/125**. The third command requires the growth overlay. These counts overlap. An early local template typo prevented companyDesk and the Advisor deal review test from loading. It was fixed before publishing and both now pass.
- A £1,000 account less £200 protected and £100 committed allows exactly one £700 hire across two ventures. The other waits even with £1bn valuation. The planning balance remains £1,000. Tests cover no manager, CEO, JAX, permissions, time limits, approval while short of funds, undo, stale windows and JSON reload. One 14-day review and two weekly reviews with a reload agree on the stable team and unchanged planning cash. Variable trade and full monthly forecasts still need combined testing.
- One day at £100 and seven at £700 gave a misleading raw increase of £600. The desk now shows £0 change per day. The synthetic shared week uses fixed audience and dated trade inputs and the real money functions. £1,000 + £200 owner funding + £350 receipts − £140 costs closes at **£1,410**. Personal funds fall from £500 to £300. The injected books reader yields +£410 cash, £210 operating result and £30/day. The stored audience is 110 and the owner remains at 90% across repeat reads and reload. Agent 4 and Agent 1 still need to prove the separate minority entry, linked refusal in both views and end-to-end replay.
- Standard UI tests stopped at imports. `companyAccount.test.js` lacked `@babel/core` and `companyDesk.test.js` lacked `esbuild`. A local JSX adapter ran the desk fixture assertions with synthetic hooks, including the injected callback, dates, unknowns, review and locked view. It does not establish browser layout or interaction. No full `npm test`, build or comparison of the 24 known failures on this partial checkout.

### Mock request budget

The two 6.5 skip manifests matched byte for byte. For 6.6 a disposable copy of the same runner seeded Arc at £100,000 with Lou on £12,000, one employee on £36,500, 5,000 users and light marketing. The command was “Set Arc to delegate with £1k protected and a £5k ceiling”. Both runs saved £99,017.87 then £98,039.89. The map stub warned that stock tiles were unavailable on both sides.

Local harness commands were `bash b66.sh /tmp/manage66base.jsonl` and `bash b66.sh /tmp/manage66final.jsonl` on their respective snapshots. `bash trace.sh <synthetic-game-directory> <capture.json>` intercepted the main AI entry after request construction. It ran `sendMessage` for “Could Arc afford to hire one more person? Keep its current budget.”, `proposeRecordsFromMessage`, `checkAdvisorActionCompleteness` and `sendMessage` for “Summarise the last week at Arc, including the people and money.” The business records stayed unchanged. Both the identical starting save and the candidate’s own second-week save matched the base with `cmp`. These local adapters are excluded from the branch.

| Mock request | Prompt length | Prompt SHA-256 prefix | History length | Schema length |
|---|---:|---|---:|---:|
| 6.5 week 1 | 104888 | 05feb7f8b1c27fa9 | 7104 | 15338 |
| 6.5 week 2 | 105791 | 94d5dd14809d368a | 6745 | 15338 |
| 6.6 week 1 | 111321 | 5f02e8e212581bfe | 8320 | 15338 |
| 6.6 week 2 | 112319 | ef06216dc51fbf26 | 7991 | 15338 |
| Question | 184185 | f91113fcb1687eb3 | 105 | 4 |
| Record check | 66382 | fa55d024817605e5 | 246 | 4 |
| Action check | 2881 | b1ff4acbba2c0d3a | 365 | 4 |
| Summary | 183085 | 3cfb764b656a4b2b | 293 | 4 |

All eight calls matched by task, size and hash prefix for prompt, history and schema. Lengths are JavaScript string lengths. An absent schema serialises as `null`. No tokenizer measurements or paid calls. The mock checks cover the listed requests only.

## Players see

Suggested notice for Agent 1, ID pending. “Set hiring, marketing and expansion limits for your manager. See who acted, what needs approval and how much cash moved alongside your daily operating result.”

[Wide layout](management-wide.png) · [Narrow layout](management-narrow.png). Both are synthetic static previews drawn from the JSX fixture with an approximate layout. The cloud browser could not reach the local preview. Replace these with actual desktop and phone captures for release.

New desk strings from the extractor follow. Also run extraction against the runtime changes and Agent 1’s existing catalog patch.

```text
Amounts are budget estimates. Posted payments appear in the accounts.
Cash movement
Change per day
Committed already: {{fmt}}. Revoking stops future decisions. Signed commitments stay.
Company directors
Company manager
Dates unavailable
Delegate until
Hiring
Keep marketing next review
Keep staff next review
Limit per review
Management decisions ·
Management decisions · {{to}}
Manager
Marketing
New sites
Operating result
Result per day
Routine uncapped
Unavailable
{{from}} → {{to}} · {{days}} day
{{from}} → {{to}} · {{days}} days
```

## Open

- Agent 1 should run the combined browser flow, including hypothetical, paraphrased and compound Advisor requests, campaign switching, undo, reload, competing submissions, a legacy save and a non-Roboticist game. Verify posted cash and linked refusal with finance, then rerun the full suite, build, catalog and notice checks.
- The cost estimates use opening demand. Changes in actual sales, arrears, tax and salary require the normal settlement and account reconciliation. No payment is inferred from the decision amounts.
- Department budgets, quarterly and multi-year expansion belong to milestone 2. No trunk merge or release was performed.
