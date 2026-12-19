# Advisor | A1–A2
Ready for review against space-layer 54cfec19. [Brief](../roboticist-rework.md). Proposed routing below. No gameplay change.

## A1 | Talk naturally, act only on authority

Observed under src/Game/AI. advisorRequestModes.js offers opt-in chat, action, project and public statement modes. Preparing a typed proposal is distinct from executing it. main.jsx hands eligible replies to householdFiling.js and has two asynchronous fileRecordLines checks. A chat label alone is insufficient proof that an operation was authorised.

| Player words | Proposed route and reply | Allowed world effect |
| --- | --- | --- |
| “Imagine I bought that company.” | Role-play the implications. | None, even if a model emits an operation tag. |
| “How would Valeria handle this?” | Advice within the speaker's knowledge. | No appointment or delegation. |
| “Buy 100 Northstar shares from my account at up to £10 each.” | Resolve issuer and owner, then validate an order. At £9.80 with no fees report “Bought 100 at £9.80. £980 paid.” | One debit and holding, or an explicitly pending order if the product supports it. Never silently convert units to percentage stake. |
| “Have JAX handle payroll from next month.” | Resolve employer, authority and next effective date. Ask which company only when ambiguous. | Dated delegation. Existing payroll continues through one writer. |
| “Tell me what happened.” | Read last committed receipts locally, distinguish pending decisions. | None. No extra model call needed for a balance. |

Keep personality, hypotheticals and private conversation in speaker-scoped memory. A submitted event, accepted record or real system consequence may affect skips. Raw dialogue, suggested actions and rejected tags must not. Visibility still depends on who is present and what they know. An in-character remark about a visible mark is not proof of a relationship.

## A2 | Example with partial failure

“Imagine us owning the whole market. Buy 100 Northstar at £10 or less and appoint Maya as CEO of the robotics firm.”

1. Separate the imagined premise. Resolve instructions against the current campaign, sender, company, named person and price. If an action depends on the previous one succeeding, defer it until that condition holds. For “both or neither” preflight both and decline if atomic execution is unavailable.
2. For independent instructions, commit a valid £980 purchase. Maya has no accepted employment agreement. Reply “Bought 100 Northstar shares for £980. Maya hasn't accepted a contract, so the CEO post is unchanged. Should I send an offer?” Do not send an offer without authority.
3. On retry, retain the purchase receipt and reconsider only the unfilled appointment. A second intentional purchase with identical wording gets a new request ID. A stale campaign callback changes neither save.
4. After acceptance, apply the appointment on its effective date, charge salary once and report the actual director effect. If the owner already hired someone else, report the conflict.

### Routing and cost

Use existing company and venture writers for funding and launch, investor functions for supported floats, project review for proposed research, household filing for validated personal records, and existing order submission for future events. An external share order or delegated policy without a native handler must report “unsupported” until built. Maintain a table of handler, authority, validation, effective date, receipt and undo for each feature before enabling it.

Reuse one structured result for chat and action feedback. Retrieve only relevant balances, people, dated obligations and recent receipts. Avoid sending entire books. An operation tag in a quote, NPC reply or diagnostic is data. Reject unauthorised tags before filing, including delayed checks. Preserve mayLaunch false on both background paths. Do not expose hidden facts via the recap.

**Independent test.** Compare identical seeded skips after silence, a hypothetical containing a plausible trade tag, an explicit order and a replay of that order. Only the explicit order and its replay should show the same single trade. Check save/reopen, undo and a delayed response after switching campaigns. Verify request counts with a mock provider. Full typed-mode execution remains unverified here.
