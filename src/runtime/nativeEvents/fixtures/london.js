// Contract v1. Synthetic, provider-free data. Never mount this pack in a real save.
export const FROM = "2016-01-01";
export const TO = "2016-01-15";
export const HIT_SEED = 4;
export const QUIET_SEED = 1;

export const sensorDrift = {
  id: "roboticist.sensorDrift", version: 1, category: "intelligence",
  trigger: "research.weekCompleted", subject: "projectId",
  requires: { activeResearchTag: "robotics", minimumActiveDays: 7, power: "Absolute Mind" },
  chancePerWeek: 0.15, cooldownDays: 60, audience: "private", template: "sensorDrift",
  choices: [
    { id: "test", effect: "scheduleCalibration" },
    { id: "review", effect: "offerPeerReview" },
    { id: "defer", effect: "dismiss" },
  ],
};

// Deliberately short ID for card and stale-click tests. Live IDs are opaque.
export const pendingOccurrence = {
  occurrenceId: "demo-arm-01-week-1", definitionId: sensorDrift.id, version: 1,
  campaignId: "demo-london", subjectId: "arm-01", date: "2016-01-08",
  priority: 0, blocking: false, audience: "private", template: sensorDrift.template,
  choices: sensorDrift.choices.map(choice => ({ ...choice })),
  cooldownKey: '["roboticist.sensorDrift","arm-01"]', cooldownDays: 60,
};

export function londonFixture({ seed = HIT_SEED, pending = false, reviewerAvailable = true } = {}) {
  const reviewer = { id: "reviewer-01", name: "Alex Reed", born: "1984-03-20", status: "active" };
  const project = { id: "arm-01", tag: "robotics", active: true, workingPrototype: true };
  return {
    campaignId: "demo-london", player: "P1", date: pending ? TO : FROM,
    definitions: [structuredClone(sensorDrift)],
    world: {
      character: { born: "1997-03-19", powers: [{ name: "Absolute Mind", always: true }] },
      circle: { people: [reviewer] }, schedule: { plans: [] },
      nativeEvents: {
        seed, pending: pending ? [structuredClone(pendingOccurrence)] : [],
        resolvedIds: [], cooldowns: {}, followUps: [],
      },
    },
    projects: [project],
    workshopSlots: [{ id: "slot-01", date: "2016-01-16", part: "morning", where: "London workshop" }],
    reviewers: [{ id: reviewer.id, available: reviewerAvailable }],
    opportunities: [{
      trigger: sensorDrift.trigger, projectId: project.id, eligibleFrom: FROM,
      facts: { activeResearchTag: project.tag, workingPrototype: true },
    }],
  };
}
