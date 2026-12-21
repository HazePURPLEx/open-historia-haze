import { gameDateDayNumber, isCanonicalGameDate } from "../gameDates.js";
import { validateRequires } from "./conditions.js";

const baseEffects = ["scheduleCalibration", "offerPeerReview", "dismiss"];
const fields = new Set([
  "id", "version", "category", "trigger", "subject", "date", "subjectId", "requires",
  "chance", "chancePerWeek", "modifier", "cooldownDays", "priority", "blocking",
  "audience", "template", "choices", "followUps",
]);
export const validId = id => typeof id === "string" && id.trim() === id && id.length > 0 &&
  id.length <= 256 && !["__proto__", "prototype", "constructor"].includes(id);
export const validDate = date => typeof date === "string" && date.trim() === date && isCanonicalGameDate(date);
const check = (ok, message) => { if (!ok) throw new Error("Native events: " + message); };
const integer = n => Number.isSafeInteger(n) && n >= 0;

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
  check(Array.isArray(d.choices) && (!d.blocking || d.choices.length), "invalid choices");
  const seen = new Set();
  for (const choice of d.choices) {
    check(validId(choice?.id) && !seen.has(choice.id), "duplicate or invalid option");
    check(validId(choice.effect) && effects.has(choice.effect), "unknown effect " + choice.effect);
    check(Object.keys(choice).every(k => k === "id" || k === "effect"), "unknown option field");
    seen.add(choice.id);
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
    for (const next of byId.get(id).followUps) depth = Math.max(depth, 1 + visit(next, path + 1));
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
  const byId = new Map(), byTrigger = new Map(), calendar = [];
  for (const raw of definitions) {
    const d = { requires: {}, choices: [], followUps: [], cooldownDays: 0, priority: 0, blocking: false, ...raw };
    validate(d, effects, templates);
    check(!byId.has(d.id), "duplicate definition " + d.id);
    d.choices = Object.freeze(d.choices.map(c => Object.freeze({ ...c })));
    d.requires = Object.freeze({ ...d.requires });
    d.followUps = Object.freeze([...d.followUps]);
    byId.set(d.id, Object.freeze(d));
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
  checkChains(byId);
  calendar.sort((a, b) => a.day - b.day);
  return Object.freeze({
    get: id => byId.get(id),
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
