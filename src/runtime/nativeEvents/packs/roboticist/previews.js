/*! Open Historia — native events: preview snapshots for the Roboticist cards © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Events 1 to 3 in every state a card can be in (open, a choice not possible now, chosen, passed), for screenshots,
// tests and the integrator's demo. Built on the agreed day-one fixture's ids (demo-london, P1, arm-01, reviewer-01).
// Synthetic: never mounted in a real save.

const base = (occurrences, { reviewerAvailable = true, slots = true } = {}) => ({
  campaignId: "demo-london",
  player: "P1",
  date: "2016-02-01",
  world: {
    circle: { people: [{ id: "reviewer-01", name: "Alex Reed", born: "1984-03-20", status: "active" }] },
    schedule: { plans: [] },
    nativeEvents: { seed: 4, occurrences, resolvedIds: [], cooldowns: {}, followUps: [] },
  },
  projects: [{ id: "arm-01", name: "the Mk I arm", tag: "robotics", active: true, workingPrototype: true }],
  workshopSlots: slots ? [{ id: "slot-01", date: "2016-01-16", part: "morning", where: "London workshop" }] : [],
  reviewers: [{ id: "reviewer-01", available: reviewerAvailable }],
});

const occurrence = (id, definitionId, date, extra = {}) => ({
  occurrenceId: id, definitionId, version: 1, campaignId: "demo-london", subjectId: "arm-01", date, audience: "private", ...extra,
});

// i18n-ignore: preview data, never shown in a game.
export const ROBOTICIST_CARD_PREVIEWS = Object.freeze([
  { name: "sensorDrift open", snapshot: base([occurrence("preview-drift-open", "roboticist.sensorDrift", "2016-01-08")]) },
  { name: "sensorDrift, nobody free to review", snapshot: base([occurrence("preview-drift-busy", "roboticist.sensorDrift", "2016-01-08")], { reviewerAvailable: false }) },
  { name: "sensorDrift chosen", snapshot: base([occurrence("preview-drift-done", "roboticist.sensorDrift", "2016-01-08", { status: "resolved", resolved: { optionId: "test" } })]) },
  { name: "sensorDrift passed", snapshot: base([occurrence("preview-drift-gone", "roboticist.sensorDrift", "2016-01-08", { status: "expired" })]) },
  { name: "coldStart failed", snapshot: base([occurrence("preview-cold-failed", "roboticist.coldStart", "2016-01-16", { subjectId: "booking-01", facts: { result: "failed", project: "the Mk I arm" } })]) },
  { name: "coldStart failed, no free session", snapshot: base([occurrence("preview-cold-noslot", "roboticist.coldStart", "2016-01-16", { subjectId: "booking-01", facts: { result: "failed", project: "the Mk I arm" } })], { slots: false }) },
  { name: "coldStart passed", snapshot: base([occurrence("preview-cold-passed", "roboticist.coldStart", "2016-01-16", { subjectId: "booking-01", facts: { result: "passed", project: "the Mk I arm" } })]) },
  { name: "coldStart chosen", snapshot: base([occurrence("preview-cold-done", "roboticist.coldStart", "2016-01-16", { subjectId: "booking-01", facts: { result: "passed", project: "the Mk I arm" }, status: "resolved", resolved: { optionId: "noted" } })]) },
  { name: "prototypeAudience open", snapshot: base([occurrence("preview-audience-open", "roboticist.prototypeAudience", "2016-01-17")]) },
  { name: "prototypeAudience chosen", snapshot: base([occurrence("preview-audience-done", "roboticist.prototypeAudience", "2016-01-17", { status: "resolved", resolved: { optionId: "privateViewing" } })]) },
  { name: "prototypeAudience passed", snapshot: base([occurrence("preview-audience-gone", "roboticist.prototypeAudience", "2016-01-17", { status: "expired" })]) },
]);

export const ROBOTICIST_PREVIEW_VIEWER = Object.freeze({ id: "P1", campaignId: "demo-london" });
export const ROBOTICIST_PREVIEW_AS_OF = "2016-02-01";
