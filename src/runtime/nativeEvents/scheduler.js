import { formatGameDate, gameDateDayNumber, gameDateFromDayNumber } from "../gameDates.js";
import { validDate, validId } from "./registry.js";

// A fixed draw per opportunity, independent of unrelated events and skip length.
export function opportunityRoll(seed, definitionId, version, subjectId, date, parentId = "") {
  const key = JSON.stringify([seed, definitionId, version, subjectId, date, parentId]);
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function windowDays(from, to) {
  if (!validDate(from) || !validDate(to)) throw new RangeError("Invalid native event period");
  const start = gameDateDayNumber(from), end = gameDateDayNumber(to);
  if (end < start) throw new RangeError("Reversed native event period");
  return { start, end };
}

// An interval starts with zero days earned on eligibleFrom. A pause carries only
// prior eligible days, never the duration of the gap or the number of skips.
function* weeks(row, start, end) {
  const prior = row.priorActiveDays ?? 0;
  if (!Number.isSafeInteger(prior) || prior < 0 || !validDate(row.eligibleFrom)) return;
  const anchor = gameDateDayNumber(row.eligibleFrom);
  if (row.eligibleThrough !== undefined) {
    if (!validDate(row.eligibleThrough)) return;
    end = Math.min(end, gameDateDayNumber(row.eligibleThrough));
  }
  const elapsed = Math.max(0, start - anchor);
  const first = anchor + elapsed + 7 - ((prior + elapsed) % 7);
  for (let day = first; day <= end; day += 7) {
    yield { day, date: formatGameDate(gameDateFromDayNumber(day)), activeDays: prior + day - anchor };
  }
}

function* dueRows(registry, snapshot, state, resolved, start, end) {
  for (const d of registry.inWindow(start, end)) {
    yield { d, subjectId: d.subjectId, date: d.date, day: gameDateDayNumber(d.date), facts: {} };
  }
  for (const row of snapshot.opportunities ?? []) {
    if (!row || (row.campaignId !== undefined && row.campaignId !== snapshot.campaignId)) continue;
    for (const d of registry.forTrigger(row)) {
      const common = { d, subjectId: row[d.subject], facts: row.facts ?? {} };
      if (d.chancePerWeek !== undefined) {
        for (const week of weeks(row, start, end)) yield { ...common, ...week, interval: row };
      } else if (validDate(row.date)) {
        const day = gameDateDayNumber(row.date);
        if (day > start && day <= end) yield { ...common, date: row.date, day, activeDays: row.activeDays };
      }
    }
  }

  // Only the effects owner can queue a dated child after accepting the parent.
  // A preview never starts its own chain or advances the clock.
  for (const row of state.followUps ?? []) {
    if (!row || row.campaignId !== snapshot.campaignId || typeof row.parentId !== "string" || !row.parentId || !resolved.has(row.parentId) ||
        !validId(row.subjectId) || !validDate(row.date) || !validDate(row.parentDate)) continue;
    const day = gameDateDayNumber(row.date);
    if (day <= start || day > end || day <= gameDateDayNumber(row.parentDate)) continue;
    const parent = registry.get(row.parentDefinitionId), d = registry.get(row.definitionId);
    if (!d || !parent?.followUps.includes(d.id) || row.version !== d.version) continue;
    if (d.subjectId !== undefined && row.subjectId !== d.subjectId) continue;
    if (d.date !== undefined && d.date !== row.date) continue;
    yield { d, day, date: row.date, subjectId: row.subjectId, parentId: row.parentId,
      facts: row.facts ?? {}, activeDays: row.activeDays };
  }
}

const order = (a, b) => a < b ? -1 : a > b ? 1 : 0;
export function scheduled(registry, snapshot, state, resolved, start, end) {
  return Array.from(dueRows(registry, snapshot, state, resolved, start, end)).sort((a, b) =>
    a.day - b.day || b.d.priority - a.d.priority || order(a.d.id, b.d.id) ||
    order(a.subjectId, b.subjectId) || order(a.parentId ?? "", b.parentId ?? ""));
}
