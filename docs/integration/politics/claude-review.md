# Claude · Independent review of the politics QA · 20 December 2026

Reviewed `5db57f23` (politics-integration), with Astra 2's report (`qa-politics-astra-2`, a1879ef0) and Astra 3's (`qa-politics-astra-3`, 796b1791). Verified against the code at the pin; the browser runs are theirs. **Verdict: HOLD.** One P0 and three P1s are confirmed in the code. None is a save-loss or cross-campaign problem.

## Confirmed

| Sev | Finding | Code at the pin | Owner of the fix |
| --- | --- | --- | --- |
| P0 | A question can spend money: "Could I afford an £80 coat?" with a reply carrying a purchase line files it (debit, item, ledger). A quoted order does the same. | `main.jsx` ordinary chat filing calls `fileHouseholdReply(answered, { advisor: true, journalId })` with no `asked`, so `vetAdvisorReply` never holds lasting lines from a question or discussion. Introduced by Claude's restoration of the Advisor's filing (2026-12-20, 952fbbba). | Claude |
| P1 | A reply with both political and normal record lines files none of the normal ones (purchase, contact, money, night). | `main.jsx` ~5132: `politicalReview` returns before any filing and before the missed-record check ("Mixed tags are rejected together"). Conflicts with the owner's rule that the Advisor records his actions. | Claude (filing path) |
| P1 | "Go ahead" at the political confirmation answers "Nothing is waiting for your go-ahead". "Yes." works. | `advisor.jsx` ~1688 dispatches `advisorIntent` (generic CONFIRM, `advisorProposals.js:90`) before the pending political review; `domesticPoliticsChat.js:11` would accept it. | Politics |
| P1 | The Advisor cannot answer "what is my next deadline": the saved selection, nomination and poll dates are not in its prompt. | `domesticPoliticsContext.js` 39–57: no current campaign's due dates. | Politics |
| P2 | One long skip and the same span in smaller skips leave different internal dates for the country (4 May vs 3 May); no visible effect. | `domesticPolitics.js` early return and ~578. | Politics |

## Out of date tests, not regressions

- `lifeSkipSlim.test.js:35` and `skipRecords.test.js:45` (Astra 3). The time skip's law rule now covers only the countries where the player holds the power (`directLawRule`), and a person's government lines are not filed (`personalGovernment`). This agrees with the life-sim order levers (laws only where he holds the office or power) and enforces them. Update the two assertions to the new code.
- `advisorFiling.test.js:226` (Astra 2 and 3). Expects a person moving abroad to create a Foreign Office; the guard now refuses a personal instruction that creates a state institution (A6, correct). Update the expectation; keep a national positive control.
- `discordPresence.test.js` (10, Astra 3): sandbox socket permissions (`listen EPERM`). Rerun with normal network access.

## To verify before treating as a defect

- Header spoiler (Astra 3, P1 candidate): shown only with a synthetic home set beside an unread turn. Repeat with a real relocation event before fixing.
- B2 real composer isolation (Astra 3, blocked by map data in its sandbox).

## Also open from Claude's own work (raised by Astra earlier)

Duplicate protection for lines he types is held in memory (lost on reload, and blocks a deliberate repeat); leftover lines on an order message are filed under a second change entry that a single Undo does not reverse; multi-item purchases, shortfall and retry are untested.

## Passed and accepted

A2, A4, A5 (with "Yes."), A6, A7; B1, B5, B7; the 6.0 save from before politics reopened; production build; Astra 2's 104 required tests and 713/715 expanded.

## Fix order

1. P0 question spending (decision needed: see below).
2. P1 mixed replies: file the normal lines once, send only the political line for review.
3. P1 "Go ahead" and P1 deadlines.
4. The out-of-date tests, then the spoiler repeat, the duplicate and undo gaps.
5. Retest: affordability and quoted-order probes, both confirmations with "Yes." and "Go ahead", mixed actions with the missed-record check on and off, deadline question after reopening, payment undo.

**Decision needed for the P0.** The game already has a way to hold a lasting change when the player only asked or discussed it (`vetAdvisorReply` with the player's message: "Say do it to go ahead"). It decides by the wording of the player's message, which the owner's no-keyword rule argues against. Alternatives: hold only money-moving lines for a one-tap confirmation (friction on every purchase), or classify with an extra model call (cost and delay).
