import { gameDateDayNumber, isCanonicalGameDate } from "../gameDates.js";
import { validateRequires } from "./conditions.js";

const baseEffects = ["scheduleCalibration", "offerPeerReview", "dismiss"];
const fields = new Set([
  "id", "version", "category", "trigger", "subject", "date", "subjectId", "requires",
  "chance", "chancePerWeek", "modifier", "cooldownDays", "priority", "blocking",
  "audience", "template", "choices", "followUps",
  "parent", "outcomes", "milestones", "chanceModifiers",
]);
export const validId = id => typeof id === "string" && id.trim() === id && id.length > 0 &&
  id.length <= 256 && !["__proto__", "prototype", "constructor"].includes(id);
export const validDate = date => typeof date === "string" && date.trim() === date && isCanonicalGameDate(date);
const check = (ok, message) => { if (!ok) throw new Error("Native events: " + message); };
const integer = n => Number.isSafeInteger(n) && n >= 0;

// The Roboticist host supplies dated observations in these domains. Other
// packs can use their own domain names without changing the scheduling loop.
const subjects = new Map([
  ["research.weekCompleted", "projectId"], ["schedule.bookingCompleted", "bookingId"],
  ["research.testPassed", "projectId"], ["contact.reviewAccepted", "contactId"],
  ["people.weekCompleted", "contactId"], ["event.publicDemoHeld", "contactId"],
  ["event.demoHeld", "contactId"], ["press.coverageRecorded", "contactId"],
  ["schedule.publicVenueAttended", "contactId"], ["people.mutualInterestRecorded", "contactId"],
  ["media.photoPublished", "photoId"], ["media.emperorFootage", "footageId"],
  ["evidence.linkRecorded", "contactId"], ["calendar.memoryApproaching", "milestoneId"],
  ["history.checkpointSettled", "checkpointId"],
]);
const weeklyTriggers = new Set(["research.weekCompleted", "people.weekCompleted", "schedule.publicVenueAttended"]);

function validatePackFields(d, weekly) {
  if (d.id.startsWith("roboticist.") && !d.date) {
    // Agent 2's calibration adapter follows the project through a verified booking.
    const bridged = d.trigger === "schedule.bookingCompleted" && d.subject === "projectId" &&
      d.requires.calibrationCompleted === true;
    check(bridged || subjects.get(d.trigger) === d.subject, "unsupported Roboticist trigger or subject");
    check(weekly === weeklyTriggers.has(d.trigger), "wrong trigger interval");
  }
  if (d.trigger === "calendar.memoryApproaching") {
    check(d.audience === "private" && d.subject === "milestoneId" && !weekly && d.requires.leadDays &&
      Array.isArray(d.milestones) && d.milestones.length, "invalid memory calendar");
    const ids = new Set();
    for (const m of d.milestones) {
      check(validId(m?.id) && validDate(m.date) && Object.keys(m).length === 2 && !ids.has(m.id), "invalid milestone");
      ids.add(m.id);
    }
  } else check(d.milestones === undefined, "unexpected milestones");
  if (d.trigger === "history.checkpointSettled") {
    check(d.audience === "private" && d.subject === "checkpointId" && !weekly &&
      d.requires.checkpoint === "ukJuly2016", "invalid history checkpoint");
  }
  const m = d.chanceModifiers;
  if (m !== undefined) {
    check(d.trigger === "schedule.publicVenueAttended" && weekly && !d.modifier &&
      m?.looks && Object.keys(m).length === 4 && Object.keys(m.looks).length === 2 &&
      m.looks[8] === 1.5 && m.looks[10] === 3 && m.magnetismFull === 2 &&
      m.socialGathering === 2 && m.cap === 0.6, "invalid attention modifiers");
  }
}

function validate(d, effects, templates) {
  check(validId(d?.id) && integer(d.version) && d.version > 0, "invalid definition ID or version");
  for (const key of Object.keys(d)) check(fields.has(key), "unknown definition field " + key);
  check(validId(d.category) && validId(d.template) && (!templates || templates.has(d.template)), "invalid template or category");
  check(["private", "public"].includes(d.audience), "invalid audience");
  check(d.blocking === undefined || typeof d.blocking === "boolean", "invalid blocking flag");
  check(Number.isSafeInteger(d.priority) && integer(d.cooldownDays), "invalid priority or cooldown");
  check(d.modifier === undefined || d.modifier === "attention", "unknown modifier");
  const weekly = d.chancePerWeek !== undefined;
  check(!(weekly && d.chance !== undefined), "conflicting probabilities");
  const chance = weekly ? d.chancePerWeek : d.chance;
  check(chance === undefined || (Number.isFinite(chance) && chance >= 0 && chance <= 1), "invalid probability");
  if (d.date !== undefined) {
    check(validDate(d.date) && validId(d.subjectId) && !weekly && d.trigger === undefined && d.subject === undefined, "invalid fixed date or subject");
  } else {
    check(validId(d.trigger) && validId(d.subject), "missing trigger or subject");
    check(d.subjectId === undefined || validId(d.subjectId), "invalid subject filter");
  }
  validateRequires(d.requires);
  validatePackFields(d, weekly);
  check(d.parent === undefined || validId(d.parent), "invalid parent");
  check(Array.isArray(d.choices) && (!d.blocking || d.choices.length), "invalid choices");
  const seen = new Set();
  for (const choice of d.choices) {
    check(validId(choice?.id) && !seen.has(choice.id), "duplicate or invalid option");
    check(validId(choice.effect) && effects.has(choice.effect), "unknown effect " + choice.effect);
    check(Object.keys(choice).every(k => ["id", "effect", "requires", "identity"].includes(k)), "unknown option field");
    if (choice.requires !== undefined) {
      check(d.requires.testResultRecorded === true && ["passed", "failed"].includes(choice.requires?.result) &&
        Object.keys(choice.requires).length === 1, "invalid option requirements");
    }
    if (choice.identity !== undefined) {
      check(d.trigger === "media.emperorFootage" && choice.effect === "recordStatement" &&
        choice.identity === "The Emperor", "invalid option identity");
    }
    seen.add(choice.id);
  }
  if (d.outcomes !== undefined) {
    const used = new Set(d.choices.map(c => c.effect));
    check(Array.isArray(d.outcomes) && used.size === d.outcomes.length &&
      d.outcomes.every(id => used.delete(id)), "invalid outcomes");
  }
  check(Array.isArray(d.followUps) && d.followUps.every(validId) &&
    new Set(d.followUps).size === d.followUps.length, "invalid follow-ups");
}

export const MAX_CHAIN_DEPTH = 16;

function checkChains(byId) {
  const depths = new Map(), visiting = new Set();
  function visit(id, path) {
    check(byId.has(id), "missing follow-up " + id);
    check(!visiting.has(id), "cycle through " + id);
    check(path <= MAX_CHAIN_DEPTH, "chain too deep");
    if (depths.has(id)) return depths.get(id);
    visiting.add(id);
    let depth = 0;
    for (const next of byId.get(id).followUps) {
      const child = byId.get(next);
      check(!child?.milestones && child?.trigger !== "history.checkpointSettled", "calendar event cannot be queued");
      depth = Math.max(depth, 1 + visit(next, path + 1));
    }
    visiting.delete(id);
    check(depth <= MAX_CHAIN_DEPTH, "chain too deep");
    depths.set(id, depth);
    return depth;
  }
  for (const id of byId.keys()) visit(id, 0);
}

// Compile once per active pack. Only the host supplies extra registered effect/template IDs.
export function createRegistry(definitions, { effectIds = baseEffects, templateIds } = {}) {
  check(Array.isArray(definitions), "expected definitions");
  const effects = new Set(effectIds), templates = templateIds && new Set(templateIds);
  const byId = new Map(), byTrigger = new Map(), calendar = [], memories = [];
  for (const raw of definitions) {
    const d = { requires: {}, choices: [], followUps: [], cooldownDays: 0, priority: 0, blocking: false, ...raw };
    validate(d, effects, templates);
    check(!byId.has(d.id), "duplicate definition " + d.id);
    d.choices = Object.freeze(d.choices.map(c => Object.freeze(c.requires
      ? { ...c, requires: Object.freeze({ ...c.requires }) } : { ...c })));
    if (d.outcomes) d.outcomes = Object.freeze([...d.outcomes]);
    if (d.milestones) {
      d.milestones = Object.freeze(d.milestones.map(m => Object.freeze({ ...m })));
      memories.push(d);
    }
    if (d.chanceModifiers) d.chanceModifiers = Object.freeze({ ...d.chanceModifiers,
      looks: Object.freeze({ ...d.chanceModifiers.looks }) });
    d.requires = Object.freeze({ ...d.requires });
    d.followUps = [...d.followUps];
    byId.set(d.id, d);
    if (d.date) calendar.push({ day: gameDateDayNumber(d.date), definition: d });
    else {
      // A trigger may carry different ID fields. Avoid visiting every named
      // subject in a pack when just one of those subjects has changed.
      if (!byTrigger.has(d.trigger)) byTrigger.set(d.trigger, new Map());
      const fields = byTrigger.get(d.trigger);
      if (!fields.has(d.subject)) fields.set(d.subject, new Map());
      const subjects = fields.get(d.subject);
      if (!subjects.has(d.subjectId)) subjects.set(d.subjectId, []);
      subjects.get(d.subjectId).push(d);
    }
  }
  for (const d of byId.values()) {
    if (!d.parent) continue;
    const parent = byId.get(d.parent);
    check(parent, "missing parent " + d.parent);
    if (!parent.followUps.includes(d.id)) parent.followUps.push(d.id);
  }
  checkChains(byId);
  for (const d of byId.values()) {
    Object.freeze(d.followUps);
    Object.freeze(d);
  }
  calendar.sort((a, b) => a.day - b.day);
  return Object.freeze({
    get: id => byId.get(id),
    memories: Object.freeze(memories),
    julyCheckpoint: byTrigger.has("history.checkpointSettled"),
    *forTrigger(row) {
      for (const [field, subjects] of byTrigger.get(row.trigger) ?? []) {
        if (!Object.hasOwn(row, field) || !validId(row[field])) continue;
        yield* subjects.get(undefined) ?? [];
        yield* subjects.get(row[field]) ?? [];
      }
    },
    *inWindow(start, end) {
      let lo = 0, hi = calendar.length;
      while (lo < hi) {
        const mid = (lo + hi) >>> 1;
        if (calendar[mid].day <= start) lo = mid + 1;
        else hi = mid;
      }
      for (; lo < calendar.length && calendar[lo].day <= end; lo++) yield calendar[lo].definition;
    },
  });
}
