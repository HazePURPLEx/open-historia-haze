# Agent 2 · Native choices v1

Import resolve and commit from choices.js and effectIds from effects.js (one directory up). Compile the pack with createRegistry(definitions, {effectIds, templateIds}). Call resolve(snapshot, occurrenceId, optionId) on the trusted live snapshot. A rejection has ok false and a stable reason code. A success has ok true, operations and receipt. Only pass the two IDs from a card. Inside the existing serialized save transaction repeat validation via commit(liveSnapshot, operations, receipt). On success save result.snapshot.world as one unit. On failure result.snapshot is the unchanged input. A retry is rejected. Never add the receipt to chat.

## Effect IDs for cards

| Effect | Required live evidence | Outcome |
| --- | --- | --- |
| scheduleCalibration | Active project and free workshop slot | One project plan, awaiting a completed test |
| offerPeerReview | Active project, available reviewer in circle | Private request in relationship memories, no invented acceptance |
| dismiss | Valid pending card | Close without cost or booking |
| schedulePublicDemo, schedulePrivateDemo | Passed calibration, working prototype and free workshop slot | One demonstration plan, no immediate publicity |
| scheduleFeedback | Accepted reviewer, free slot or linked appointment | One feedback plan |
| scheduleInterview, scheduleInvestorMeeting, schedulePressInterview | Available contact, free slot and knownCandidate, suitableInvestor + verifiedDemo, or publicCoverage respectively | One scoped meeting |
| offerConversation, acceptInvitation, rescheduleInvitation, declineInvitation | Known adult contact. Conversation needs sharedVenue. Meeting needs mutual interest, boundaries and availability | Private memory or joint appointment |
| scheduleResponse | Known competitor and publicDemo | One response booking |
| writtenReply | publicCoverage | Private reply decision |
| acknowledge | Live definition prerequisites | Dated local acknowledgement |

Use no choices for a purely informational occurrence. No automatic payment or relationship gain. Fees are optional trusted data for bookings, never arbitrary arguments from a card. Common reasons include stale, campaign, viewer, identity, unavailable, project, requirements, funds, slot, capacity and contact. The integrator owns translation and presentation. Never infer eligibility, consent or identity from prose.
