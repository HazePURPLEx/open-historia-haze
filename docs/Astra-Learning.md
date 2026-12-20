# Astra learning guide for Open Historia Haze

20 December 2026 · For every agent designing, implementing, testing or integrating gameplay

**The player should be able to play through the main Advisor chat.** When a player makes a clear decision in ordinary language, the Advisor should carry it through every affected game system. The player can open a panel to inspect, adjust or undo the result. They should never have to repeat the decision there to make it real.

## Start with a playable example

> I hand over £80 for the winter coat, pull it on and head out for dinner.

With £3,000 available, the player should see £2,920, one £80 spending entry, one new coat and that same coat equipped. The next conversation should know what they are wearing. Heading out gives no authority to charge for a meal. A reload should preserve the result. Undo should restore the previous balance, ledger, inventory and outfit.

If the coat cannot be delivered, do not take payment. If a separate action succeeds, report it separately. If the player asks “Could I afford an £80 coat?”, answer from their current balance and leave the world unchanged.

## What Astra got wrong

The December order executor treated failure to recognise a command as evidence that nothing happened. It instructed the Advisor to discuss only and discarded records in the reply. A successful conversation could therefore leave the simulation unchanged. Tests even protected that behaviour.

In an isolated replay of the same gala reply, the earlier route discarded a contact and called filing zero times. The restored route called it once. That test established routing only. Proving that the contact survives a reload requires checking the saved campaign.

Claude restored the filing instructions and existing record handlers, then covered records alongside orders, group speakers, directly entered lines and the optional missed-records check. Preserve those capabilities when changing how actions are interpreted. A meeting can record who attended without executing an order quoted by a speaker.

## Design every feature from chat through to saved state

Before coding, write one natural player message, identify the affected systems and describe what the player will find afterwards. Use these examples as design targets for supported mechanics.

| Player message | What the game should do | What to avoid |
| --- | --- | --- |
| “I meet Sarah at the tailor’s and buy the suit for £500.” | Resolve Sarah’s identity, record the meeting and settle the purchase against the correct account and wardrobe. | Losing the meeting because the purchase was recognised first, or inventing a friendship. |
| “Move my Friday lunch with Sam to 2 pm.” | Update the matching commitment and the schedule used by the next time skip. Ask which lunch if genuinely ambiguous. | Creating a duplicate or asking the player to edit the calendar. |
| “Have the company buy this equipment for £800.” | Check authority and company funds, record the asset and expense together, and reflect them in company accounts. | Charging personal funds or counting the expense again at month end. |
| “Ask my director to open a second shop.” | Assign the task, track its progress and bring back decisions that require approval. | Reporting an open shop before the simulation delivers it. |

1. **Trace the existing feature first.** Follow the panel action to its validation, saved state, history and readers. Reuse that logic from chat. Avoid a second balance, contact list or task queue maintained only in conversation.
2. **Interpret intent in context.** Support roleplay, paraphrases, follow-ups and several actions in one message. Use established facts and current campaign data. A missed keyword must not silence the entire reply. A model-generated line alone cannot authorise spending.
3. **Respect player control.** Keep questions, hypotheticals, pasted examples and drafts read-only. Distinguish a deliberate direct record entry from quoted text. Preserve permissions, privacy, multiplayer boundaries and existing approvals. Ask in chat for the smallest missing decision.
4. **Apply each consequence once.** Give each action a stable identity across retries, scoped to its campaign and message. A genuinely new purchase can have identical wording. Keep payment and delivery together. Reconcile overlapping records from the executor, reply and background check before writing.
5. **Protect continuity.** Recheck the campaign and turn before a delayed reply writes. Prevent stale replies from crossing saves or reviving undone changes. Link related changes in history so undo reverses the complete action without removing unrelated progress.
6. **Report the actual result.** Tell the player what succeeded, what failed and what remains pending. For delayed work, show the accepted task now and let the simulation resolve it later. Feed the saved result into future chat, events and time skips.

## How to verify a change

- Reproduce the original failure on the intended branch. Write a regression test that fails there. Review any existing assertion that conflicts with the intended player outcome.
- Exercise the main chat with a natural paraphrase, a compound action and a question using the same nouns and price. Check the actual changed values and the values that must stay unchanged.
- Test insufficient funds, missing information, repeated delivery of a reply and a second intentional action. Where relevant, cover the first turn, group chat, switching campaigns and the missed-records setting both on and off.
- In a disposable campaign, play through chat without using a panel to complete the action. Inspect the affected screens, reopen the save, ask a follow-up and advance time. Check for duplicate effects. Test undo from a suitable checkpoint and reopen again.
- Integrators should repeat the scenario on the combined branch. Report the revision, starting state, exact player words, observed results and any untested paths. Distinguish mocked replies, automated state tests and live browser play. A passing suite alone cannot establish that the player can complete the action.

**Final review question** — If the player stayed in the main Advisor chat, would the rest of the game know what they did?

## Evidence for future reviews

- [Original emergency brief](https://github.com/HazePURPLEx/open-historia-haze/blob/50ba725f712ba587d9836ed4698e78d87cc747ab/docs/integration/Advisor-Emergency-Repair.md)
- [Earlier Advisor routing](https://github.com/HazePURPLEx/open-historia-haze/blob/7ee119b430ba3a4a42dce3cbd4516850c300d2aa/src/Game/AI/main.jsx#L5035)
- [Restoring ordinary chat filing](https://github.com/HazePURPLEx/open-historia-haze/commit/0c48a352af4c49e40981997e3eebe1da1da4b7b2)
- [Campaign and routing tests](https://github.com/HazePURPLEx/open-historia-haze/commit/3ae0a2c1ddbf661818811d5b714a8902dd1290b8)
- [Wider record restoration and purchase test](https://github.com/HazePURPLEx/open-historia-haze/commit/8b1e9a0968e6407ee0bce91cebad1239487b1f35)
