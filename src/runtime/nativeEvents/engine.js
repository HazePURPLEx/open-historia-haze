// Native events v1. Planning is a read. Only the existing turn writer can accept a plan.
import { gameDateDayNumber } from "../gameDates.js";
import { conditionContext, eligible, probability } from "./conditions.js";
import { createRegistry, validDate, validId } from "./registry.js";
import { opportunityRoll, scheduled, windowDays } from "./scheduler.js";

function occurrence(campaignId, row, cooldownKey) {
  const { d, subjectId, date, parentId } = row;
  // Concatenate tuple strings rather than escaping a growing parent ID at each level.
  const occurrenceId = (parentId ?? "") + JSON.stringify([campaignId, d.id, d.version, subjectId, date]);
  return {
    occurrenceId, definitionId: d.id, version: d.version, campaignId, subjectId, date,
    priority: d.priority, blocking: d.blocking, audience: d.audience, template: d.template,
    choices: d.choices.map(c => ({ ...c })), cooldownKey, cooldownDays: d.cooldownDays,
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
  for (const row of scheduled(registry, snapshot, state, resolved, start, end)) {
    const { d, date, day, subjectId, facts, activeDays, parentId } = row;
    // Retain every other event at the landing date. A resumed (from,to] window excludes it.
    if (result.blocking && date !== result.blocking.date) break;
    const key = JSON.stringify([d.id, subjectId]);
    if (pending.has(key) || day < nextAllowed.get(key)) continue;
    if (!eligible(d, subjectId, facts, activeDays, context)) continue;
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
