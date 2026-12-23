/*! Open Historia — how a country feels about its government, by the game's own sums © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The rise to power (docs/integration/THE-PLAN.md, piece 3; Claude A's sums: docs/integration/stats/plan.md; HazePURPLEx,
// 2026-12-22: "pretty much yes to all"). In a one-person game a government's approval and stability stood where they began for
// good: after seven skips 2 of 203 had moved. Now a country is fifteen parts under five headlines (countryParts.js), which move
// with the news, with what he does and with each other. They took over from two single numbers, Support and Stability, which are
// two of the headlines: a save from then opens with both as they were.
//
// Counted day by day (countryDays.js) from where the last skip left it, so one long skip and the same days in short ones come to
// the same. The country's own record (politicalActors, government.approval and .stability) stays the one place Support and
// Stability are read from: it is written from here.
//
//   countrySums  [{ country, on, start, now: { growth, jobs, … }, lasting, scar, yours: { <part>: n }, trends, log: [{ date, stat, by, what }] }]
//
// `stat` in a log or a push is a part, or a headline: all its parts. Pure.
import { HEADS, HEAD_KEYS, HEAD_SIZES, KINDS, PARTS, PART_KEYS, PART_SIZES, bounded, headOf, headingOf, inCrisis, jobsFrom, oneDay, partsForHead, startOf, trendsOf, withPartMoved, withPartsSet } from "./countryParts.js";
import { addGameDays, compareGameDates, diffGameDays, isGameDate } from "./gameDates.js";
import { getPoliticalProfile, getPoliticalProfileKey } from "./politicalActors.js";
import { SIZES } from "./powerLines.js";

export const STATS = Object.freeze(["support", "stability"]);
const LOG_MOST = 24;

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value, most = 160) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const fold = (value) => clean(value).toLowerCase();
const num = (value) => (typeof value === "number" && Number.isFinite(value) ? value : null);
const known = (stat) => Object.hasOwn(PARTS, stat) || Object.hasOwn(HEADS, stat);
const pair = (raw) => {
  const [support, stability] = STATS.map((stat) => num(raw?.[stat]));
  return support === null || stability === null ? null : { support: bounded(support), stability: bounded(stability) };
};
const whole15 = (raw) => (PART_KEYS.every((part) => num(raw?.[part]) !== null) ? Object.fromEntries(PART_KEYS.map((part) => [part, bounded(raw[part])])) : null);
const some = (raw) => Object.fromEntries(PART_KEYS.filter((part) => num(raw?.[part])).map((part) => [part, raw[part]]));

// The two single numbers of a save from the piece before, as the fifteen parts: Support is its leader's, and Stability all three
// of what it is made of, so that both headlines read as they did, now, at home and at the start.
const carriedOver = (country, entry) => {
  const now = pair(entry), home = pair(entry?.home), first = pair(entry?.start);
  if (!now || !home || !first) return null;
  const start = startOf(country, first), share = HEADS.support.leader;
  const steady = Object.keys(HEADS.stability).map((part) => [part, home.stability - first.stability]);
  return {
    start, now: { ...start, leader: bounded(start.leader + (now.support - first.support) / share), ...partsForHead(start, "stability", now.stability) },
    lasting: some({ leader: (home.support - first.support) / share, ...Object.fromEntries(steady) }), scar: {}, yours: {}, trends: trendsOf(country),
  };
};
export const normalizeSums = (raw) => list(raw).map((entry) => {
  const country = clean(entry?.country, 120);
  if (!country || !isGameDate(entry?.on)) return null;
  const start = whole15(entry.start), now = whole15(entry.now);
  const sums = start && now ? {
    start, now, lasting: some(entry.lasting), scar: some(entry.scar), yours: some(entry.yours),
    trends: list(entry.trends).filter((trend) => Object.hasOwn(PARTS, trend?.part) && num(trend.month) !== null && num(trend.until) !== null).map(({ part, month, until, gone }) => ({ part, month, until, gone: num(gone) ?? 0 })),
  } : carriedOver(country, entry);
  if (!sums) return null;
  return {
    country, on: entry.on, ...sums,
    log: list(entry.log).map((row) => ({ date: clean(row?.date, 12), stat: clean(row?.stat, 12), by: num(row?.by), what: clean(row?.what) })).filter((row) => known(row.stat) && row.by !== null).slice(-LOG_MOST),
  };
}).filter(Boolean);

const governmentOf = (world, country) => getPoliticalProfile(world, country)?.government ?? null;
export const sumsOf = (world, country) => normalizeSums(world?.countrySums).find((entry) => fold(entry.country) === fold(country)) || null;
// A country's Support and Stability as they stand: its sums, or what its record says before there are any. null where neither does.
export const feelingOf = (world, country) => {
  const kept = sumsOf(world, country);
  if (kept) return { support: headOf(kept.now, "support"), stability: headOf(kept.now, "stability") };
  const government = governmentOf(world, country);
  return pair({ support: num(government?.approval), stability: num(government?.stability) });
};
// How far its leader's own standing has moved since they took over.
export const supportMoved = (world, country) => { const kept = sumsOf(world, country); return kept ? kept.now.leader - kept.start.leader : 0; };
// The parts of it that are in crisis.
export const crisesOf = (world, country) => { const kept = sumsOf(world, country); return kept ? PART_KEYS.filter((part) => inCrisis(kept, part)) : []; };

const keep = (world, entry) => ({ ...world, countrySums: [...normalizeSums(world?.countrySums).filter((one) => fold(one.country) !== fold(entry.country)), entry] });
// What his companies give a country in work: the people who work for him there, by how many of all in work they are. Worked out
// from his staff each time, never added up skip by skip. (A company is in the country he lives in until it can open in others:
// THE-PLAN.md piece 5. One his AIs run, and robots, count for no jobs: his yes, 21:59.)
const yoursIn = (world, country) => {
  if (fold(world?.person?.home) !== fold(country)) return {};
  const staff = list(world?.ventures?.ventures).filter((venture) => venture?.stage !== "closed" && !venture?.aiRun).reduce((sum, venture) => sum + Math.max(0, Number(venture?.staff) || 0), 0);
  return some({ jobs: jobsFrom(country, staff) });
};
// A country's sums begun from its record on `date`, where it has none yet.
export const withSumsBegun = (world, country, date) => {
  if (sumsOf(world, country) || !isGameDate(date)) return world;
  const now = feelingOf(world, country);
  if (!now) return world;
  const start = startOf(country, now);
  return keep(world, { country, on: date, start, now: { ...start }, lasting: {}, scar: {}, yours: yoursIn(world, country), trends: trendsOf(country), log: [] });
};

const noted = (entry, rows) => ({ ...entry, log: [...entry.log, ...rows.map((row) => ({ ...row, by: Math.round(row.by * 10) / 10, what: clean(row.what) }))].slice(-LOG_MOST) });
const pushed = (entry, push) => {
  // Set to a number by an Action of his: it is that, and rests there.
  if (num(push.to) !== null) {
    const was = Object.hasOwn(HEADS, push.stat) ? headOf(entry.now, push.stat) : entry.now[push.stat];
    return noted(withPartsSet(entry, Object.hasOwn(HEADS, push.stat) ? partsForHead(entry.now, push.stat, push.to) : { [push.stat]: push.to }), [{ date: push.date, stat: push.stat, by: bounded(push.to) - was, what: push.what || "your Action" }]);
  }
  const head = Object.hasOwn(HEADS, push.stat), by = (push.way === "down" ? -1 : 1) * (head ? HEAD_SIZES : PART_SIZES)[push.size];
  const kind = KINDS.includes(push.kind) ? push.kind : push.lasts ? "lasts" : "fades";
  return noted((head ? Object.keys(HEADS[push.stat]) : [push.stat]).reduce((next, part) => withPartMoved(next, part, by, kind), entry), [{ date: push.date, stat: push.stat, by, what: push.what }]);
};
export const isStatPush = (push) => known(push?.stat) && (num(push.to) !== null || (Object.hasOwn(PART_SIZES, push?.size ?? "") && ["up", "down"].includes(push?.way)));

// A country's sums brought to `to`, each push on its own day. `pushes`: [{ stat, way, size, kind, what, date }], or `to` in place
// of a way and a size; one dated before where they stand counts from there. The world as it was for a country with no sums.
export const withSumsAt = (world, country, to, pushes = []) => {
  let entry = sumsOf(world, country);
  if (!entry || !isGameDate(to)) return world;
  const due = list(pushes).filter(isStatPush).map((push) => ({ ...push, date: isGameDate(push.date) && compareGameDates(push.date, entry.on) > 0 ? push.date : entry.on }))
    .sort((a, b) => compareGameDates(a.date, b.date));
  const onDay = (date) => { while (due.length && compareGameDates(due[0].date, date) <= 0) entry = pushed(entry, due.shift()); };
  onDay(entry.on);
  const days = Math.max(0, diffGameDays(entry.on, to) ?? 0);
  for (let day = 1; day <= days; day += 1) {
    const date = addGameDays(entry.on, 1);
    entry = { ...entry, ...oneDay(entry), on: date };
    onDay(date);
  }
  onDay(to);
  // (One dated past the end belongs to it: a skip's events are never after its last day.)
  for (const push of due) entry = pushed(entry, push);
  return keep(world, entry);
};
// What an Action of his says Support or Stability is, by the record's own operation: it is that, and rests there.
export const withSumsSaid = (world, country, said, date) => {
  const entry = sumsOf(world, country);
  const given = STATS.filter((stat) => num(said?.[stat]) !== null);
  return !entry || !given.length ? world : keep(world, given.reduce((next, stat) => pushed(next, { stat, to: said[stat], date, what: "your Action" }), entry));
};
// How many work for him, as they stand in `at`: what they give his country from here on.
export const withSumsYours = (world, country, at = world) => {
  const entry = sumsOf(world, country), yours = entry && yoursIn(at, country);
  return !entry || JSON.stringify(entry.yours) === JSON.stringify(yours) ? world : keep(world, { ...entry, yours });
};
// The country's own record written from its sums, whatever else wrote on it meanwhile.
export const withSumsOnRecord = (world, country) => {
  const entry = sumsOf(world, country);
  const key = entry && getPoliticalProfileKey(world, country);
  const actor = key ? world.politicalActors?.byPolity?.[key] : null;
  if (!actor?.government) return world;
  const government = { ...actor.government, approval: Math.round(headOf(entry.now, "support")), stability: Math.round(headOf(entry.now, "stability")) };
  if (government.approval === actor.government.approval && government.stability === actor.government.stability) return world;
  return { ...world, politicalActors: { ...world.politicalActors, byPolity: { ...world.politicalActors.byPolity, [key]: { ...actor, government } } } };
};

// --- In the loop, and by a line --------------------------------------------------------------------------------------------
// A line about a country as a push, or why not: { push } or { problem }. `places`: the countries whose numbers are kept.
export const statPushOf = (row, { places = [], home = "", date = "", his = false } = {}) => {
  const country = places.find((one) => fold(one) === fold(row?.place || home));
  if (!country) return { problem: `No numbers are kept for "${clean(row?.place) || "?"}", so nothing moved.` };
  if (!known(row.part)) return { problem: `${country} has no number called "${clean(row.part) || "?"}", so nothing moved.` };
  const what = clean(row.why);
  // A number he gives in an Action is that number. Anyone else's line moves it by a word.
  const to = his && /^\d{1,3}(?:\.\d+)?%?$/.test(clean(row.to)) ? Number.parseFloat(row.to) : null;
  if (to !== null && to <= 100) return { push: { country, stat: row.part, to, what, date } };
  if (!["up", "down"].includes(row.way) || !SIZES.includes(row.size)) return { problem: `How much ${country}'s ${row.part} moved couldn't be read, so it didn't.` };
  // (Said nothing of how long it stays, the news fades and what he does lasts.)
  return { push: { country, stat: row.part, way: row.way, size: row.size, kind: KINDS.includes(fold(row.lasts)) ? fold(row.lasts) : his ? "lasts" : "fades", what, date } };
};
// Pushes from a chat, on the day it is: counted, and the countries' records with them.
export const withStatPushes = (world, pushes, date) => [...new Set(list(pushes).map((push) => push.country))]
  .reduce((next, country) => withSumsOnRecord(withSumsAt(withSumsBegun(next, country, date), country, date, pushes.filter((push) => push.country === country)), country), world);
// Somebody new leads it (leadersChanged.js): the leader's own standing starts afresh from where the country's began, and what the
// last one had earned or lost goes with them. What was done to the country itself stays, and people's trust in its system.
export const sumsOnNewLeader = (world, { country, date, before = null }) => {
  const entry = sumsOf(world, country);
  if (!entry) {
    // Before his country's numbers have begun, its record is where they will begin from, and a change of government takes its
    // Support off (politicalActorOps.js): it stays, or they never would.
    const was = fold(country) === fold(world?.person?.home) ? governmentOf(before, country) : null, key = getPoliticalProfileKey(world, country), actor = key && world.politicalActors.byPolity[key];
    return num(was?.approval) !== null && actor?.government && num(actor.government.approval) === null
      ? { ...world, politicalActors: { ...world.politicalActors, byPolity: { ...world.politicalActors.byPolity, [key]: { ...actor, government: { ...actor.government, approval: was.approval } } } } } : world;
  }
  const by = entry.start.leader - entry.now.leader;
  const { leader: _lasting, ...lasting } = entry.lasting, { leader: _scar, ...scar } = entry.scar;
  const fresh = { ...entry, now: { ...entry.now, leader: entry.start.leader }, lasting, scar };
  return withSumsOnRecord(keep(world, Math.abs(by) < 0.5 ? fresh : noted(fresh, [{ date: isGameDate(date) ? date : entry.on, stat: "leader", by, what: "a new leader" }])), country);
};
// One day of the loop: every country's numbers brought to it, with what happened that day.
export const statsDay = (state, { date, given }) => {
  let next = state.world;
  for (const { country } of normalizeSums(next?.countrySums)) next = withSumsAt(next, country, date, given.stats.filter((push) => fold(push.country) === fold(country)));
  return next === state.world ? state : { ...state, world: next };
};
// The numbers gone back to a moment kept earlier that day (rewind.js): the country's record with them, which the moment does
// not hold. `was`: the world that is left.
export const withSumsWoundBack = (world, was) => normalizeSums(was?.countrySums).reduce((next, entry) => {
  if (sumsOf(next, entry.country)) return withSumsOnRecord(next, entry.country);
  // (Begun since that moment: it stood where they began.)
  const began = withSumsOnRecord(keep(next, { ...entry, now: entry.start }), entry.country);
  const back = { ...began, countrySums: next.countrySums };
  if (back.countrySums === undefined) delete back.countrySums;
  return back;
}, world);
