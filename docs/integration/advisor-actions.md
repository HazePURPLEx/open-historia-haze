# Advisor repair · Agent A second pass

Use the tip of [fix-advisor-actions](https://github.com/HazePURPLEx/open-historia-haze/tree/fix-advisor-actions). This section supersedes the earlier checkpoint below. No merges, scenario edits, paid AI calls or changes to the shared panel.

| Reference | Revision |
| --- | --- |
| Starting Agent A | 52dd79d6680e03df6abf64187bce539c443b1a36 |
| Last production code in this pass | 5b65d160d766915354f532812f10667f29595928 |
| Agent B in the final combined tests | 0f13dad2c4cef423576972acc2003628e3069920 |
| Agent B in the combined production build | 7a128e120c47828bc9410530cffa7fae804c39af |

## What changed and how to integrate

- src/runtime/advisorRevisions.js resolves withdrawals and replacements on the player message before step numbering. src/runtime/advisorActions.js binds the existing single provider response to those steps. It waits for a saved parent before a dependent native command, forwards filing dependencies and preserves independent successes. It suppresses provider claims for deferred work and invitations.
- src/runtime/advisorTiming.js grounds the proposed product against the exchange, resolves held vehicle quotes, separates immediate from dated effects and uses the existing planner. src/runtime/advisorAuthority.js checks workshop powers, size, named project, parts and budget against live state. src/runtime/advisorCommands.js handles direct invitations and protects the local fast path against corrections and premature execution.
- src/Game/AI/main.jsx supplies the original world snapshot to settlement for contextual quotes. Keep this local. No additional prompt history or new model request is needed. The existing turn object and fileAdvisorTurn entry remain in use. The optional resolveTransaction(step, world) callback on the writer request is application code. It binds corrected product terms or one held vehicle proposal after rechecking it inside the mutation. Never accept this callback, step IDs, source text or approval flags from the model.
- High should retain one stable recordChangeId across a retry, pass messageId and preserve campaign, actor, round, conversation, cancellation and undo guards. Never feed native receipts into automatic filing. The orchestrator can perform separate native and filing writes. Undo each recorded operation in Changes, respecting later dependencies. This is not a global transaction across native systems.
- public/lang/catalog-en.json includes the eight English catalogue additions. The shared notice, UI, language packs and setup flow remain with High. Suggested notice text follows.
  - Pay for an item in ordinary conversation and see it in your belongings.
  - Correct yourself before sending and the Advisor uses your final instruction.
  - Buy a coat now and put tomorrow's outfit change in your planner.

## Gameplay checks for the integrator

Start a disposable London 6.0 game using the actual form. The completed form starts with £2,940 bank and £60 cash. Use a mock provider and send through the chief Advisor. Add a separate [STEP n] marker before each independent record in a multi-step reply.

1. Say “I hand over £80 for a winter coat and put it on.” Repeat from a clean start with “I pay £80 for a winter coat and put it on.” Mock `[CHARACTER] item add | name: Winter coat | category: Wardrobe | slot: coat | price: 80 | wearing: yes`. The original route left the account untouched. Each repaired run showed £2,860 bank, £60 cash, one worn coat, one write on replay and the original bank balance on undo.
2. Add “Wait, don't do that.” Even an explicit step-one record must make zero writes. Change “put it on” to “put it on tomorrow” instead. The coat is paid for but unworn, and Wear Winter coat is on 2 January. Undo restores both wardrobe and calendar.
3. Say “Buy a red suit for £500. Actually, get the blue one for £400 instead.” The red candidate cannot charge. A matching blue suit charges £400 once. With no new price the Advisor asks for terms. No old price is silently inherited.
4. Say “I head to my workshop, assemble a robot called Pip that carries plates.” Mock `[CHARACTER] build add | name: Pip | size: robot | does: carries plates`. The actual scenario build ability starts a £450 project, ready on 3 January. Removing the power or limiting the budget to £100 prevents the charge.
5. Try “Buy me two good suits, arrange dinner with Sophie, continue developing the AI, establish a robotics firm and keep Sunday free.” With a known eligible Sophie the test got a real invitation, AI development order, one company and four distinct Sunday planner slots. The unpriced suits stay pending. A separate order of two identical suits at £500 each resulted in quantity two and one £1,000 debit. A subsequent withdrawn coat did not file.
6. A follow-on company registration after an unaffordable suit waits. An independent course still starts. Repeating with an affordable suit registers once after the debit. A separate property purchase charged exactly the stated price despite an accompanying renovation question.

## Coverage audit and remaining boundaries

| Family | Authority and limitations |
| --- | --- |
| Clothes, equipment, possessions, documents | Existing item and outfit writers. Carry, leave, wear, take off and priced purchases use real ownership. Startup and missing-ID repair still belong to High. |
| Money, property and vehicles | B validates payments and deliveries. A held vehicle reference requires one current player quote with explicit name, vehicle category and price. A recollection in prose alone cannot fund a purchase. The held quote remains in history. Existing ownership and stale dates block repeats. No new mortgage or financing mechanism. |
| Household, contacts, Circle, relationships | Contact creation and known invitations use existing consent and availability. Undated dinner uses today. The approach example resolves an existing Sophie. An unknown person is not automatically created as a willing dinner partner. No inferred relationship status. |
| Employment, studies, hiring | Existing grounded job, course, recruitment, appointment and payroll paths. A driver request with a Monday start creates a Monday availability and terms follow-up. There is no verified personal chauffeur hiring contract in this route, so no hire, wages or start is claimed. |
| Business, ventures, finance and delegation | Native company, funding, CEO, policy, advanced AI, research and recurring balance-watch orders remain authoritative. Other conditional or recurring prose is held or left read-only when no supported rule exists. |
| Research, inventions and abilities | Existing research tree and labs, research reassignment and workshop build costs apply. Identity changes require an existing usable identity. No new powers or technical discoveries from narration. |
| Shadow Architect, Warlord, Paragon, chapters and Mirrors | Direct named assignments go through issuePath with existing authority. Tests cover a private access order, workshop guard post and two weekly chapter cycles, including refusal for absent agents. Other private ledger edits remain subject to specialist approval. |
| Schedule and commitments | Dated plans are calendar entries. They do not auto-equip clothing, execute arbitrary purchases later, or cancel existing conflicts. Reserving Sunday uses distinct morning, afternoon, evening and night plans, not a universal lock against explicit bookings. |
| Other legacy families | Existing trusted review hooks remain for government, stats, ledger facts, deal terms, press, decisions and investors. No blanket conversational authority to invent outcomes, sign agreements or grant ownership. Mixed intent and references remain bounded by what can be resolved from the supplied clause and save. |

## Evidence

The final disposable workspace overlaid only Agent B's changed source files on Agent A. It used the actual sendMessage function body, mocked provider and transport, real world writers, JSON reload, both archives and the 6.0 start form. It did not exercise a real browser, paid provider, live server or High's integrated UI. Check those separately before release.

- Focused combined run passed 54/54. Expanded run passed 658/658, zero skipped. Counts overlap. The production build passed in 2m 39s with bundle warnings on the earlier B revision above. Rerun the build on the release candidate.
- src/Game/AI/advisorRoute.test.js and src/runtime/advisorActions.test.js add gameplay and interpretation checks. Two source assertions already contradicted the emergency base. src/Game/AI/advisorDiplomaticContext.test.js now requires the full guarded request including recipient, question, mode and thread. src/runtime/powersInPlay.test.js checks the complete current suffix, consistent with the deals directive test. No behavioural test was dropped.
- Roll back this pass by returning Agent A files to the starting SHA on a separate candidate. Preserve the transaction writer and existing saved records. Reverting code cannot reverse transactions.

```bash
node --test src/runtime/advisor{Actions,Commands}.test.js src/Game/AI/advisorRoute.test.js
node --test --test-concurrency=3 src/Game/AI/{advisor*,householdFilingProposals}.test.js src/runtime/{advisor*,household,recordChanges,ruleSections,roboticistIntegration,livingWorldIntegration,commitments,character,schedule,enterprise,companyDesk,science,gameState.turnCommitSwitch,turnCommit,mirrors,person,government,ais,ventures,deals,pathOrders,powersInPlay}.test.js src/Game/GameUI/updates/updateNotices.test.js src/noGradients.test.js src/runtime/i18nCatalog.test.js
NODE_OPTIONS=--max-old-space-size=8192 npm run build
```

---

# Advisor emergency repair · Agent A handover

19 December 2026 · Open Historia Haze · single-player

**Ready for integration testing.** Do not promote before the form submission, UI retry and specialist checks below. No paid AI requests. No shared branch merges.

| Revision | SHA |
| --- | --- |
| advisor-emergency-repair base | 50ba725f712ba587d9836ed4698e78d87cc747ab |
| [fix-advisor-actions](https://github.com/HazePURPLEx/open-historia-haze/tree/fix-advisor-actions) · 21 commits | d3dfb28eee1676179e3ff625f91ffb75ea881cdc |
| fix-advisor-filing used in combined tests | 10b40dd7cabae20fe4a62701f95d10908a1a0e37 |

## What changed

At the base, the prompt forbade filing and discussionReply removed the model's coat record while preserving its narration. Even “Buy a coat for £80” could stop at a local unknown clause. The repair separates native orders, conversational interpretation and saved outcomes. It preserves the existing local financial mechanics from 7e93c58.

| Published file | Purpose |
| --- | --- |
| src/Game/AI/main.jsx | Scope the live solo chief request, guide the provider, process the complete answer, preserve reviewed drafts and check campaign, actor, clock, undo, simulation and conversation. |
| src/runtime/advisorCommands.js | Send unsupported gameplay to interpretation. Reuse company registration, recruitment and real invitation mechanics. |
| src/runtime/advisorActions.js | Separate actionable clauses from discussion. Collect tagged candidates by step, isolate fences and return per-step receipts. |
| src/runtime/advisorAuthority.js | Validate named targets, fields, owned possessions and dates. Broader changes require trusted review. |
| src/runtime/advisorActions.test.js | Routing, negative controls, native execution, mock records and receipts. |
| src/Game/AI/advisorRoute.test.js | Exercise the actual sendMessage function body with substituted environment and provider, real game writers when B is present. |
| src/runtime/household.test.js | Retire the obsolete source assertion requiring unconditional stripping. Behaviour covered in advisorRoute.test.js. |
| docs/integration/advisor-actions.md | This handover and the original interface agreement below. Use the verified setup hook in High’s checklist. |

## High's wiring checklist

1. Combine A and B on a disposable candidate. The branch alone deliberately reports unverifiable changes when B's fileAdvisorTurn is unavailable. Keep the solo chief UI's native fast path. Do not resubmit successful local commands to chat.
2. Persist recordChangeId on the outgoing user request and reuse it on retries and reload. Assign a fresh ID to a deliberate second purchase. Pass messageId, shouldAbort and optional signal into sendMessage. Cancel on thread change, undo, campaign change or superseded request. The original UI creates a new ID near the provider call. That still needs wiring.
3. Only the real submitted form should pass startup and fileAdvisorStartup(turn). Validate the context against the current submission inside the write. File owned items without charging, reconcile essentials even when lines are missing, and return results for each step. A typed [NEW LIFE] cannot start this path. The setup owner handles interrupted provider calls and old-save recovery.
4. The live writer receives turnId, messageId, campaign, player, round, date, speaker, threadId, asked, steps, completedStepIds, guard, signal, shouldAbort and authorize. Steps carry id, text and lines. Return results with matching id, status and text. Only saved confirms a change. A mixed native and provider request can have separate Changes entries. Check UI linkage and undo of both. Do not run automatic narrative rechecking.
5. Optional authorizeAdvisorEffect(step,line,world) must return true only for an independently validated exact effect. Never derive approval from the reply. Preserve existing explicit proposal confirmation and manual record review. Character and group chat cannot file chief orders. A separate verified speaker-specific route is still needed to persist a direct NPC reply to an outstanding invitation. Chief invitations already use real availability and personality.
6. Verify release notice, translations, full production build, browser playthrough, real saved-game reopen and the shared UI's retry/undo behaviour. Keep the old revision available for rollback. No paid provider required.

## Playable checks

Use a fresh London form in either Roboticist 5.4.1 or 6.0. The £3,000 opening total includes £60 cash and £2,940 in the account. Tests seeded an existing passport to isolate routing from setup.

- Ask “What would an £80 navy winter coat cost me?” Return a mock purchase record anyway. Expect zero writes.
- Say “I buy a navy winter coat for £80 and put it on. I pick up my passport and put it in my bag.” Use this completed mock response.

```text
The coat fits.
[RECORDS]
[STEP 1]
[CHARACTER] item add | name: Navy winter coat | category: Wardrobe | slot: coat | price: 80 | wearing: yes
[STEP 2]
[CHARACTER] item carry | name: Passport
```

Expect £2,920 total, one worn coat and one carried passport. Retry the same turn and verify one write. Undo restores £3,000 and the original document.

- Say “I buy the navy suit for £500 and wear it home.” Expect £2,500 total with a matching item line. A £5,000 suit should fail without preventing a separate passport pickup.
- Say “Register a robotics company and explain what a factory might cost.” Expect one registration and no factory purchase. “Establish a robotics company and recruit a CEO” starts the existing recruitment process.
- With Sophie present, say “I walk over to Sophie and invite her to dinner tomorrow.” Check her actual decision and the dated plan. Do not assume acceptance or recruit her automatically.

## Evidence and remaining limits

The published A and B files were fetched into an isolated test workspace. The 19 new routing tests passed. The wider combined run passed 291 of 292. The single failure in src/runtime/startForm.test.js at line 48 expects the pre-regression source text. Reproduced on the untouched main.jsx blob 97ab367d8bf561046f6f7c95271383341a15ffe1. The local-only busy startup test plus replacement for the obsolete source check passed 293 of 293. Automatic approval review rejected publication of those two test-only updates because it treated an earlier read-only request as current. No startup test changes are on the published branch.

Run the two new test files together after combining B. The six cases requiring B skip when the writer is absent.

```powershell
node --test src/Game/AI/advisorRoute.test.js src/runtime/advisorActions.test.js
```

The mock harness substitutes provider transport, prompt construction and application state around sendMessage. It uses normalised JSON reloads. B's separate queue tests exercise mocked local JSON transport. These checks do not prove a full browser or server playthrough. Recognition depends on the provider returning supported, grounded records. Multiple independent provider effects need unambiguous step markers. Protected records and specialist effects remain subject to validation. All possible phrasings and legacy report formats have not been demonstrated.

## Original coordination notes

The checklist above supersedes the initial setup proposal. These notes preserve the original contract and baseline observations.

## Proposed integration contract

- High passes the same stable `recordChangeId` on retries to `sendMessage`. Pass `startup` only from trusted form submission (opaque context verified by the setup owner), and optional `shouldAbort()`. Never infer startup from chat. Keep native command success out of sendMessage.
- B exports `fileAdvisorTurn(turn)` from `src/Game/AI/householdFiling.js`. Alternatively High can inject that function as the `fileAdvisorTurn` option of sendMessage. Keep it out of provider options.
- Turn contains `turnId, threadId, speaker, player, date, round, campaign, asked, startup, steps, guard`. Each step has `id, text, lines`. Text is from the player's actionable clause. Lines are untrusted proposals, never authority. Chief speaker is "chief". The async `guard(world)` must pass inside the mutation. Validate the effect against text, state, permissions and dependencies. Use stable step IDs for replay. Reject unrelated effects. Never use the full asked string to broaden authority.
- Return `{ results: [{ id, status, text }] }` using the step ID and saved, pending, blocked or failed. Text is the authoritative receipt. Return duplicate receipts idempotently. Only saved results authorise narration of success.
- Without a validated writer the route must report inability to save. Do not fall back to unrestricted fileHouseholdReply or automatic narrative rechecking.

## Baseline observations

6.0 section 2.6 requests owned equipment and documents on turn one. At the base, the prompt forbids filing and discussionReply removes a mock coat line while keeping the success story. “Buy a coat for £80” produces a local unknown clause. First-person purchase and mixed registration/question miss the local parser. Company plus CEO correctly produces two native clauses.
