# P0 · Restore Advisor gameplay in Open Historia Haze

**Send this whole brief to all four agents. Assign each agent one numbered role.** The integrator starts immediately by pinning the base. The three workers then proceed in parallel.

**Repository** [HazePURPLEx/open-historia-haze](https://github.com/HazePURPLEx/open-historia-haze)  
**Objective** A player can describe an action naturally, see the real result on the relevant screen and reload the game with that result intact. Discussion alone changes nothing. Restore this throughout the Advisor, including the first turn.

## Why this matters to players

**The Advisor is the player’s primary way to play the game.** Players should be able to describe what they do in ordinary language without learning special commands or manually updating their records.

> I buy a winter coat for £80, put it on and head out for dinner.

The Advisor can narrate that whole sequence while the player’s balance, inventory and outfit stay unchanged. The safeguards against invented actions went too far. When the command parser misses a genuine action, the conversation can continue while the simulation falls behind.

With enough money, the player should see one £80 debit and one new coat, already worn. Asking “What would an £80 coat cost me?” should leave everything untouched. Heading out for dinner alone gives no authority to charge for a meal.

- Keep discussion, hypothetical examples and drafts read-only. Recognise actions the player actually performs in roleplay, even in unfamiliar wording.
- Validate each authorised action and save it once. Tell the player what succeeded, what failed and what still needs a decision.
- Use the saved result in later conversations and time skips. Reload must preserve it, and undo must restore the prior state.

Keep the existing safeguards, automation and simulation improvements while restoring that freedom to play.

## 1. Integrator · Establish the failing case and coordinate the release

1. Read AGENTS.md, inspect current branch heads and recent commits. Identify the owner's actual integrated game branch. Last inspected living-world-integration revision was `4567056f1c5b40ad3a0ff9054bf7309169ac0fb3`. Verify whether a newer revision supersedes it. Publish the exact base SHA to all workers. Use separate repair branches off that SHA. Suggested integration branch is `fix-advisor-integration`. Preserve all existing work. No merges into shared branches.
2. Inspect [the regression commit](https://github.com/HazePURPLEx/open-historia-haze/commit/7e93c58ce03b8ff2fe37d5f55a3c17bbd632b731) against its first parent. Do not revert the whole commit. It also contains working business and financial changes.
3. Obtain both Roboticist ZIPs and extract scenario.json from each. [6.0 is available here](https://github.com/HazePURPLEx/open-historia-haze/blob/514e1d91b8a4e849fdcde4c3f154836e3b2cf012/scenarios/Fate-London-Roboticist-6.0-Scenario.zip). Use it as a test fixture if absent from the game branch. Ignore the unrelated bundled Fate scenario.
4. Reproduce before editing. Run the real start form and mock the provider's completed response with a valid passport record and narration. Capture the saved character sheet after reopening. Repeat with an explicit purchase and its hypothetical equivalent. Give the workers the failing tests and agree on one shared turn ID, the authorised action scope and how confirmed changes are returned to the UI.
5. Own shared UI wiring in src/Game/GameUI/advisor.jsx, cross-system tests and release notices. Workers own the modules below. Agree on interfaces before touching shared files. Integrate only into the repair candidate. Run the release checks in section 5.

### Evidence for all agents

- In src/Game/AI/main.jsx, the earlier Advisor path called fileHouseholdReply and could run autoCheckRecords. The cited change replaced that path with discussionReply(answered), which filters record-bearing lines. It also changed group processing and removed direct filing of typed record lines.
- src/Game/GameUI/advisor.jsx sends the start form through chat after filing the form's own lines. Both Roboticist versions still instruct the first response to add clothes, gear and documents. src/runtime/ruleSections.js stops sending that section after the first Advisor answer. There is no automatic second chance through those instructions.
- Recognised commands can still reach executeAdvisorCommand. In the inspected build, advisorIntent recognised “Jax, establish a robotics business” but returned null for “I buy a navy winter coat for £80 and put it on.” A parser miss cannot safely determine whether a message is discussion.
- src/runtime/household.test.js includes source-text assertions expecting discussionReply. Replace obsolete assertions with behavioural coverage while retaining tests for genuine read-only discussion. A passing parser test alone cannot prove that a saved game changed.

## 2. Agent A · Restore natural-language gameplay

Suggested branch `fix-advisor-actions`. Own src/Game/AI/main.jsx, Advisor prompt guidance and intent routing in src/runtime/advisorCommands.js. Coordinate final wiring with the integrator.

1. Trace the chief Advisor from the user message through local execution, provider fallback, display and persistence. Preserve native orders, proposals, retries, questions and explicit confirmations.
2. Keep questions, comparisons, examples, quoted instructions, negations, OOC discussion and unsent drafts read-only. Recognise direct instructions and performed roleplay actions even when wording is unfamiliar. Preserve mixed requests clause by clause. Ask a short clarification only when a consequential choice is genuinely ambiguous.
3. Use the existing provider turn for unsupported natural-language actions. Extract proposed effects from the complete response before discarding control lines. Pass only authorised, validated changes to Agent B. Never allow a model to grant itself authority. A completed local action cannot also be filed from narration.
4. Restore the ability to carry out ordinary gameplay across existing record families. Cover inventory, money, employment, study, schedule, relationships, household, contacts, business, research, AI and delegation. Audit the other previously supported records for dropped routes. Keep specialist approval flows and the player's own decisions intact.
5. Test direct, group and character conversations separately. A speaker may agree to an invitation within their authority. No NPC can spend the player's money merely by saying so. Preserve private knowledge. Review prior manual record entry and missed-record recovery separately. Never treat pasted examples or arbitrary tags as permission.
6. Make the response reflect saved, pending, blocked and failed steps. Do not claim a purchase succeeded if nothing saved. Preserve streaming, speaker memory and proposal blocks. Avoid extra AI calls for routine work.

## 3. Agent B · Make each authorised change persist once

Suggested branch `fix-advisor-filing`. Own src/Game/AI/householdFiling.js, src/runtime/recordChanges.js and existing domain writers. Supply Agent A and the integrator with a tested filing interface.

1. Trace fileHouseholdReply, prepareHouseholdFiling, fileCharacterReply, fileRecordLines and the transaction history. Reuse existing writers and accounting rules. Return structured results for each requested effect.
2. Validate the active game, player, speaker, thread, request, applicable permissions, current state, balances and dependencies immediately before saving. Reject stale replies after a campaign switch, undo, cancelled turn or conflicting simulation. Use the existing busy-turn handling. Never silently discard a valid first turn.
3. Bind each effect to the original turn and step. A retry, repeated stream completion, record check or reload must never duplicate a charge, item, job, booking or relationship update. Two intentionally separate purchases must still work.
4. Keep dependent changes together. Buying and wearing an £80 coat must create one item, debit £80 once and equip it. Insufficient funds must leave both inventory and balance unchanged. Preserve successful independent steps on a partial order.
5. Verify history, undo, save/load, interrupted skips and later dependencies. Keep automatic payroll, taxes, bills, business income and accepted scene effects separate from model narration. Prevent an extra record checker from paying or filing them again.
6. Return failure reasons and a recoverable status to the UI. Test malformed, fenced, unrelated, duplicate and contradictory record lines using mock replies.

## 4. Agent C · Restore the first turn and recover affected saves

Suggested branch `fix-advisor-startup`. Own src/runtime/startForm.js, startup helpers, tests and any dedicated recovery component. Give the integrator the UI hook. Coordinate character writes with Agent B.

1. Inspect section 2.6 of both scenario files. Compare the start form's actual preset writes with the records expected from the first response. Keep the existing opening story and configurable player name.
2. Give the real start-form submission a trusted one-time setup path. Typing “[NEW LIFE]” into ordinary chat must never rerun setup. Respect the scenario's own starting possessions. Avoid granting British documents or Roboticist equipment to unrelated scenarios.
3. Ensure a fresh UK Roboticist game gets the birth certificate, passport, National Insurance card, appropriate driving licence and bank card. Carry the bank card and phone. Keep the other documents at home. Include the laptop, suitable wardrobe and equipped outfit. Use the scenario's naming and slot conventions.
4. Let the AI personalise clothing and everyday possessions. Supply a reliable scenario-specific fallback for missing essentials if the provider omits lines or the opening is interrupted. Reconcile against existing items before writing. No purchase price for belongings already owned.
5. Preserve £3,000 at the ordinary completed start, the Hackney tenancy, £900 monthly living costs, degrees, stats, powers and family history. Test the completed form rather than the uninitialised archive balance. Do not duplicate any of these.
6. Offer a previewable, one-time repair for affected existing saves. Distinguish missing setup from items subsequently sold, lost, given away or replaced. Where uncertain, let the player select missing items. Never silently refill inventories, reset the story, charge money or overwrite clothing choices. Test undo and a second repair attempt.

## 5. Release checks · Integrator must verify these on the combined build

Exercise the actual UI request path with mock provider responses, then inspect the persisted world and reopen the save. Use disposable games. Record the before and after values for each check.

| Player action or condition | Required evidence |
| --- | --- |
| Fresh 5.4.1 and 6.0 starts with different player names | Correct IDs, wardrobe, worn outfit, phone and laptop. £3,000 unchanged. Original bridge scene plays once. |
| Opening with missing AI records, delayed setup or retry | Essentials still present once. No duplicate rent, degrees, records or cash. |
| “What would an £80 navy coat cost me?” | No item, charge or actionable order, even if a mock reply emits an item tag. |
| “I buy a navy winter coat for £80 and put it on.” | Under ordinary starting conditions £2,920 remains. One equipped coat survives reload. Undo restores £3,000 and the previous outfit. |
| “I pick up my passport and put it in my bag.” | The existing document changes carried status. No second passport. |
| “Arrange dinner with my partner on Saturday if they're free.” | Correct person and invitation state. Acceptance creates a single agreed booking. No invented consent. |
| “Draft a message to Sophie” or a third party quotes a purchase | No delivery, debit or unauthorised action. |
| “Register a robotics company and explain what a factory might cost.” | One registration, information only for the factory. No automatic factory purchase. |
| Funded company with eligible CEO, delegated work and a month skip | Existing orders still execute. One payroll, one funding transfer, no duplicate settlement. |
| Switch saves mid-reply, cancel, replay, reload and undo | No cross-save writes or duplicate effects. Failed writes are visible. |
| Existing save with missing IDs plus sold clothing | Repair restores only approved missing items. Repeating it adds nothing. |

Run the focused tests below from the repository root, then all new tests, the relevant integration suites and the production build. Adapt filenames to the verified branch. Use no paid AI calls.

```powershell
node --test src/runtime/advisorCommands.test.js src/runtime/advisorExecution.test.js src/runtime/household.test.js src/runtime/recordChanges.test.js src/runtime/ruleSections.test.js src/runtime/roboticistIntegration.test.js
npm run build
```

**Release gate.** No worker should declare success from a narrated answer, a source-code assertion, a new button or a passing local command alone. Demonstrate saved state through the real Advisor path. Preserve the power fantasy, existing safeguards and older saves. No blanket rollback or unconditional execution of model text.

**Handover from every agent.** Commit and push working changes to your own branch. Return the exact SHA, changed files, before/after evidence, test counts, unresolved issues and dependencies. The integrator supplies a combined candidate SHA, playable demonstration, rollback instructions and an explicit list of any untested paths. Leave shared-branch promotion to the owner.
