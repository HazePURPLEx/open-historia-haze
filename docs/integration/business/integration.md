# Business integration · Agent 1

21 December 2026 · `business/integration` · fork only · base [8719ea39](https://github.com/HazePURPLEx/open-historia-haze/commit/8719ea392727637d2c2788d55c9f799a05bc9b3c) · [shared plan](https://github.com/HazePURPLEx/open-historia-haze/blob/cbcc449111d23292bf932b371d1758b50973e946/docs/integration/business/README.md)

## For the owner

This branch is a work in progress. Trunk stays unchanged. The first goal is one week of company decisions with matching accounts, staff, customer numbers and offers across all screens.

## Resume after a pause

Use the latest commit on this branch and read this file plus the linked plan. Verify the current heads of the four branches and trunk on GitHub. Compare each with the shared base. Keep incomplete branches separate. Read the agents' reports under `docs/integration/business/` on their own branches, then verify their tests and recorded results independently. Continue with the first unfinished item below. Never publish the owner's export or logs. Use synthetic fixtures and mock AI only.

| Branch | Handoff | Integration status |
|---|---|---|
| business/growth | growth.md | bbb8fe01 merged (checkpoint 6) |
| business/management | management.md | 76ccdb74 merged (checkpoint 6) |
| business/finance | finance.md | 21d39313 merged (checkpoint 6) |
| fix/advisor-filed-records | ../advisor-filed-records.md | f5be733a merged (checkpoint 6) |
| business/integration | integration.md | Checkpoint 6 · combined, verified and **merged into the trunk** (21 December, owner's go-ahead). Resume there |

## Interface confirmation

Agent 1 accepts the four interfaces in the linked plan. Pass the per-venture controls to the predictor and settlement, key arrears by venture ID, use the same authorised offer operation in chat and panels, and inject the cash reader into the summary. Providers own the new exports. Do not import a missing module into a runnable branch.

## Work queue

1. Done for the local transfer approval and ordinary stale-reply paths. See checkpoints below.
2. Verify and connect each available provider, recording exact SHAs. Finance, management, then growth. Reconcile the synthetic week in the plan.
3. Run mock request comparisons including summaries, browser checks, legacy saves privately, build and suite. Integrate the notice, catalog and evidence with the combined candidate. Record any skipped paths or failures before release.

## Tests and player impact

### Checkpoint 1 · held funding

The first write of a confirmed £200 proposal originally saved the confirmation with the company still at £1,000. A quality change from the same hypothetical question had already applied. Three regression checks failed on that path.

- In the local chief composer, a held transfer now goes through the existing filing and character writers in the same mutation as the approval. The proposal ID, date, amount, posting and both balances are checked. A failed transfer leaves the bundle held. Undo covers the proposal and recorded effects together.
- Structured venture, deal and investor updates are held during discussion. A pending company payment puts its status before the model's prose. The model can still make unverified claims. No historical entries are rewritten.
- Synthetic test with a product update and a company move, “Could I afford to do this?” then “Do it”. The company went from £1,000 to £1,200 and personal funds from £500 to £300 once. Reopening and undo restored the balances and product quality. Replaying the undone approval did nothing. An independent approval worked.
- 103 passed with `node --test src/Game/AI/{businessConfirmation,advisorRoute,advisorFiling,advisorFilingQueue,householdFilingProposals}.test.js src/runtime/{advisorProposals,advisorCommands,advisorSaveContinuity,recordChanges}.test.js`. Mock and local tests, including a source check of the UI call site. Browser and combined checks still pending. Baseline nativeEvents.sh captured two mock requests.
- Resume with the multi-window recap (a £70 month plus a £140 month showed £140), controls, arrears and provider review. Check ordinary delayed replies as well as explicit approval. Keep notice and visual evidence with the combined candidate. No trunk merge.

### Checkpoint 2 · skip settlement and recap

First code checkpoint [fcec80ef](https://github.com/HazePURPLEx/open-historia-haze/commit/fcec80ef099ee74685df49f80f718f3317bd470c).

- Reproduced the missing month and now get £210 for £70 plus £140. The live skip totals by venture ID in pennies across settlement windows even beyond the saved history limit. The recap carries only the result. Arrears follow a venture ID with a unique-name fallback for older entries. Replaced a source test that required matching debts by name with a call-site check and actual debt and settings assertions.
- Forecast and actual settlement pass management controls. The full controls test needs Agents 2 and 3. Long forecasts still use one projection over the whole interval. Settlement uses monthly windows.
- 147 passed with the plan's business, UI, catalog, gradient and notice checks plus businessPeriod, recap, projectOpSchema and foldedSkipSent. The shell demo against 6.5 matched the baseline. Run the same command with `NE_VARIANT=business` on both sides using this checkpoint's demo script to test 6.6. Two 7-day jumps per scenario. Prompt, history and schema hashes matched each of the four corresponding requests. Both 6.6 requests included the history field. Company books reconciled to £324.14 then £509.87. Mock transport and the existing stubbed map loader only. No claim about all prompts or gameplay under the pending provider branches.
- Resume with the ordinary reply guard. Recheck all provider heads and reports. Cross-branch integration, UI evidence, update notice, build and final suite are open.

### Checkpoint 3 · ordinary replies

- The same synthetic company payment in an ordinary reply could arrive after a time skip and post £200 on the wrong turn. The live solo chief now captures the turn before the provider call and checks it again inside the queued filing. The missed-records check verifies the originating turn before starting. Undo invalidates the saved scope even if the date and round have not changed. No new prompt fields.
- 118 passed with `node --test src/Game/AI/{advisorRoute,recordCheckScope,skipRecordsCheck,businessConfirmation,advisorFiling,advisorFilingQueue,householdFilingProposals}.test.js src/runtime/{contactsReview,recordChanges,advisorProposals,advisorCommands,advisorSaveContinuity}.test.js`. The mock route tested an ordinary company transfer, advancing the turn, and undo, with the missed-records option both ways. It captured the checker scope, not a second real provider request. Checkpoint 2 [accf3fa1](https://github.com/HazePURPLEx/open-historia-haze/commit/accf3fa19ede16af1502cae83f7d81dacf55a239) contains the skip and recap changes.
- Next review Agent 2's [bbb8fe01 handoff](https://github.com/HazePURPLEx/open-historia-haze/blob/bbb8fe01bc8dcd7ea9f62566d3888e1cf5195272/docs/integration/business/growth.md). Check launch regression and catalog, then recheck management and finance. No provider branch has been merged.

### Checkpoint 4 · first combined trial, 21 December

First three code commits [fcec80ef](https://github.com/HazePURPLEx/open-historia-haze/commit/fcec80ef099ee74685df49f80f718f3317bd470c), [accf3fa1](https://github.com/HazePURPLEx/open-historia-haze/commit/accf3fa19ede16af1502cae83f7d81dacf55a239) and [64bf7056](https://github.com/HazePURPLEx/open-historia-haze/commit/64bf70564e13bf8d3228e4d01901a7a6850ca411). The test harness and fixed-week check are included with this report.

**For the owner.** In a disposable 6.6 game, a company started with 40 staff. Its CEO chose 41. A second suggested hire and a heavy campaign in the skip did not override the decision. The game kept the updated customer count of 210,000 and posted one £28,700 payroll bill with no promotion cost. In the separate fixed week, personal funds ended at £300 and company cash at £1,410. Trading generated £210 of the £410 increase. Declining an investor kept ownership at 90%. The fixed example uses the existing investor screen's operation only. Cross-screen refusal still needs finance.

**Reproduction.** On a disposable checkout of this checkpoint, overlay the changed source files from growth `bbb8fe01bc8dcd7ea9f62566d3888e1cf5195272` and management `bd74b8c676f4322cccdd0ee9919e447c56b984bf` relative to the shared base. Both were tested locally. Neither has been merged here. Apply `git apply docs/integration/business/provider-checks.patch` to that combination before testing. When integrating later heads, recheck for overlap and add any newer strings. Remove the patch once its fixes are in the actual source.

- P1 · Growth changed the launch rule but personSkipIntegration still expected 264,698 users after a later quality edit. Reproduced 1,017. Patch checks ordinary growth, a real 95-quality debut and the explicit audience case.
- P1 · The combined English catalog lacked 25 growth entries and one management entry. Patch adds only those 26. Rebuild the catalog after the remaining UI work.
- P1 · Finance unavailable. Still need the shared offer resolver in chat and panels, refusal of both linked views, cashDeltaOf injection into the desk and evidence for equity, payment cadence and acquisition cases. Check Agent 3's final UI and the treasury interfaces before changing shared call sites.
- P2 · Multi-window forecasts still project in a single interval. Compare forecast against monthly settlement after provider integration. New native business events remain in milestone 2.

**Tests.** 301/301 targeted checks passed on the local combination with the patch. The earlier 300/301 run exposed the extra management string. Run from the root with Bash.

```sh
node --test --test-concurrency=2 src/Game/AI/{businessWeek,advisorRoute,recordCheckScope,skipRecordsCheck,businessConfirmation,advisorFiling,advisorFilingQueue,householdFilingProposals,projectOpSchema,foldedSkipSent}.test.js src/runtime/{contactsReview,recordChanges,advisorProposals,advisorCommands,advisorSaveContinuity,companyManagement,personSkipIntegration,ventureGrowth,ais,businessPeriod,recap,companyDesk,ventures,venturesRun,ventureLaunch,ventureTypes,staffing,tax,businessGaps,deals,companyWorth,investors,i18nCatalog}.test.js src/Game/GameUI/{companyAccount,companyDesk,updates/updateNotices}.test.js src/noGradients.test.js
NE_VARIANT=managed bash scripts/demo/nativeEvents.sh /tmp/managed.jsonl
NE_VARIANT=business bash scripts/demo/nativeEvents.sh /tmp/business.jsonl
```

The managed fixture needs both providers. Two weeks reconciled to the books. The ordinary business fixture again matched both baseline 6.6 request manifests including history folding. No real model calls. Private, read-only save replays checked retained books, ownership and audience, retry of the same period, launch behaviour and staffing. Do not copy the save into this repository.

The first local build reached chunk rendering but Vite rejected a symlinked HTML entry outside the temporary checkout. With ordinary project files restored, the local combination passed `NODE_OPTIONS=--max-old-space-size=8192 npm run build` in 2m 52s. Vite reported large chunks and import warnings.

**Still open.** Full-suite baseline comparison, final integrated build, desktop and phone checks, live main-composer tests with a mock provider, demand for any extra prompt tokens across all paths, notice, screenshots and release approval. Keep the owner’s trunk untouched. No provider branch changes.

### Checkpoint 5 · superseded by checkpoint 6

The test patch and mock weeks are in [0f26bb64](https://github.com/HazePURPLEx/open-historia-haze/commit/0f26bb64c7b365001424de4436133cbeb753ad79). Use the latest integration branch, then check for the finance handoff and final management changes first. Retain the three-way trial instructions above for comparison. Do not use the trial as a release build.

Run `node scripts/demo/businessYears.mjs` after overlaying the growth and management revisions in checkpoint 4. This pure local test runs 36 monthly windows with the same product in separate runs, identical except for the auto-management switch. Both have a CEO, 205,000 subscribers, £5 per month, 70 quality, marketing off and £500,000 opening cash. It excludes tax, director pay, deals and story changes. Every window reconciled. Exact retries issued no new payments. Closing figures matched a second run reopened halfway through. The recap covered 36 months with only 24 retained history rows.

| Auto-management | Final users | Quality | Staff | Operating result over three years |
|---|---:|---:|---:|---:|
| On | 25,770,324 | 100 | 5,085 | £1,562,851,731.08 |
| Off | 572,389 | 67 | 111 | £58,639,042.50 |

P2 · Product balance for Agent 2. The venture manager adds quality every 14 days and the growth formula compounds. This test shows a roughly 45-fold difference in final users with no paid marketing. Review automatic updates and quality progression before proposing a balance change. No new penalties or growth limits were added.

**Management follow-up.** Replaced the earlier management runtime in the local trial with `28bed685748751415d2950f51fa66a3d81bd5d6e`. The same focused command passed 304/304. The three-year comparison was unchanged. The production build above was on the earlier runtime. Rebuild when all three providers are integrated. Continue from this branch, with no need to recreate completed Agent 1 fixes.

### Checkpoint 6 · combined branch verified · resume here

21 December 2026, 18:50–19:40. **Who did what.** Agent 1 (Astra) wrote checkpoints 1 to 5 and ran out of usage. Agent 3 (Astra, management) then took over the integrator role and made the four commits from 18:13 to 18:33 without updating this report. Agent 4 (Claude Opus 5.5, finance) took over integration from 18:50 at the owner's request, verified the result and wrote this checkpoint.

**For the owner.**
- Growth, management, finance and the Advisor-records fix are all on this branch. All four are ancestors of its head, so nothing still waits to be merged.
- On this branch the full suite fails only on the 24 known failures, and the build passes. The mock AI sends exactly what the base sends.
- Not yet done: a check in a real browser with a disposable 6.6 game, and your two decisions below.
- The trunk (`8719ea39`) is untouched.

**What Agent 3 did as integrator** (verified here, not changed):
- [8b39d964](https://github.com/HazePURPLEx/open-historia-haze/commit/8b39d964) brought in finance, management and growth.
- [5dcf2a8d](https://github.com/HazePURPLEx/open-historia-haze/commit/5dcf2a8d) brought in `fix/advisor-filed-records`. It joined that branch's `applyDealOps` read order and payroll guard (`onPayroll`, `salaried`) with finance's schedule and offer-linking code.
- [e413a3f1](https://github.com/HazePURPLEx/open-historia-haze/commit/e413a3f1) did several things:
  - growth now follows assigned work;
  - chat and both panels decide investor offers through `resolveBusinessOffer`;
  - a deal window already settled is not paid again (`settledThrough`), which retries needed;
  - linked deal copies are left out of the Advisor's and the skip's deal blocks;
  - a `[DEAL]` line naming a party with an open investor offer is refused unless it matches an existing deal by exact `about`;
  - 79 catalog strings and the `2026-12-company-week` notice.
- [ec1c527d](https://github.com/HazePURPLEx/open-historia-haze/commit/ec1c527d) keeps existing delegation scopes when a reserve is edited, and holds manual staffing through review.

**Changed in this checkpoint.**
- **`src/runtime/press.test.js`:** "a signed deal brings people by the partner's size…" settled the same one-day window (1 to 2 January) thirty times and expected a month of growth. Since `settledThrough` (e413a3f1), that is one window retried thirty times, so it now pays and brings people once. That is what the plan asks of retries. The test now walks thirty consecutive days, and checks that thirty retries of one day count as one day. No game code changed.
- **`provider-checks.patch` removed.** Both of its hunks are in the source: it applies in reverse cleanly and no longer applies forwards. Its own note said to remove it then.

**Tests.**
- **Full suite** (`node --test "server/**/*.test.js" "src/**/*.test.js"`) on `ec1c527d`: 13,833 tests, 13,805 pass, 25 fail. That is the 24 known by name (22 interface language packs, the institution translations, the multiplayer projection test) plus the press test above, which passes with this checkpoint's fix (27/27 in `press.test.js` and `deals.test.js`).
- **The focused business command** from checkpoint 4, plus `householdFilingLabels`, `businessOffers`, `businessAccounts` and `corporation`: 345/345.
- **Build:** `NODE_OPTIONS=--max-old-space-size=8192 npm run build` passed in 2m 42s, with the usual large-chunk warnings only.
- **Mock AI** (`scripts/demo/nativeEvents.sh`, this branch's demo script run on both sides, base `8719ea39` and this branch):
  - **`baseline` (6.5):** 2 calls each, payload hashes identical (`963cc5f3cc63`, `7b12e70f99a6`).
  - **`business` (6.6):** 2 calls each, payload hashes identical (`29a68271b57b`, `a4dbc365bf93`), and the company books reconciled to £324.14 then £509.87 on both sides.
  - **`managed`:** runs on this branch only, because it needs the providers. 2 calls; its assertions passed: 41 staff, one £28,700 payroll bill, 210,000 users, no marketing, books equal to the balance after both weeks.
  - **Not captured:** the 6.6 business chat, background checks and summaries.

**Decisions for the owner:**
1. **Deal copies of investor offers. Decided 19:10: "Fix it so companies can come back".** Done in [1654b0bc](https://github.com/HazePURPLEx/open-historia-haze/commit/1654b0bc), replacing e413a3f1's block on every line naming a company with an open offer:
   - A company with an open investment offer can come to him with anything else (a licence, a client, other money), in chat and in a skip, and it is kept as an ordinary deal.
   - A line that **is** that investment is linked to the offer and never kept as payable money. That means the exact company (whole name, or the part before its comma) and the offer's exact amount, or the offer's id. It is joined to the card this reply opened, or a card is made for it.
   - Once the offer is refused or gone, the same company and the same money are an ordinary new deal.
   - Investor cards still show on the Deals tab by themselves.
   - Tests: `businessOffers.test.js` ("skip and chat echoes never create a payable copy…", rewritten for the link; "a company with an open offer can still come back…", new). A line was added to the `2026-12-company-week` notice.
2. **Old offers' ownership. Decided 19:32: "Forget saves, we will start a new game."** No change: every offer in a new game carries `basis: "company"` and works the new way (an issue dilutes everyone, 81/9/10). The old rule stays only for offers in old saves, which the owner will not use. Background, for the record: An offer saved before the finance change and taken into the company keeps its old result: only his stake shrinks, and the investor gets a part of his part (81/10/9 instead of 81/9/10). `corporation.test.js` pins it. Change it, or keep it?

**Still to do before release:**
- the browser proof in the plan, on a disposable 6.6 game;
- the same privately on a legacy save;
- mock captures of the chat and summary paths;
- desktop and phone screenshots of the combined screens (each provider's own are in their reports);
- the owner's two decisions;
- the owner's approval.

No trunk merge.

**Merged into the trunk.** At 19:10 the owner said "Yes, merge it". After 1654b0bc:
- **Full suite:** 13,834 tests, 13,807 pass, exactly the 24 known failures by name.
- **Build:** passed (2m 49s).
- **The merge:** `fix-advisor-integration` was fast-forwarded from `8719ea39` to this branch's head, with no merge commit and no conflicts. `release` is untouched. START-HERE.md is updated.

Still open after the merge: the browser proof on a new 6.6 game (no legacy save: the owner starts a new game), the chat and summary mock captures, and combined screenshots.
