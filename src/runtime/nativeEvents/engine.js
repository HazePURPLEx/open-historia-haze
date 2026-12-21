// Native events v1. Planning is a read. Only the existing turn writer can accept a plan.
import { addGameDays, gameDateDayNumber } from "../gameDates.js";
import { julyOpportunity } from "./history/uk.js";
import { conditionContext, eligible, probability } from "./conditions.js";
import { createRegistry, validDate, validId } from "./registry.js";
import { opportunityRoll, scheduled, windowDays } from "./scheduler.js";

// Rebuild these rows for pending cards too, including after a reload. Never
// accept a caller's precomputed officeholder or a manually advanced milestone.
export function withCalendarOpportunities(snapshot, asOf = snapshot.date, registry = snapshot.registry) {
  if (!registry?.memories?.length && !registry?.julyCheckpoint) return snapshot;
  if (!validDate(asOf)) throw new RangeError("Invalid calendar date");
  const opportunities = (snapshot.opportunities ?? []).filter(r =>
    r?.trigger !== "calendar.memoryApproaching" && r?.trigger !== "history.checkpointSettled");
  const end = gameDateDayNumber(asOf);
  for (const d of registry.memories) {
    const { leadDays } = d.requires;
    for (const m of d.milestones) {
      const date = addGameDays(m.date, -leadDays);
      if (!date || gameDateDayNumber(date) > end) continue;
      opportunities.push({ trigger: d.trigger, campaignId: snapshot.campaignId, date, milestoneId: m.id,
        facts: { leadDays, milestone: m.id, date: m.date } });
    }
  }
  if (registry.julyCheckpoint) {
    const row = julyOpportunity(snapshot, asOf);
    if (row) opportunities.push(row);
  }
  return { ...snapshot, opportunities };
}

// Only these small display values may leave a domain record with an offer.
const displayKeys = new Map([
  ["schedule.bookingCompleted", ["result", "projectId"]],
  ["people.weekCompleted", ["skill"]], ["schedule.publicVenueAttended", ["venue"]],
  ["people.mutualInterestRecorded", ["date", "venue"]], ["press.coverageRecorded", ["outlet"]],
  ["media.photoPublished", ["identity"]], ["calendar.memoryApproaching", ["milestone", "date"]],
  ["history.checkpointSettled", ["status", "remembered", "current"]],
]);

function occurrence(campaignId, row, cooldownKey) {
  const { d, subjectId, date, parentId } = row;
  // Concatenate tuple strings rather than escaping a growing parent ID at each level.
  const occurrenceId = (parentId ?? "") + JSON.stringify([campaignId, d.id, d.version, subjectId, date]);
  const facts = {};
  for (const key of displayKeys.get(d.trigger) ?? []) {
    if (validId(row.facts[key]) && row.facts[key].length <= 160) facts[key] = row.facts[key];
  }
  return {
    occurrenceId, definitionId: d.id, version: d.version, campaignId, subjectId, date,
    priority: d.priority, blocking: d.blocking, audience: d.audience, template: d.template,
    choices: d.choices.map(c => ({ ...c })), cooldownKey, cooldownDays: d.cooldownDays,
    ...(Object.keys(facts).length ? { facts } : {}),
    ...(parentId ? { parentId } : {}),
  };
}

export function plan(snapshot, from, to, seed = snapshot.world?.nativeEvents?.seed) {
  const { start, end } = windowDays(from, to);
  const result = { occurrences: [], blocking: null };
  if (start === end || (!snapshot.registry && !snapshot.definitions?.length)) return result;
  if (!validId(snapshot.campaignId) || !(validId(seed) || Number.isSafeInteger(seed))) {
    throw new Error("A campaign ID and stable seed are required");
  }
  const registry = snapshot.registry ?? createRegistry(snapshot.definitions);
  const state = snapshot.world?.nativeEvents ?? {};
  const resolved = new Set(state.resolvedIds ?? []);
  const seen = new Set(resolved);
  const pending = new Set();
  for (const offer of state.pending ?? []) {
    if (offer?.campaignId !== snapshot.campaignId || resolved.has(offer.occurrenceId)) continue;
    seen.add(offer.occurrenceId);
    pending.add(offer.cooldownKey);
  }
  const context = conditionContext(snapshot);
  const nextAllowed = new Map();
  for (const [key, date] of Object.entries(state.cooldowns ?? {})) {
    if (validDate(date)) nextAllowed.set(key, gameDateDayNumber(date));
  }
  const dated = withCalendarOpportunities(snapshot, to, registry);
  for (const row of scheduled(registry, dated, state, resolved, start, end)) {
    const { d, date, day, subjectId, facts, activeDays, parentId } = row;
    // Retain every other event at the landing date. A resumed (from,to] window excludes it.
    if (result.blocking && date !== result.blocking.date) break;
    const key = JSON.stringify([d.id, subjectId]);
    if (pending.has(key) || day < nextAllowed.get(key)) continue;
    if (!eligible(d, subjectId, facts, activeDays, context, row.interval)) continue;
    const chance = probability(d, facts, context);
    if (chance < 1 && opportunityRoll(seed, d.id, d.version, subjectId, date, parentId) >= chance) continue;
    const item = occurrence(snapshot.campaignId, row, key);
    if (seen.has(item.occurrenceId)) continue;
    seen.add(item.occurrenceId);
    nextAllowed.set(key, day + d.cooldownDays);
    if (item.choices.length) pending.add(key);
    result.occurrences.push(item);
    if (item.blocking && !result.blocking) result.blocking = item;
  }
  return result;
}
