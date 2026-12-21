/*! Open Historia — native events: what the Roboticist pack needs from the engine © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every trigger, condition, effect and outcome the pack's definitions name, who provides it, and what it must mean.
// Agents 1 (planner: triggers and conditions) and 2 (effects: choices and receipts) support each or refuse it; a
// definition naming anything refused is rejected at load, never shown as if it worked.
// `fixture: true` marks what Agent 1's shared fixture (fixtures/london.js) already uses.

// i18n-ignore: notes for the engine's developers, never shown.
export const ROBOTICIST_PACK_DEPENDENCIES = Object.freeze({
  triggers: {
    "research.weekCompleted": { owner: "Agent 1", fixture: true, means: "A week of an active research project completed (weekly opportunity row)." },
    "schedule.bookingCompleted": { owner: "Agent 1", means: "A booking an earlier choice made has reached its date and been recorded done, with its result." },
    "research.testPassed": { owner: "Agent 1", means: "A recorded test on a project passed (one-shot row on the result's date)." },
    "contact.reviewAccepted": { owner: "Agent 1", means: "A person offered a review (offerPeerReview) accepted it." },
    "people.weekCompleted": { owner: "Agent 1", means: "A week passed with a known adult contact (weekly row per contact)." },
    "event.publicDemoHeld": { owner: "Agent 1", means: "A public demonstration booked by schedulePublicDemo was held." },
    "event.demoHeld": { owner: "Agent 1", means: "A demonstration (public or private) was held and recorded." },
    "press.coverageRecorded": { owner: "Agent 1", means: "Public coverage of him or his work is on record (a [PRESS] out line or an event)." },
    "schedule.publicVenueAttended": { owner: "Agent 1", means: "His diary puts him at a public venue on a day (weekly opportunity)." },
    "people.mutualInterestRecorded": { owner: "Agent 1", means: "Both adults' interest is on record (her card's own stage, never attention alone)." },
    "media.photoPublished": { owner: "Agent 1", means: "A published photo of him is on record, with the identity he was seen as." },
    "media.emperorFootage": { owner: "Agent 1", means: "Footage of the Emperor is on record and flagged inconclusive." },
    "evidence.linkRecorded": { owner: "Agent 1", means: "A witness's record links a detail to him (credible, structured, never prose)." },
    "calendar.memoryApproaching": { owner: "Agent 1", means: "An authored milestone (definition.milestones) is leadDays away in game time." },
    "history.checkpointSettled": { owner: "Agent 1", means: "history/uk.js settled a checkpoint (ukCheckpoints) with status matched, diverged or unresolved." },
  },
  conditions: {
    activeResearchTag: { owner: "Agent 1", fixture: true }, minimumActiveDays: { owner: "Agent 1", fixture: true }, power: { owner: "Agent 1", fixture: true },
    bookingEffect: { owner: "Agent 1", means: "The completed booking was made by this effect." },
    testResultRecorded: { owner: "Agent 1", means: "A test result (passed or failed) is recorded for the booking." },
    lastTestResult: { owner: "Agent 1" }, workingPrototype: { owner: "Agent 1" },
    reviewOffered: { owner: "Agent 1" }, contactAvailable: { owner: "Agent 1" },
    knownContact: { owner: "Agent 1" }, contactAdult: { owner: "Agent 1", means: "Born and 18 or over on the date (sceneGate's rule)." },
    playerAdult: { owner: "Agent 1" }, recordedSkill: { owner: "Agent 1", means: "The contact's card records a skill; the card's {{skill}} fact is that skill." },
    knownCompetitor: { owner: "Agent 1" }, demoPublic: { owner: "Agent 1" }, demoVerified: { owner: "Agent 1" }, suitableInvestor: { owner: "Agent 1" },
    publicCoverage: { owner: "Agent 1" }, sharedVenue: { owner: "Agent 1" }, contactFree: { owner: "Agent 1" }, playerFree: { owner: "Agent 1" },
    mutualInterest: { owner: "Agent 1" }, faceVisible: { owner: "Agent 1" }, visibleIdentity: { owner: "Agent 1" },
    footageInconclusive: { owner: "Agent 1" }, civilianIdentityHidden: { owner: "Agent 1" },
    credibleLinkedEvidence: { owner: "Agent 1" }, playerInformed: { owner: "Agent 1", means: "He has a recorded way to know (a person told him, or JAX watches)." },
    leadDays: { owner: "Agent 1" }, checkpoint: { owner: "Agent 1" },
    result: { owner: "cards", means: "Per choice: shown only where the occurrence's facts.result equals it (passed or failed)." },

  },
  chance: {
    chancePerWeek: { owner: "Agent 1", fixture: true }, chance: { owner: "Agent 1", means: "Per trigger, one stable roll." },
    chanceModifiers: { owner: "Agent 1", means: "familiarFace: looks 8 ×1.5, 10 ×3; full Magnetism ×2; a social gathering ×2; capped at 0.6. One multiplier each." },
  },
  effects: {
    scheduleCalibration: { owner: "Agent 2", fixture: true, means: "One workshop booking at the first free session; booking alone never completes the test." },
    offerPeerReview: { owner: "Agent 2", fixture: true, means: "An offer to a reviewer; they accept or not (contact.reviewAccepted)." },
    dismiss: { owner: "Agent 2", fixture: true, means: "Resolve with no other change." },
    schedulePublicDemo: { owner: "Agent 2" }, schedulePrivateViewing: { owner: "Agent 2" }, keepPrototypeSecret: { owner: "Agent 2" },
    scheduleFeedbackSession: { owner: "Agent 2", means: "Never a second booking where the reviewer already has one." },
    requestWrittenNotes: { owner: "Agent 2" }, withdrawReview: { owner: "Agent 2" },
    scheduleInterview: { owner: "Agent 2" }, noteTalent: { owner: "Agent 2", means: "Adds the recorded skill to the contact's card notes." },
    scheduleMeeting: { owner: "Agent 2" }, watchContact: { owner: "Agent 2" },
    scheduleInvestorMeeting: { owner: "Agent 2", means: "A meeting only. No money, shares or terms." },
    schedulePressInterview: { owner: "Agent 2" }, recordStatement: { owner: "Agent 2", means: "A [PRESS]-style record; the choice's identity (the Emperor) where it names one." },
    logConversation: { owner: "Agent 2", means: "An encounter record only. No relationship stage, no interest." },
    acceptInvitation: { owner: "Agent 2", means: "A plan both agreed, in both diaries." }, proposeOtherTime: { owner: "Agent 2" }, declineInvitation: { owner: "Agent 2" },
    recordPublicity: { owner: "Agent 2", means: "Publicity on the visible identity only." }, requestRemoval: { owner: "Agent 2" },
    watchStory: { owner: "Agent 2" }, addDiaryReminder: { owner: "Agent 2", means: "A private diary note on the milestone date." },
  },
  // The receipt's outcome code a resolved card shows: by default the chosen choice's effect id; a receipt may name
  // another (texts.js `outcomes`). Reason codes for unavailable choices are cards.js NATIVE_EVENT_REASON_TEXTS.
  facts: {
    project: "the project's name (snapshot.projects by subjectId)", prototype: "the same", slot: "first free workshop slot (snapshot.workshopSlots)",
    reviewer: "first available reviewer's name (snapshot.reviewers → world.circle.people)", result: "the recorded test result: passed or failed",
    candidate: "contact's name", skill: "the recorded skill", rival: "contact's name", investor: "contact's name",
    journalist: "contact's name", outlet: "the outlet's name", contact: "contact's name", venue: "the venue's name", date: "a game day",
    identity: "the identity he was seen as", witness: "contact's name", milestone: "the milestone id (definition.milestones)",
    status: "matched, diverged or unresolved (ukCheckpoints)", remembered: "who he remembers in office", current: "who the settled record holds, if anyone",
  },
});
