# What JAX can do while you advance time

Fate London Roboticist 6.5 · 21 December 2026 · `feature/jax-autonomy`

## Give JAX a goal from the main Advisor chat

In a fresh London life, send this as one message.

> Build an advanced AI for research and continue my research on Clinical Research.

Check **Standing orders** in the planner. You should see a build and a research goal. Each can be revoked separately. Advance one month, reopen the save and ask **“What did I miss?”**. Check the actual job in **Workshop** and the discoveries in **Science**.

| Date in the test life | What the saved game showed |
| --- | --- |
| 1 January 2016 | JAX accepted both jobs in one change. Asking “Could I build an advanced AI for research?” beforehand had made no changes. |
| 3 January | The team discovered Memory and Study. |
| 4 January | Researcher1 entered service as an Advanced AI with a research job. Only research permission was enabled. |
| 6 January | The team discovered Chemistry Lab. |
| 8 January | The team discovered Patient Advocacy. |
| 13 January | Clinical Research was complete. The team stopped choosing projects for this goal. |
| 1 February | The reopened save showed both orders done and no remaining standing orders. The AI kept its research job for future projects. |

Dates depend on the science tree, labs, funding, prior knowledge and capabilities in your save. The researcher helps from the date it becomes available. The order leaves existing AIs and their jobs intact.

## Choose how much to delegate

| What you want | What to say | What JAX does |
| --- | --- | --- |
| One technology | “Continue my research on Product Manufacturing.” | Follows the prerequisite chain, including other fields, and stops choosing work once the technology is known. |
| Ongoing work in a field | “Let my research team carry on with Craft.” | Prioritises available projects in the field and their prerequisites. Waits for new work when the field runs out. |
| General research | “Let my research team carry on.” | Keeps selecting available topics across the tree. This gives broader authority and may include subjects you have little interest in. |
| A specialist | “Build an advanced AI for research.” | Builds a new AI and assigns the job automatically. It can speed existing work. This instruction alone starts no paid lab projects. |
| A current report | “What are my standing orders?” | Lists live commitments, including the current research step or a blocker after a skip. Check each account separately for its financial policies. |
| A summary | “What did I miss?” | Reports the latest period's commitment results and missed plans. This is a limited report covering orders and the diary. |
| Stop selecting future projects | “Cancel research on Craft.” | Revokes that order. Use Science to pause an already funded project. Review separate general orders and automatic research settings if you want all labs to stop. |

Use names from **Science**. Existing discoveries count. Cycles, missing prerequisites, grant-only items, unavailable labs and insufficient funds can prevent progress. JAX cannot grant a discovery or unpause a project to get around them. New work uses the existing standard funding rules. Research permission on an AI is separate from your approval to fund the team's work.

The local route handles complete supported requests in a solo, record-keeping chief Advisor conversation. It reads the actual saved orders, with no extra model request or new prompt instructions. A request mixing research with purchases or unrelated business still goes through ordinary reply filing. The same applies to unfamiliar phrasing. Check the saved result before relying on it.

## How this was verified

- The [chat tests](../../src/Game/AI/advisorRoute.test.js) exercise the send function and the production conditions that select local handling with ordinary filing enabled. They check questions, quotes, mixed messages, delayed writes, cancellation, undo, retries and other speakers.
- The [simulation tests](../../src/runtime/researchOrders.test.js) cover the planner, same-skip follow-through, funding, permissions, forecasts, saves, separate players, capacity and the handover date. See the [research planner](../../src/runtime/researchOrders.js) and [science settlement](../../src/runtime/science.js).
- A separate temporary headless probe used the 6.5 archive, London start form, starting kit, real save writer and a fresh process for the skip and reload. It used the chat harness with ordinary filing enabled and a quiet mock timeskip. The research instruction and follow-up reports used zero provider calls. The initial question used one mock reply. No live model or browser was used.
- The 413 targeted tests passed with zero skips, including update notices, translation catalog coverage and the gradient check. These commands use a Bash shell at the repository root.

```bash
OH_QA_ROBOTICIST=6.5 node --test src/runtime/{advisor*.test,aiDevelopment.test,ais.test,autonomousLife.test,commitments.test,companyDesk.test,delegateInitiative.test,delegates.test,delegationStress.test,mirrorInitiative.test,enterprise*.test,investments.test,venturesRun.test,skipConsistency.test}.js src/Game/AI/{advisorFiling,advisorFilingQueue,advisorReliability,advisorRoute,advisorTransactions,lifeAdvisor,lifeOrderLevers}.test.js src/runtime/{ventures,socialManager,researchOrders,science}.test.js src/Game/GameUI/companyDesk.test.js src/Game/GameUI/updates/updateNotices.test.js src/noGradients.test.js src/runtime/i18nCatalog.test.js src/runtime/eventIntelligence.test.js src/Game/AI/lifeFocus.test.js
```

## Earlier autonomy audit

The rest of this document records the [earlier development build](https://github.com/HazePURPLEx/open-historia-haze/tree/427506e4ee1c85200069da0674768ae51a9582b1). Its figures are historical.

**Correction to the earlier chat evidence.** The first mock harness supplied the command executor directly to the send function. In a normal London life that build usually routed messages through the provider's record lines instead. The old examples below demonstrate what the executor and simulation could save. They do not establish that an ordinary live reply would create those orders. This branch adds reliable local handling for the research instructions and reports above. It leaves broader company, trading and relationship filing unchanged.

**Give JAX the order once, then check what was saved.** An active standing order can run across multiple skips and reloads. A completed task stops. Some ongoing permissions live with the company, venture or AI, outside the standing orders list.

The 6.5 scenario asks JAX to work quietly and report when asked (chat rules 3.2 and 5.2). Silence alone tells you little. Game time advances the work. Leaving the app open for an hour does not advance a month.

## Earlier compound-order test

Use the main Advisor and send the following as one message. This is the wording exercised in the mock chat test.

> Establish a robotics company, recruit an excellent CEO, continue developing my advanced AI, arrange Sophie's charity event and keep my evenings free for my family. Handle routine decisions yourself.

Open the planner's **Standing orders** and the company record before skipping. Look for the company, separate jobs for recruitment, AI and the event, protected evenings and routine authority. The initial registration should already be visible. The earlier question “What if I started a robotics company?” made zero writes with the same neutral mock reply.

Advance from 1 January to 1 February 2016. Save and reopen. Here is what to look for.

| Where to check | Result in the reopened test life | What still needs you |
| --- | --- | --- |
| Businesses | Northgate Robotics was running with JAX as manager, a 5/5 CEO and £0 in the company account. | Fund the company for factory setup. Check production and payroll separately. |
| Workshop | One Advanced AI was ready. Its job was blank. | Choose a job and review permissions. Building an AI alone did not put it to work. |
| Planner and event history | Sophie's fundraiser was marked done. | Check the organiser and the result. Money raised for the cause belongs to the cause. See the availability issue below. |
| Calendar | Family evenings remained protected. | Arrange specific time together if you want an outing or visit. An open evening alone proves no relationship gain. |
| Standing orders | The four delegated tasks were done. Routine authority and family protection remained active. | Change those permissions when your plans change. Reissuing the whole instruction risks starting fresh work. |

The test life also received the three separate orders below before the first skip. The same four finite tasks completed in a separate run without the research order. Names and amounts are examples from these saves.

## Orders worth keeping

These three messages used the earlier harness with the executor enabled and a mock reply containing no record lines. The engine saved each order. Use the actual company name if the reference is ambiguous.

| Send once | What keeps happening | How to check or stop it |
| --- | --- | --- |
| “Let my research team carry on” | The team can start available research when idle and continue across skips. A valid focus gets priority. Without one, an available low-tier topic can win. | Inspect the active topic and discoveries in Science. Review the research order in Standing orders. |
| “Every month, if that company's balance is below £25 million, switch it to conserve mode” | JAX monitors the company account. In this example the first check was due on 1 February. Weekly checks and alert-only responses also exist in the command handler. | Check the next due date and actual company policy. “Cancel the balance check” ended monitoring in a command test. The existing strategy remains. |
| “Give JAX a £1k trading mandate in robotics and energy, keeping £1k in my account” | JAX can invest within the mandate when cash is available. Reviews use a 91-day interval. The floor limits purchases. Ordinary expenses can still take your bank balance below it. | Inspect holdings and bank entries. “Stop the trading mandate” ended the mandate and kept the shares in a command test. |

**Research and AI development are separate.** In the chat run, discoveries went from 3 to 14 by 1 February. Investigative Reporting was still in progress at 80.77%. In the comparison without a research order, discoveries were still at 3 on 1 April despite completion of the Advanced AI. In a direct test, unfocused research started with Basic Fitness. Choose a focus if you care which field advances.

**Ask for an update, then check the records.** “What are my standing orders?”, “What did I miss?” and “Show my portfolio” produced reports in direct command tests. The missed-work report covered the last period. The chat route answered the standing-orders question with only the mock's “Understood.” and made zero writes. A native report existing in code does not guarantee that every chat response displays it.

## Who has permission to do what?

“Handle routine decisions yourself” let JAX finish recruitment without waiting for another instruction in this example. It can also help with scheduling conflicts and set up a manager for a newly delegated company. Check these controls separately when changing your mind.

| Control | Scope and limits | How to take control back |
| --- | --- | --- |
| [Standing orders](../../src/Game/GameUI/standingOrders.jsx) | Calendar protection, invitations, reminders, jobs, watches and routine authority have individual records. An invitation can have its own answer and reminder. | Cancel or revoke the individual item. Check open jobs separately from routine authority. |
| [Company management](../../src/Game/GameUI/companyDesk.jsx) | Each company has its own strategy, manager, protected cash, spending ceiling, expiry and permissions to hire, market or expand. Existing obligations reduce available funds. A CEO and a named manager can coexist. | Review the manager and revoke or change the company policy. Check outstanding commitments and pending projects. |
| [Venture management](../../src/Game/GameUI/ventures.jsx) | **Hand it to JAX** or the displayed manager enables eligible updates, staffing and marketing. The player still controls release and pricing. | Use **Take it back** for that venture. |
| [Payroll](../../src/runtime/advisorEmployment.js) | A qualifying controlled company can have a payroll delegate and a dated handover. Changing the responsible person leaves the existing salary calculation in place. | Check the company and effective date. Revoke the payroll delegation separately. |
| [Custom AIs](../../src/runtime/aiOrders.js) | A built AI has its own job, specialisation and permissions for research, management, trading, hiring and spending. | Review its Workshop record. Pausing can revoke work already delegated to that AI. After resuming, check which assignments need reissuing. |
| [Trading](../../src/runtime/enterprise.js) | The mandate has its own budget, sectors and floor. An investment decision and an ordinary bill use different rules. | Stop the mandate and decide separately whether to sell existing holdings. |

A direct cancellation test revoked routine authority on 1 January. The saved company manager was still JAX and the already accepted CEO search still completed. Treat cancellation as a change to future permission. If you want to stop everything, check each outstanding job, account and mandate.

Some autonomous activity comes from other systems. [Mirror initiative](../../src/runtime/mirrorInitiative.js), [personal life](../../src/runtime/personalLife.js), [standing protection](../../src/runtime/standingWatch.js) and a [paid social media manager](../../src/runtime/socialManager.js) have their own rules. A development during a skip does not by itself establish that JAX ordered it.

## Same January save, different April outcomes

For this comparison I used the command executor directly. I saved the compound order, the trading mandate and the balance watch, then copied the save **before** advancing. Both copies started with £2,940 on 1 January 2016. Neither had the separate research order. All skips used quiet mock replies with no generated events.

| Reopened on 1 April 2016 | Three skips of 31, 29 and 31 days | One skip of 91 days |
| --- | --- | --- |
| Personal cash | £6.20 | £247.39 |
| Purchases under JAX's mandate | Four purchases costing £977.39 | None |
| Market value of those shares | £999.28, up £21.89 | No holdings |
| Family evenings protected | 31 + 29 + 31 | 91 |
| Company balance watch | Three logged checks, first on 1 February | One logged check on 1 April |
| Final policy and next check | Conserve, 1 May | Conserve, 1 May |
| Charity event on 23 January | 117 guests, £29,250 raised | 108 guests, £27,000 raised |

Both saves recorded a running company on 3 January, an Advanced AI on 4 January, the same 5/5 CEO on 7 January and a booking on 15 January for Saturday 23 January. The director record listed £220,000 a year. The company balance was £0. An appointment and salary figure alone do not prove wages were paid.

**Why the cash differs.** The [skip sequence](../../src/Game/AI/gameplay.js) settles personal expenses for the period before [mandate purchases](../../src/runtime/enterprise.js) check available cash. In the first monthly skip, £917.26 of costs left £2,022.74. The purchases left £1,045.35. Later bills took that below the floor. In the single skip, £2,692.61 of expenses had already left only £247.39 when the mandate checked cash. Shorter skips let you inspect the first review before more bills accrue. The result depends on the save.

**Why the event figures matter.** The [event calculation](../../src/runtime/commitments.js) uses 60 plus three times the player's [public profile](../../src/runtime/capabilities.js), rounded to a whole guest, with £250 raised per guest. The two outcomes imply different profile inputs. The audit did not isolate the earlier source of that difference. The completed event remained in the order history in both copies. Its old plan was absent from the monthly copy's current planner by April.

## Where a promise needs checking

1. **Sophie's availability.** In the London start she was listed in the Circle. Her Mirror record had `back: false` and `knows: "no"`. “Have Sophie organise a public launch next month” was refused because she was away. On separate copies of that starting state, “Invite Sophie for Friday and remind me an hour before” was accepted and the charity order went through. Her return flag was still false in April. The [delegation code](../../src/runtime/commitments.js) checks absence on the next-month path. Clarify which remote activities are allowed and check availability, knowledge and willingness consistently for in-person work.
2. **Standing authority is distributed.** The routine policy, an active task, a company manager, a venture switch and a mandate have distinct lifetimes. A useful improvement would show the effects of revocation before the player confirms it, with separate choices for pending work and existing permissions.
3. **Broad wishes need a saved rule.** “Maintain £10 million in available personal funds”, “Automatically reinvest surplus business profits”, “Buy suitable properties when opportunities arise” and “Protect my civilian identity” returned no dedicated order from the isolated command executor. Other filing paths can handle individual actions. Check for a saved trigger, limits and a next action before relying on a permanent policy.
4. **Reporting depends on the route.** Show the current orders, due dates, blockers and last receipts directly from saved state when the player asks. Keep the 6.5 preference for silence between requests.

### Suggested regression priorities

- First compare the cash available **on each review date** across equivalent skip lengths. Check debits, share quantities, reserves, later bills and repeat settlement. Use the same dated approach for event reach and missed monthly checks.
- Test the same named organiser while away, returned, unavailable and willing to act remotely. Check the calendar, contact knowledge, money and event outcome after reopening.
- Revoke one permission at a time. Verify the exact jobs still running, the ones stopped and which earlier transactions remain. Test an unfunded company separately from a funded one.
- Exercise questions, proposals, explicit instructions, corrections and retries through the same chat path. A successful reply alone should never satisfy the test.

## Evidence and limits for maintainers

The [6.5 scenario](../../scenarios/Fate-London-Roboticist-6.5-Scenario.zip) supplied the London start and its capabilities. This test life had future knowledge through 2115 and Core Advisor pace ×4 for applicable delegated work. Other scenarios, assignees, funding and learning rates can change outcomes. The example does not grant every AI that speed.

| Evidence | Method |
| --- | --- |
| Mock chat | Used the [Advisor route test](../../src/Game/AI/advisorRoute.test.js) harness around the real send function, splitter, command execution and reply settlement. The mock answered “Understood.” The harness captured writes in memory, then saved the resulting world through the canonical server writer. |
| Persistence | Used an isolated data directory and the London start procedure adapted from the [scenario demo](../../scripts/demo/nativeEvents.mjs). Advanced with `simulateTimelineJump` in a fresh process and reopened the canonical bundle from disk. The probes used the London start form, installed the starting kit and ran with native event cards off. The extra audit probes were temporary. |
| Direct probes | Tested [command handling](../../src/runtime/advisorCommands.js) on copies. Replaying just the January commitment settlement after JSON round-trip and normalisation yielded zero new report entries, one business, one AI and one event plan. This check covers commitments only. |
| Source review | Traced [saved tasks](../../src/runtime/commitments.js), [company limits](../../src/runtime/companyDesk.js), [venture automation](../../src/runtime/ventures.js), [research](../../src/runtime/science.js) and [AI permissions](../../src/runtime/ais.js). Controls listed from code were not all played through. |

**336 targeted tests passed, zero failed or skipped** across the two commands below. These commands rerun the repository suites. To repeat the separate gameplay comparison, use the orders and save split above. Use a disposable life and mock replies only. This was a headless audit with no live model, paid calls, browser run or full test suite. It does not measure model interpretation of arbitrary wording.

```bash
export OH_QA_ROBOTICIST=6.5
node --test src/runtime/{advisor*.test,aiDevelopment.test,ais.test,autonomousLife.test,commitments.test,companyDesk.test,delegateInitiative.test,delegates.test,delegationStress.test,mirrorInitiative.test,enterprise*.test,investments.test,venturesRun.test,skipConsistency.test}.js src/Game/AI/{advisorFiling,advisorFilingQueue,advisorReliability,advisorRoute,advisorTransactions,lifeAdvisor,lifeOrderLevers}.test.js
node --test src/runtime/{ventures,socialManager}.test.js src/Game/GameUI/companyDesk.test.js
```

The earlier audit was documentation only. The research update at the top of this guide is on the separate feature branch.
