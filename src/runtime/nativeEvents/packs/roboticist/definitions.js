/*! Open Historia — native events: Fate: London, Roboticist's first fifteen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Roboticist pack's event definitions (docs/integration/native-event-engine.md, "First 15 playable events").
// Data only, in Contract v1's shape (Agent 1's fixtures/london.js `sensorDrift` is event 1, field for field). The
// planner (Agent 1) reads `trigger`, `subject`, `requires`, the chance and the cooldown; the effects (Agent 2) carry
// out each choice's `effect`; the cards (cards.js) show the words in texts.js under `template`.
//
// What a definition names that the engine does not have yet is listed in dependencies.js, for Agents 1 and 2 to
// support or refuse. Nothing here is simulated: a choice whose effect does not exist must be refused at load.
//
// Owner direction: he is a time traveller with powers far beyond anyone. No event here sets him back, invents a
// rival's attack, a scandal or a cost for using a power. Other people choose for themselves: an invitation can be
// declined, attention is never interest, and nothing romantic runs without both adults' own record of it.

// i18n-ignore: ids, triggers, conditions and effect names for the engine, never shown.
export const ROBOTICIST_EVENT_DEFINITIONS = Object.freeze([
  // 1 · An elegant solution. Seven days into active robotics research, Absolute Mind spots the sensor drift.
  {
    id: "roboticist.sensorDrift", version: 1, category: "intelligence",
    trigger: "research.weekCompleted", subject: "projectId",
    requires: { activeResearchTag: "robotics", minimumActiveDays: 7, power: "Absolute Mind" },
    chancePerWeek: 0.15, cooldownDays: 60, audience: "private", template: "sensorDrift",
    choices: [
      { id: "test", effect: "scheduleCalibration" },
      { id: "review", effect: "offerPeerReview" },
      { id: "defer", effect: "dismiss" },
    ],
    outcomes: ["scheduleCalibration", "offerPeerReview", "dismiss"],
  },
  // 2 · The cold-start test. The booked calibration test happened and its result is recorded.
  {
    id: "roboticist.coldStart", version: 1, category: "intelligence",
    trigger: "schedule.bookingCompleted", subject: "bookingId",
    requires: { bookingEffect: "scheduleCalibration", testResultRecorded: true },
    chance: 1, cooldownDays: 0, audience: "private", template: "coldStart",
    parent: "roboticist.sensorDrift",
    choices: [
      { id: "noted", effect: "dismiss", requires: { result: "passed" } },
      { id: "retest", effect: "scheduleCalibration", requires: { result: "failed" } },
      { id: "review", effect: "offerPeerReview", requires: { result: "failed" } },
    ],
    outcomes: ["dismiss", "scheduleCalibration", "offerPeerReview"],
  },
  // 3 · An audience for the prototype. A passed calibration on a verified working prototype.
  {
    id: "roboticist.prototypeAudience", version: 1, category: "opportunity",
    trigger: "research.testPassed", subject: "projectId",
    requires: { lastTestResult: "passed", workingPrototype: true },
    chance: 1, cooldownDays: 90, audience: "private", template: "prototypeAudience",
    parent: "roboticist.coldStart",
    choices: [
      { id: "publicDemo", effect: "schedulePublicDemo" },
      { id: "privateViewing", effect: "schedulePrivateViewing" },
      { id: "secrecy", effect: "keepPrototypeSecret" },
    ],
    outcomes: ["schedulePublicDemo", "schedulePrivateViewing", "keepPrototypeSecret"],
  },
  // 4 · A second pair of eyes. The reviewer he asked has accepted.
  {
    id: "roboticist.secondPairOfEyes", version: 1, category: "people",
    trigger: "contact.reviewAccepted", subject: "contactId",
    requires: { reviewOffered: true, contactAvailable: true },
    chance: 1, cooldownDays: 0, audience: "private", template: "secondPairOfEyes",
    parent: "roboticist.sensorDrift",
    choices: [
      { id: "session", effect: "scheduleFeedbackSession" },
      { id: "notes", effect: "requestWrittenNotes" },
      { id: "withdraw", effect: "withdrawReview" },
    ],
    outcomes: ["scheduleFeedbackSession", "requestWrittenNotes", "withdrawReview"],
  },
  // 5 · The overlooked engineer. The Talent Eye on someone he already knows.
  {
    id: "roboticist.overlookedEngineer", version: 1, category: "people",
    trigger: "people.weekCompleted", subject: "contactId",
    requires: { power: "The Talent Eye", knownContact: true, contactAdult: true, recordedSkill: true },
    chancePerWeek: 0.1, cooldownDays: 45, audience: "private", template: "overlookedEngineer",
    choices: [
      { id: "interview", effect: "scheduleInterview" },
      { id: "remember", effect: "noteTalent" },
      { id: "pass", effect: "dismiss" },
    ],
    outcomes: ["scheduleInterview", "noteTalent", "dismiss"],
  },
  // 6 · A rival takes notice. After a public demo, a competitor he knows asks to see more. No attack, no setback.
  {
    id: "roboticist.rivalNotice", version: 1, category: "people",
    trigger: "event.publicDemoHeld", subject: "contactId",
    requires: { knownCompetitor: true, demoPublic: true },
    chance: 0.5, cooldownDays: 120, audience: "private", template: "rivalNotice",
    parent: "roboticist.prototypeAudience",
    choices: [
      { id: "meet", effect: "scheduleMeeting" },
      { id: "watch", effect: "watchContact" },
      { id: "ignore", effect: "dismiss" },
    ],
    outcomes: ["scheduleMeeting", "watchContact", "dismiss"],
  },
  // 7 · A funding introduction. A verified demo and a suitable investor: a meeting, never money by itself.
  {
    id: "roboticist.fundingIntroduction", version: 1, category: "opportunity",
    trigger: "event.demoHeld", subject: "contactId",
    requires: { demoVerified: true, suitableInvestor: true },
    chance: 0.6, cooldownDays: 120, audience: "private", template: "fundingIntroduction",
    parent: "roboticist.prototypeAudience",
    choices: [
      { id: "meet", effect: "scheduleInvestorMeeting" },
      { id: "decline", effect: "dismiss" },
    ],
    outcomes: ["scheduleInvestorMeeting", "dismiss"],
  },
  // 8 · A journalist calls. Recorded public coverage of him or his work.
  {
    id: "roboticist.journalistCalls", version: 1, category: "press",
    trigger: "press.coverageRecorded", subject: "contactId",
    requires: { publicCoverage: true },
    chance: 0.5, cooldownDays: 30, audience: "private", template: "journalistCalls",
    choices: [
      { id: "interview", effect: "schedulePressInterview" },
      { id: "statement", effect: "recordStatement" },
      { id: "silence", effect: "dismiss" },
    ],
    outcomes: ["schedulePressInterview", "recordStatement", "dismiss"],
  },
  // 9 · A familiar face. He is at a public venue where an adult he knows is too. Attention is never interest.
  {
    id: "roboticist.familiarFace", version: 1, category: "people",
    trigger: "schedule.publicVenueAttended", subject: "contactId",
    requires: { sharedVenue: true, contactFree: true, contactAdult: true, playerAdult: true },
    chancePerWeek: 0.05,
    chanceModifiers: { looks: { 8: 1.5, 10: 3 }, magnetismFull: 2, socialGathering: 2, cap: 0.6 },
    cooldownDays: 21, audience: "private", template: "familiarFace",
    choices: [
      { id: "talk", effect: "logConversation" },
      { id: "wave", effect: "dismiss" },
    ],
    outcomes: ["logConversation", "dismiss"],
  },
  // 10 · An invitation for two. She asks him, by her own choice, after mutual interest both have shown.
  {
    id: "roboticist.invitationForTwo", version: 1, category: "people",
    trigger: "people.mutualInterestRecorded", subject: "contactId",
    requires: { mutualInterest: true, contactAdult: true, playerAdult: true, contactFree: true, playerFree: true },
    chance: 0.5, cooldownDays: 30, audience: "private", template: "invitationForTwo",
    choices: [
      { id: "accept", effect: "acceptInvitation" },
      { id: "reschedule", effect: "proposeOtherTime" },
      { id: "decline", effect: "declineInvitation" },
    ],
    outcomes: ["acceptInvitation", "proposeOtherTime", "declineInvitation"],
  },
  // 11 · A photograph circulates. A public photo with his face, credited to the identity he was seen as.
  {
    id: "roboticist.photoCirculates", version: 1, category: "press",
    trigger: "media.photoPublished", subject: "photoId",
    requires: { faceVisible: true, visibleIdentity: true },
    chance: 1, cooldownDays: 14, audience: "private", template: "photoCirculates",
    choices: [
      { id: "embrace", effect: "recordPublicity" },
      { id: "takedown", effect: "requestRemoval" },
      { id: "ignore", effect: "dismiss" },
    ],
    outcomes: ["recordPublicity", "requestRemoval", "dismiss"],
  },
  // 12 · The wrong silhouette. Inconclusive footage of the Emperor: a rumour, never his civilian name.
  {
    id: "roboticist.wrongSilhouette", version: 1, category: "press",
    trigger: "media.emperorFootage", subject: "footageId",
    requires: { footageInconclusive: true, civilianIdentityHidden: true },
    chance: 1, cooldownDays: 30, audience: "private", template: "wrongSilhouette",
    choices: [
      { id: "watch", effect: "watchStory" },
      { id: "statement", effect: "recordStatement", identity: "The Emperor" },
      { id: "ignore", effect: "dismiss" },
    ],
    outcomes: ["watchStory", "recordStatement", "dismiss"],
  },
  // 13 · A witness recognises a detail. Credible linked evidence: the suspicion is that witness's alone. The card
  // shows only where he has a recorded way to know (someone tells him, or JAX watches the footage).
  {
    id: "roboticist.witnessDetail", version: 1, category: "intelligence",
    trigger: "evidence.linkRecorded", subject: "contactId",
    requires: { credibleLinkedEvidence: true, playerInformed: true },
    chance: 1, cooldownDays: 60, audience: "private", template: "witnessDetail",
    choices: [
      { id: "meet", effect: "scheduleMeeting" },
      { id: "watch", effect: "watchContact" },
      { id: "leave", effect: "dismiss" },
    ],
    outcomes: ["scheduleMeeting", "watchContact", "dismiss"],
  },
  // 14 · A date he remembers. An authored milestone of the timeline he came from is a week away.
  {
    id: "roboticist.dateRemembered", version: 1, category: "memory",
    trigger: "calendar.memoryApproaching", subject: "milestoneId",
    requires: { leadDays: 7 },
    chance: 1, cooldownDays: 0, audience: "private", template: "dateRemembered",
    milestones: [
      { id: "ukEuReferendum", date: "2016-06-23" },
      { id: "ukNewPrimeMinister", date: "2016-07-13" },
    ],
    choices: [
      { id: "diary", effect: "addDiaryReminder" },
      { id: "noted", effect: "dismiss" },
    ],
    outcomes: ["addDiaryReminder", "dismiss"],
  },
  // 15 · A different July. Agent 1's UK checks compare what he remembers with the settled government record.
  {
    id: "roboticist.differentJuly", version: 1, category: "memory",
    trigger: "history.checkpointSettled", subject: "checkpointId",
    requires: { checkpoint: "ukJuly2016" },
    chance: 1, cooldownDays: 0, audience: "private", template: "differentJuly",
    choices: [
      { id: "noted", effect: "dismiss" },
    ],
    outcomes: ["dismiss"],
  },
]);
