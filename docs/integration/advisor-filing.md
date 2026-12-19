# Agent B · Advisor filing

Branch fix-advisor-filing from 50ba725f712ba587d9836ed4698e78d87cc747ab. The first checkpoint publishes the interface for coordination. Agent A owns routing, High owns shared UI and notices. No shared edits required by B.

Use the named export `fileAdvisorTurn(turn)` from src/Game/AI/householdFiling.js. Matches Agent A's contract at 656b5d7. Supply turnId (stable recordChangeId), campaign (active game ID), player, date, round, threadId and speaker (both chief), asked, guard(world), steps. Guard must check the request, actor, cancellation, campaign epoch including A to B to A, thread and undo against the original send. Optional signal and messageId. Never use a provider-controlled object as the turn.

Each step has id, text (the original actionable clause) and lines (array of untrusted single-line candidates from the complete reply). Submit independent goals as separate steps, dependent lines together. Exclude native work and pass completedStepIds for steps already settled. Only pass actionable steps. For specialist or reviewed records supply a trusted synchronous turn.authorize(step,line,world) returning true only for an exact independently approved effect. Never accept an approval flag from model output. Trusted startup is owned by the setup writer, never inferred from chat. Do not send group or NPC financial instructions through the chief path.

Use results [{id,status,text}] with saved, blocked, pending or failed. Only saved means committed. Keep turnId and step IDs stable for transport retries. Show blocked reasons, retry a failed transport with the same turn, and never invoke a second automatic checker for a handled turn.

Baseline proof on the real 6.0 schema. The archive requests no-price Wardrobe, Gear and Documents in section 2.6. The 7e93c58 main.jsx path replaced fileHouseholdReply with discussionReply. Feeding an unguarded £500 suit line directly to the old prepareHouseholdFiling twice at £300 produced −£200 then −£700 and quantity two. The new entry must protect against both overdraw and replay.
