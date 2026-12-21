/*! Open Historia — native events: test cases for the Roboticist pack © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For every event: an eligible and an ineligible opportunity row for the planner (Agent 1: the row's `facts` against
// the definition's `requires`), and the facts a card is shown with (cards.test.js, the screenshots). Synthetic test
// data with made-up names: never mounted in a real save.

// i18n-ignore: test data, never shown.
export const ROBOTICIST_EVENT_CASES = Object.freeze({
  "roboticist.sensorDrift": {
    eligible: { trigger: "research.weekCompleted", projectId: "arm-01", facts: { activeResearchTag: "robotics", activeDays: 7, powers: ["Absolute Mind"] } },
    ineligible: { trigger: "research.weekCompleted", projectId: "arm-01", facts: { activeResearchTag: "robotics", activeDays: 7, powers: [] }, failing: "power" },
    cardFacts: { project: "the Mk I arm", slot: "16 January 2016, morning", reviewer: "Alex Reed" },
  },
  "roboticist.coldStart": {
    eligible: { trigger: "schedule.bookingCompleted", bookingId: "booking-01", facts: { bookingEffect: "scheduleCalibration", testResultRecorded: true, result: "failed" } },
    ineligible: { trigger: "schedule.bookingCompleted", bookingId: "booking-01", facts: { bookingEffect: "scheduleCalibration", testResultRecorded: false }, failing: "testResultRecorded" },
    cardFacts: { project: "the Mk I arm", result: "failed", slot: "23 January 2016, morning", reviewer: "Alex Reed" },
  },
  "roboticist.prototypeAudience": {
    eligible: { trigger: "research.testPassed", projectId: "arm-01", facts: { lastTestResult: "passed", workingPrototype: true } },
    ineligible: { trigger: "research.testPassed", projectId: "arm-01", facts: { lastTestResult: "passed", workingPrototype: false }, failing: "workingPrototype" },
    cardFacts: { prototype: "The Mk I arm" },
  },
  "roboticist.secondPairOfEyes": {
    eligible: { trigger: "contact.reviewAccepted", contactId: "reviewer-01", facts: { reviewOffered: true, contactAvailable: true } },
    ineligible: { trigger: "contact.reviewAccepted", contactId: "reviewer-01", facts: { reviewOffered: false, contactAvailable: true }, failing: "reviewOffered" },
    cardFacts: { reviewer: "Alex Reed" },
  },
  "roboticist.overlookedEngineer": {
    eligible: { trigger: "people.weekCompleted", contactId: "contact-02", facts: { powers: ["The Talent Eye"], knownContact: true, contactAdult: true, recordedSkill: true } },
    ineligible: { trigger: "people.weekCompleted", contactId: "contact-02", facts: { powers: ["The Talent Eye"], knownContact: true, contactAdult: true, recordedSkill: false }, failing: "recordedSkill" },
    cardFacts: { candidate: "Priya Shah", skill: "a gift for control systems" },
  },
  "roboticist.rivalNotice": {
    eligible: { trigger: "event.publicDemoHeld", contactId: "contact-03", facts: { knownCompetitor: true, demoPublic: true } },
    ineligible: { trigger: "event.publicDemoHeld", contactId: "contact-03", facts: { knownCompetitor: true, demoPublic: false }, failing: "demoPublic" },
    cardFacts: { rival: "Marcus Hale" },
  },
  "roboticist.fundingIntroduction": {
    eligible: { trigger: "event.demoHeld", contactId: "contact-04", facts: { demoVerified: true, suitableInvestor: true } },
    ineligible: { trigger: "event.demoHeld", contactId: "contact-04", facts: { demoVerified: false, suitableInvestor: true }, failing: "demoVerified" },
    cardFacts: { investor: "Helen Ward" },
  },
  "roboticist.journalistCalls": {
    eligible: { trigger: "press.coverageRecorded", contactId: "contact-05", facts: { publicCoverage: true } },
    ineligible: { trigger: "press.coverageRecorded", contactId: "contact-05", facts: { publicCoverage: false }, failing: "publicCoverage" },
    cardFacts: { journalist: "Tom Price", outlet: "The Independent" },
  },
  "roboticist.familiarFace": {
    eligible: { trigger: "schedule.publicVenueAttended", contactId: "contact-06", facts: { sharedVenue: true, contactFree: true, contactAdult: true, playerAdult: true, looks: 8 } },
    ineligible: { trigger: "schedule.publicVenueAttended", contactId: "contact-06", facts: { sharedVenue: true, contactFree: true, contactAdult: false, playerAdult: true }, failing: "contactAdult" },
    cardFacts: { contact: "Emma Clarke", venue: "the Barbican" },
  },
  "roboticist.invitationForTwo": {
    eligible: { trigger: "people.mutualInterestRecorded", contactId: "contact-06", facts: { mutualInterest: true, contactAdult: true, playerAdult: true, contactFree: true, playerFree: true } },
    ineligible: { trigger: "people.mutualInterestRecorded", contactId: "contact-06", facts: { mutualInterest: false, contactAdult: true, playerAdult: true, contactFree: true, playerFree: true }, failing: "mutualInterest" },
    cardFacts: { contact: "Emma Clarke", date: "2016-02-12" },
  },
  "roboticist.photoCirculates": {
    eligible: { trigger: "media.photoPublished", photoId: "photo-01", facts: { faceVisible: true, visibleIdentity: true, identity: "Rowan Hale" } },
    ineligible: { trigger: "media.photoPublished", photoId: "photo-01", facts: { faceVisible: false, visibleIdentity: true }, failing: "faceVisible" },
    cardFacts: { identity: "Rowan Hale" },
  },
  "roboticist.wrongSilhouette": {
    eligible: { trigger: "media.emperorFootage", footageId: "footage-01", facts: { footageInconclusive: true, civilianIdentityHidden: true } },
    ineligible: { trigger: "media.emperorFootage", footageId: "footage-01", facts: { footageInconclusive: false, civilianIdentityHidden: true }, failing: "footageInconclusive" },
    cardFacts: {},
  },
  "roboticist.witnessDetail": {
    eligible: { trigger: "evidence.linkRecorded", contactId: "contact-07", facts: { credibleLinkedEvidence: true, playerInformed: true } },
    ineligible: { trigger: "evidence.linkRecorded", contactId: "contact-07", facts: { credibleLinkedEvidence: true, playerInformed: false }, failing: "playerInformed" },
    cardFacts: { witness: "Dan Foster" },
  },
  "roboticist.dateRemembered": {
    eligible: { trigger: "calendar.memoryApproaching", milestoneId: "ukEuReferendum", facts: { leadDays: 7 } },
    ineligible: { trigger: "calendar.memoryApproaching", milestoneId: "ukEuReferendum", facts: { leadDays: 30 }, failing: "leadDays" },
    cardFacts: { milestone: "ukEuReferendum", date: "2016-06-23" },
  },
  "roboticist.differentJuly": {
    eligible: { trigger: "history.checkpointSettled", checkpointId: "ukJuly2016", facts: { checkpoint: "ukJuly2016" } },
    ineligible: { trigger: "history.checkpointSettled", checkpointId: "ukJune2016", facts: { checkpoint: "ukJune2016" }, failing: "checkpoint" },
    cardFacts: { status: "diverged", remembered: "Theresa May", current: "David Cameron" },
  },
});
