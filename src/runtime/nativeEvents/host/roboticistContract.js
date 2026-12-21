/*! Open Historia — native events: the Roboticist pack in the planner's contract © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Integration (Agent 4). The pack (packs/roboticist) was authored against Contract v1's draft names; the planner
// (registry.js, conditions.js) accepts a fixed allowlist. This translates each definition once, at load:
//   · conditions are renamed to the planner's own fact names (effects and chains key off those names);
//   · `parent` becomes the parent's `followUps`; display-only fields (outcomes, milestones) stay with the pack;
//   · per-choice guards (`requires` on a choice) stay outside the planner, on the definition `get` returns;
//   · the calibration children follow the project, as adapters/calibration.js does for the first three.
// Nothing is guessed: a condition with no mapping throws, so a new pack field fails at load, never silently.

// i18n-ignore: engine ids, never shown.
const RENAMES = Object.freeze({
  activeResearchTag: "activeResearchTag", minimumActiveDays: "minimumActiveDays", power: "power",
  workingPrototype: "workingPrototype", contactAvailable: "contactAvailable", knownCompetitor: "knownCompetitor",
  suitableInvestor: "suitableInvestor", publicCoverage: "publicCoverage", sharedVenue: "sharedVenue",
  mutualInterest: "mutualInterest", civilianIdentityHidden: "civilianIdentityHidden", playerInformed: "playerInformed",
  demoPublic: "publicDemo", demoVerified: "verifiedDemo", contactFree: "contactAvailable", playerFree: "playerFree",
  faceVisible: "visibleFace", visibleIdentity: "publicPhoto", footageInconclusive: "inconclusiveFootage",
  credibleLinkedEvidence: "linkedEvidence", reviewOffered: "reviewerAccepted",
});
// Conditions that together are one planner fact.
const MERGES = Object.freeze([
  { all: ["contactAdult", "playerAdult"], into: "bothAdults" },
  { all: ["knownContact", "contactAdult", "recordedSkill"], into: "knownCandidate" },
  { all: ["contactAdult"], into: "bothAdults" },
]);
const CALIBRATION = Object.freeze({
  "roboticist.coldStart": { calibrationCompleted: true },
  "roboticist.prototypeAudience": { workingPrototype: true, calibrationPassed: true },
});

export function plannerRequires(definition) {
  if (CALIBRATION[definition.id]) return { ...CALIBRATION[definition.id] };
  const left = { ...definition.requires };
  const out = {};
  if ("leadDays" in left) { delete left.leadDays; out.milestoneApproaching = true; }
  if ("checkpoint" in left) delete left.checkpoint; // becomes the subject filter
  for (const { all, into } of MERGES) {
    if (all.every((key) => left[key] === true)) { for (const key of all) delete left[key]; out[into] = true; }
  }
  for (const [key, value] of Object.entries(left)) {
    if (!Object.hasOwn(RENAMES, key)) throw new Error(`Native events: ${definition.id} names an unmapped condition ${key}`);
    out[RENAMES[key]] = value;
  }
  return out;
}

export function plannerDefinitions(definitions) {
  const children = new Map();
  for (const d of definitions) if (d.parent) children.set(d.parent, [...(children.get(d.parent) ?? []), d.id]);
  return definitions.map((d) => {
    // eslint-disable-next-line no-unused-vars
    const { outcomes, parent, milestones, chanceModifiers, requires, choices, ...rest } = d;
    const out = { ...rest, requires: plannerRequires(d), choices: choices.map(({ id, effect }) => ({ id, effect })), followUps: children.get(d.id) ?? [] };
    if (chanceModifiers) out.modifier = "attention";
    if (d.requires?.checkpoint) out.subjectId = d.requires.checkpoint;
    if (CALIBRATION[d.id]) out.subject = "projectId";
    return out;
  });
}

// The compiled registry; `get` returns the planner definition with the pack's own per-choice guards restored.
export function roboticistRegistry(pack, createRegistry, { effectIds, templateIds = Object.keys(pack.texts) } = {}) {
  const registry = createRegistry(plannerDefinitions(pack.definitions), { effectIds, templateIds });
  const guarded = new Map();
  for (const d of pack.definitions) {
    if (!d.choices.some((c) => c.requires)) continue;
    guarded.set(d.id, Object.freeze({ ...registry.get(d.id), choices: d.choices, ...(d.id === "roboticist.coldStart" ? { recordedCalibration: true } : {}) }));
  }
  return { ...registry, get: (id) => guarded.get(id) ?? registry.get(id) };
}
