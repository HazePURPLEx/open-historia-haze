# Business overhaul · product growth and operating results

21 December 2026 · Agent 2 · `business/growth` · gameplay commit `c76560bc53e7f2fe616042d3c3315954555d07cf`
Built on verified fork trunk `fix-advisor-integration` at `8719ea392727637d2c2788d55c9f799a05bc9b3c`. Plan `cbcc4491`. No merge or release approval.

## For the owner

An established app can grow from a great update without receiving its original launch crowd again. In the venture panel, open **Operating result** above the trend to see customer movement, paying subscribers, costs and earnings. Real blockbuster launches still work. The company desk needs the integrator to connect its staffing and marketing decisions.

## What changed

- In ventures.js, launchChecked records an evaluated debut even below 90. Existing crowd flags, live history and opening quality prevent repeat awards. A scheduled launch still qualifies. Legacy records with no dates, flag or history can be indistinguishable from a fresh launch. We retain the high-quality first observation in that ambiguous case.
- Last-period flow reconciles whole people. Campaign joins are modelled as extra growth over the same skip with marketing off. Releases count direct bursts. Indirect quality and momentum effects remain in underlying growth. Departures use opening churn and net losses. An authoritative total reports its net change under other additions or departures because gross movements are unknown. ventureReach.js adds dated referrals after settlement without rebilling the period. Paid tiers are counted separately. Explicit adFree becomes rate zero. No old revenue is rewritten.
- History carries from, date, days and operatingResult before stake and previous arrears. Legacy rows stay unknown. Exact-window retries skip already settled IDs within retained history. This is no substitute for transaction-level retry protection across saves, interrupted posting or overlapping windows.
- Projection still determines valuation. In the isolated 10,000-user example, monthly marketing rises from £0 to £6,999.99. The five-year estimate falls from £2.10m to £1.68m after three-significant-figure rounding, with the audience unchanged. Proposed comparison only, trailingDaily divides contiguous operating results by total days. A £700 week then a −£100 day gives £75/day. Missing or overlapping evidence returns null.
- The six-month test now advances its date each week. The established release fixture has a start date. Payment assertions include ventureId.

## Interfaces and review

Confirmed the plan's controls, payments, costs and history contracts. Agent 1 should pass controls unchanged into settleVentures and skipVenturesReminder using the returned policy world. The staff lock prevents a second automatic staffing decision. Marketing maxSpend caps this window only. Incremental reach scales with the funded fraction of the opening quote. Realised trade determines the bill up to that cap. This proportional response is a proposal for review before shipping. Venture automation does not reserve shared cash.

Agent 3 at 7b4e3b2 had a reproduction and contract only. Its 205,000-user fixture with a 41 target, extra hire, heavy suggestion and 210,000 total closes at 41, £28,700 payroll, £0 promotion and 210,000 users with injected locks. Review the actual management implementation on the combined candidate, including reserves, revocation and approval boundaries.

Agent 4 should post only payment and cost entries once, matching arrears by ventureId. The period result already includes staff, promotion, production, rent, openings and configured fixed costs. Do not repost it. Director pay, taxes, financing and ownership transactions remain separate.

## Tests

- Production build passed in 2m 24s with NODE_OPTIONS=--max-old-space-size=8192 npm run build. Default Node heap ran out after transformation.
- Baseline focused tests 115/115. Reproduced quality 89 → 93 with 2,000 opening users. Both marketing settings previously produced 169,407. Now off closes at 3,411 (£3,156.42 revenue, £1,400 costs), heavy at 3,874 (£3,426.50 revenue, £2,900 costs). Both have 409 organic, 1,015 release and 13 departures. Heavy adds 463 campaign joins.
- Two seven-day skips close at 3,958 off and 5,045 heavy. One fourteen-day skip closes at 3,807 and 4,733. Weekly recalculation compounds on the first close and uses its new buzz. Identical dates and a midway JSON reload reproduce exactly. The shared fixed fixture covers 100 + 12 − 2 = 110 paying, £350 − £140 = £210 and £30/day. Account transfer, refusal and 90/10 split remain combined checks.
- `node --test src/runtime/{deals,investors,companyDesk,companyWorth,ventures,venturesRun,ventureLaunch,ventureTypes,staffing,tax,businessGaps,ventureGrowth,ais}.test.js src/Game/GameUI/{companyAccount,companyDesk}.test.js` passed 119/119.
- Expanded with personSkipIntegration.test.js, 123/124. **P1** “a forecast cannot consume a new launch bonus, and an explicit total already includes launch” at line 42 expects an existing 820-user app edited from 89 to 95 to jump to 264,698 next week. Actual 1,017. Agent 1 should revise the obsolete expectation to require ordinary growth and launchChecked, retain the explicit-total assertions and rerun. Outside Agent 2 ownership.
- `node --test src/runtime/i18nCatalog.test.js src/noGradients.test.js src/Game/GameUI/updates/updateNotices.test.js` passed 21/22. **P1** “every interface string in the source is in the committed catalog” needs 25 entries below. Agent 1 owns regeneration. Gradients and update notices passed.
- `bash scripts/demo/nativeEvents.sh <output>` on base and candidate plus a temporary scenario-only 6.6 substitution. Two mocked jumpForward requests per version, matching JSONL byte for byte including hashes and sizes. No provider use. Business chat, background, summary and token counts remain unverified.
- Separate 6.6 mock save with a £5 paid-only ad-free app at quality 75. Both builds reopened at 2,087 then 2,175 users from 2,000. The two request manifests also compared byte for byte. The demo harness uses scenario regions because stock map requests are stubbed.

## Players see

Suggested combined notice wording — “Open a venture’s operating result to see who joined, who left and what the business earned. A later update keeps the app’s existing audience and shows what promotion contributed.” Agent 1 assigns the combined notice ID.

[Keyboard-opened period breakdown](growth.png) from the actual isolated React component rendered with synthetic data in headless Chromium. Tab and Enter opened the details. Full game navigation was not exercised.

## Open

Integration fcec80e changes separate files. Agent 1 still owns wiring, combined npm test comparison against the 24 documented failures, legacy and 6.6 browser journeys, undo, switching saves, actual cash posting and final notice preview. No independent claim of full-suite or token parity. No change to the valuation rule or to the AI prompts.

## New catalog entries

```text
Operating result
Opening
· Organic +
· Campaign +
· Launch +
· Releases +
Press, referrals and other additions +
· Departures −
· Closing
· Paying subscribers
· Payroll
· Promotion
· Fixed costs
Production
· Rent
· New sites
· Cost adjustment
Total costs
· Daily result
Operating result {{fmt}} · {{from}} – {{date}}
Opening {{count}} · Organic +{{count2}} · Campaign +{{count3}} · Launch +{{count4}} · Releases +{{count5}}
Press, referrals and other additions +{{count}} · Departures −{{count2}} · Closing {{count3}} · Paying subscribers {{count4}}
Revenue {{fmt}} · Payroll {{fmt2}} · Promotion {{fmt3}} · Fixed costs {{fmt4}}
Production {{fmt}} · Rent {{fmt2}} · New sites {{fmt3}} · Cost adjustment {{fmt4}}
Total costs {{fmt}} · Daily result {{fmt2}}
```
