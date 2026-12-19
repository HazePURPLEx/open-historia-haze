# Agent A · Advisor actions

Working branch `fix-advisor-actions` from `50ba725f712ba587d9836ed4698e78d87cc747ab`. No shared branch edits.

## Proposed integration contract

- High passes the same stable `recordChangeId` on retries to `sendMessage`. Pass `startup` only from trusted form submission (opaque context verified by the setup owner), and optional `shouldAbort()`. Never infer startup from chat. Keep native command success out of sendMessage.
- B exports `fileAdvisorTurn(turn)` from `src/Game/AI/householdFiling.js`. Alternatively High can inject that function as the `fileAdvisorTurn` option of sendMessage. Keep it out of provider options.
- Turn contains `turnId, threadId, speaker, player, date, round, campaign, asked, startup, steps, guard`. Each step has `id, text, lines`. Text is from the player's actionable clause. Lines are untrusted proposals, never authority. Chief speaker is "chief". The async `guard(world)` must pass inside the mutation. Validate the effect against text, state, permissions and dependencies. Use stable step IDs for replay. Reject unrelated effects. Never use the full asked string to broaden authority.
- Return `{ results: [{ id, status, text }] }` using the step ID and saved, pending, blocked or failed. Text is the authoritative receipt. Return duplicate receipts idempotently. Only saved results authorise narration of success.
- Without a validated writer the route must report inability to save. Do not fall back to unrestricted fileHouseholdReply or automatic narrative rechecking.

## Baseline observations

6.0 section 2.6 requests owned equipment and documents on turn one. At the base, the prompt forbids filing and discussionReply removes a mock coat line while keeping the success story. “Buy a coat for £80” produces a local unknown clause. First-person purchase and mixed registration/question miss the local parser. Company plus CEO correctly produces two native clauses.
