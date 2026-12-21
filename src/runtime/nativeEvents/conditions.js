import { gameDateDayNumber, isCanonicalGameDate } from "../gameDates.js";

// Only read the host's structured, dated facts. Missing facts never satisfy a negative check.
const flags = [
  "testResultRecorded", "reviewOffered", "knownContact", "contactAdult", "playerAdult",
  "recordedSkill", "demoPublic", "demoVerified", "contactFree", "faceVisible",
  "visibleIdentity", "footageInconclusive", "credibleLinkedEvidence",
  "workingPrototype", "calibrationCompleted", "calibrationPassed", "reviewerAccepted",
  "knownCandidate", "knownCompetitor", "publicDemo", "verifiedDemo", "suitableInvestor",
  "publicCoverage", "sharedVenue", "contactAvailable", "bothAdults", "mutualInterest",
  "boundariesClear", "eligibleAudience", "socialGathering", "publicPhoto", "visibleFace",
  "inconclusiveFootage", "linkedEvidence", "milestoneApproaching",
  // Integration: the Roboticist pack's remaining host facts (host/roboticistContract.js).
  "civilianIdentityHidden", "playerInformed", "playerFree",
];
const text = value => typeof value === "string" && value.trim().length > 0;

export function validateRequires(requires) {
  if (!requires || Object.getPrototypeOf(requires) !== Object.prototype) throw new Error("Invalid requires");
  for (const [key, value] of Object.entries(requires)) {
    if (flags.includes(key) && typeof value === "boolean") continue;
    if (["activeResearchTag", "power"].includes(key) && text(value)) continue;
    if (key === "minimumActiveDays" && Number.isSafeInteger(value) && value >= 0) continue;
    if (key === "bookingEffect" && value === "scheduleCalibration") continue;
    if (key === "lastTestResult" && ["passed", "failed"].includes(value)) continue;
    if (key === "leadDays" && Number.isSafeInteger(value) && value > 0 && value <= 366) continue;
    if (key === "checkpoint" && value === "ukJuly2016") continue;
    if (key === "historyStatus" && ["matched", "diverged", "unresolved"].includes(value)) continue;
    throw new Error("Unsupported condition or invalid value: " + key);
  }
}

// A duplicate project ID is ambiguous. Never select an arbitrary project from that pair.
export function conditionContext(snapshot) {
  const projects = new Map();
  for (const project of snapshot.projects ?? []) {
    if (project?.id) projects.set(project.id, projects.has(project.id) ? null : project);
  }
  const character = snapshot.world?.character;
  const powers = new Map();
  for (const p of character?.powers ?? []) {
    if (p?.name && p.setting?.toLowerCase() !== "off" && p.active !== false) powers.set(p.name, p);
  }
  return { projects, powers, looks: Number(character?.looks) || 0 };
}

// A project may have left active research by the landing. Only the scheduler's
// bounded weekly intervals can attest to past work. Never reactivate it for a
// booking, or infer a discovery from a missing, paused or cancelled project.
function researchedDuring(project, interval) {
  if (project.active === true) return true;
  if (project.active !== false || !interval?.eligibleThrough ||
      !isCanonicalGameDate(project.started) || !isCanonicalGameDate(project.completedOn)) return false;
  const elapsed = gameDateDayNumber(interval.eligibleFrom) - gameDateDayNumber(project.started);
  return elapsed >= (interval.priorActiveDays ?? 0) &&
    gameDateDayNumber(interval.eligibleThrough) <= gameDateDayNumber(project.completedOn);
}

export function eligible(definition, subjectId, facts, activeDays, context, interval) {
  if (definition.requires.testResultRecorded && !["passed", "failed"].includes(facts.result)) return false;
  for (const [key, expected] of Object.entries(definition.requires)) {
    switch (key) {
      case "activeResearchTag": {
        const project = context.projects.get(subjectId);
        if (project?.tag !== expected || facts.activeResearchTag !== expected || !researchedDuring(project, interval)) return false;
        break;
      }
      case "power":
        if (!context.powers.has(expected)) return false;
        if (Object.hasOwn(facts, "powers") && !(Array.isArray(facts.powers) && facts.powers.includes(expected))) return false;
        break;
      case "minimumActiveDays":
        if (!Number.isSafeInteger(activeDays) || activeDays < expected) return false;
        break;
      default:
        if (!Object.hasOwn(facts, key) || facts[key] !== expected) return false;
    }
  }
  return true;
}

// This changes the likelihood of being noticed, never a person's decision or consent.
export function probability(definition, facts, context) {
  const base = definition.chancePerWeek ?? definition.chance ?? 1;
  const modifiers = definition.chanceModifiers;
  if (!modifiers && definition.modifier !== "attention") return base;
  const audience = modifiers
    ? facts.sharedVenue === true && facts.contactFree === true && facts.playerAdult === true && facts.contactAdult === true
    : facts.eligibleAudience === true;
  if (!audience) return 0;
  const looks = context.looks === 10 ? (modifiers?.looks[10] ?? 3)
    : context.looks >= 8 ? (modifiers?.looks[8] ?? 1.5) : 1;
  const power = context.powers.get("Magnetism");
  const magnetism = power?.always && power.setting === "Full" ? (modifiers?.magnetismFull ?? 2) : 1;
  const social = facts.socialGathering === true ? (modifiers?.socialGathering ?? 2) : 1;
  return Math.min(modifiers?.cap ?? 0.8, base * looks * magnetism * social);
}
