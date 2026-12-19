# Advisor execution handover

Branch `rework-advisor-execution`, based on `cb6e0ae265062fa0ba4e2ede791fcabf39894816`. Integrate separately from event generation. No new dependencies or scenario changes.

## Checkpoint 1

Use single-player chief Advisor chat. Try the following with £20m of personal funds and Sophie available.

> Jax, establish a robotics business, invest £20 million, appoint the best available CEO and have Sophie organise a public launch next month.

Check the business account and personal statement, director list, planner and Advisor receipt. Establishment registers a company with the existing setup period. An appointment needs an eligible signed agreement or a Ventures candidate. A tie needs a name. With no candidate, explicitly ask to recruit an excellent CEO for the named company. A launch books a social event. It does not commission a factory, invent attendance or collect donations.

Ask “What's that company's balance?”. Try “move the previous project to Friday afternoon” and “cancel the previous project”. Use Changes to undo the latest message. “Retry” runs pending steps of the latest partial receipt in the same turn.

The automated demonstration in src/runtime/advisorExecution.test.js includes a signed agreement. Run `node --test src/runtime/{advisor*,commitments,roboticistIntegration,recordChanges,companyDesk}.test.js` from a Bash shell with dependencies installed. Checkpoint 1 passed 107 tests locally. No model calls.

Next checks cover the actual 5.4.1 archive with unavailable contacts, recurring conditions, custom AI pacing and saved references.

## Checkpoint 2

Checkpoint 1 is `687ac6fafd612001987ab16bcf90a97d69eba652`. On the fresh 5.4.1 archive P1 has £0 and Sophie is away. Expect a registered business, an empty account, a vacant office and no calendar booking. The archive test reloads the save, credits £30m via the normal money writer, makes Sophie available and retries. It checks for £10m left, one launch and only the vacancy pending. Time does not advance on issue. A second test uses the actual Ventures search and seven-day appointment lifecycle.

### More commands to play

- “Every week if that company's balance drops below £21m alert me” records an alert only.
- “Every month, if that company's balance is below £25 million, switch it to conserve mode” changes the existing policy at a due skip when the balance is low. It stays in that mode until changed. The condition uses a strict comparison and the available balance at settlement. A multi-year skip produces one sample and schedules the next due date without looping over missed months.
- “Show my standing orders” lists active commitments. “Cancel the balance check” stops future checks. Specify “cancel the balance check for Northgate Robotics” if needed.
- “Undo the last order” reverses one independent receipt this turn. Related changes requiring a wider rollback stay in Changes.
- Use the configured manager's name followed by a comma. The assigned intelligence's tier affects setup and recruitment through the existing capabilities code. The default remains JAX. A paused named AI cannot accept a launch.
- “Have her organise a public launch next month” uses a known person from the prior invitation or delegation. A missing or ambiguous reference needs a name.

### Integration

Keep advisor.jsx, advisorCampaign.js, advisorCommands.js, advisorProposals.js, advisorLife.js and commitments.js together. Preserve the existing single-player chief route, actor stamp, player-scoped receipts, record change snapshots and the order of settleCommitments before settleSchedule in gameplay.js. The campaign observer invalidates outstanding requests on A to B to A and unmount. Only explicitly supported conditions execute locally. Unsupported conversation can still use the normal provider. No provider was called during QA.

Add the notice once and keep the English catalogue sorted. Old saves need no migration. A receipt without a company ID cannot resolve “that company” until an explicit order gives it a target. A changed owner or replaced business stops monitoring. The event remains a planner booking. No new world event or article is emitted.

### Verification

Run the following from the branch with Node 24 and npm dependencies installed.

```bash
node --test --test-concurrency=4 src/runtime/{advisor*,commitments,roboticistIntegration,recordChanges,company*,enterprise,schedule}.test.js src/Game/{GameUI,AI}/advisor*.test.js src/Game/AI/householdFiling*.test.js src/Game/GameUI/updates/updateNotices.test.js src/noGradients.test.js src/runtime/i18nCatalog.test.js
npm run build
```

The expanded suite passed 537 of 540 checks, including all 15 new tests. Three source assertions also fail on an untouched archive of cb6e0ae. Reproduce with `node --test src/Game/AI/advisorDiplomaticContext.test.js src/Game/GameUI/advisorRecipientsArchitecture.test.js`. One checks the scope of diplomatic prompt builders. Two check prompt identity and project auto-application in recipient routing. These assertions remain intact for the integration owner. The browser UI and actual provider latency have not been manually exercised. The delayed switch test uses the observer with a mock subscription.

## Checkpoint 3

Runtime checkpoint `458bed89f610e91b6ea73863fba9332d547fa48c` adds the safeguards and recurring checks. The last test now runs a second 5.4.1 example. Begin on 1 January 2016 with £30m fixture capital and Sophie available. Send the four-part order, then “Recruit an excellent CEO for that company”, then the monthly conserve instruction above. Save and reload. Settle commitments and the planner to 5 February 2016. Expect a running business, one CEO, a completed 1 February booking and the conserve policy. The isolated writers leave £10m personal and £20m corporate. A full gameplay skip may also settle expenses and income, which this fixture deliberately excludes.

The integration plan head `304ddae` shares the same base and has no changed files in common. At Event Intelligence head `2db0c49`, only public/lang/catalog-en.json and src/Game/GameUI/updates/notes.js overlap. Keep both notices and their strings when combining. Check the current heads again before integration. No shared branch was merged.

Two baseline checks expect buildAdvisorSystemPrompt to have exactly three arguments in its options object. The call already passes threadId too. The remaining check expects canAdvisorApplyProjectOps directly in advisor.jsx. Verify the recipient route before updating that assertion. These failures do not establish a runtime failure by themselves.
