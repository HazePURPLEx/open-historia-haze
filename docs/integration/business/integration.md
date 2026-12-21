# Business integration · Agent 1

21 December 2026 · `business/integration` · fork only · base [8719ea39](https://github.com/HazePURPLEx/open-historia-haze/commit/8719ea392727637d2c2788d55c9f799a05bc9b3c) · [shared plan](https://github.com/HazePURPLEx/open-historia-haze/blob/cbcc449111d23292bf932b371d1758b50973e946/docs/integration/business/README.md)

## For the owner

This branch is a work in progress. Trunk stays unchanged. The first goal is one week of company decisions with matching accounts, staff, customer numbers and offers across all screens.

## Resume after a pause

Use the latest commit on this branch and read this file plus the linked plan. Verify the current heads of the four branches and trunk on GitHub. Compare each with the shared base. Keep incomplete branches separate. Read the agents' reports under `docs/integration/business/` on their own branches, then verify their tests and recorded results independently. Continue with the first unfinished item below. Never publish the owner's export or logs. Use synthetic fixtures and mock AI only.

| Branch | Handoff | Integration status |
|---|---|---|
| business/growth | growth.md | Pending review |
| business/management | management.md | Pending review |
| business/finance | finance.md | Pending review |
| business/integration | integration.md | Checkpoint 3 · ordinary reply guard |

## Interface confirmation

Agent 1 accepts the four interfaces in the linked plan. Pass the per-venture controls to the predictor and settlement, key arrears by venture ID, use the same authorised offer operation in chat and panels, and inject the cash reader into the summary. Providers own the new exports. Do not import a missing module into a runnable branch.

## Work queue

1. Reproduce an inconsistent company action on trunk, add a regression test and repair the shared path. Check held orders, confirmations, retries, reload and undo.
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
