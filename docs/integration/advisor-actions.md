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
