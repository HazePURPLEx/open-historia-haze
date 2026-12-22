/*! Open Historia — how a country feels about its government, by the game's own sums © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The first piece of the rise to power (docs/integration/stats/framework.md, Claude A; HazePURPLEx, 2026-12-22: "build the
// first slice"). Two numbers a country, 0 to 100: Support for its government and its Stability. In a one-person game a
// government's approval and stability stood where they began for good: after seven skips 2 of 203 had moved.
//
// Each has a home, where it rests. News pushes a number, and it drifts back a quarter of the way a month; what lasts (a won
// vote, an Action of his) moves its home. Stability follows Support, by how far it is from where the game began, so what
// lasts in one reaches the other. Counted day by day (countryDays.js) from where the last skip left it, so one long skip and
// the same days in short ones come to the same. Fifteen numbers take these two over in a later piece (stats/plan.md).
//
// The country's own record (politicalActors, government.approval and .stability) stays the one place they are read from:
// it is written from here. What is kept beside it (world.countrySums) is the homes, where they began, and what moved them.
//
//   countrySums  [{ country, on, support, stability, home: { support, stability }, start: { … }, log: [{ date, stat, by, what }] }]
//
// Pure.
import { addGameDays, compareGameDates, diffGameDays, isGameDate } from "./gameDates.js";
import { getPoliticalProfile, getPoliticalProfileKey } from "./politicalActors.js";
import { SIZES } from "./powerLines.js";

export const STATS = Object.freeze(["support", "stability"]);
// What each of the four words moves a number by. The same words everywhere (votes.js has its own points for them).
export const STAT_SIZES = Object.freeze({ small: 1, medium: 3, large: 6, huge: 12 });
const LOG_MOST = 12;
const MONTH = 365 / 12;
// The share of the way home in a day that makes a quarter of it in a month.
const A_DAY = 1 - 0.75 ** (1 / MONTH);
// How far Stability goes with how far Support has moved since the game began.
const FOLLOWS = 0.6;

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value, most = 160) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const fold = (value) => clean(value).toLowerCase();
const bounded = (value) => Math.max(0, Math.min(100, value));
const num = (value) => (typeof value === "number" && Number.isFinite(value) ? value : null);
const pair = (raw) => {
  const [support, stability] = STATS.map((stat) => num(raw?.[stat]));
  return support === null || stability === null ? null : { support: bounded(support), stability: bounded(stability) };
};

export const normalizeSums = (raw) => list(raw).map((entry) => {
  const country = clean(entry?.country, 120);
  const now = pair(entry), home = pair(entry?.home), start = pair(entry?.start);
  if (!country || !now || !home || !start || !isGameDate(entry?.on)) return null;
  return {
    country, on: entry.on, ...now, home, start,
    log: list(entry.log).map((row) => ({ date: clean(row?.date, 12), stat: clean(row?.stat, 12), by: num(row?.by), what: clean(row?.what) })).filter((row) => STATS.includes(row.stat) && row.by !== null).slice(-LOG_MOST),
  };
}).filter(Boolean);

const governmentOf = (world, country) => getPoliticalProfile(world, country)?.government ?? null;
export const sumsOf = (world, country) => normalizeSums(world?.countrySums).find((entry) => fold(entry.country) === fold(country)) || null;
// A country's numbers as they stand: its sums, or what its record says before there are any. null where neither does.
export const feelingOf = (world, country) => {
  const kept = sumsOf(world, country);
  if (kept) return { support: kept.support, stability: kept.stability };
  const government = governmentOf(world, country);
  return pair({ support: num(government?.approval), stability: num(government?.stability) });
};
// How far its Support is from where the game began.
export const supportMoved = (world, country) => { const kept = sumsOf(world, country); return kept ? kept.support - kept.start.support : 0; };

const keep = (world, entry) => ({ ...world, countrySums: [...normalizeSums(world?.countrySums).filter((one) => fold(one.country) !== fold(entry.country)), entry] });
// A country's sums begun from its record on `date`, where it has none yet.
export const withSumsBegun = (world, country, date) => {
  if (sumsOf(world, country) || !isGameDate(date)) return world;
  const now = feelingOf(world, country);
  return now ? keep(world, { country, on: date, ...now, home: { ...now }, start: { ...now }, log: [] }) : world;
};

const oneDay = (entry) => {
  const target = { support: entry.home.support, stability: entry.home.stability + FOLLOWS * (entry.support - entry.start.support) };
  return { ...entry, ...Object.fromEntries(STATS.map((stat) => [stat, bounded(entry[stat] + A_DAY * (target[stat] - entry[stat]))])) };
};
const pushed = (entry, push) => {
  const by = (push.way === "down" ? -1 : 1) * STAT_SIZES[push.size];
  return {
    ...entry, [push.stat]: bounded(entry[push.stat] + by),
    ...(push.lasts ? { home: { ...entry.home, [push.stat]: bounded(entry.home[push.stat] + by) } } : {}),
    log: [...entry.log, { date: push.date, stat: push.stat, by, what: clean(push.what) }].slice(-LOG_MOST),
  };
};
export const isStatPush = (push) => STATS.includes(push?.stat) && Object.hasOwn(STAT_SIZES, push?.size ?? "") && ["up", "down"].includes(push?.way);

// A country's sums brought to `to`, each push on its own day. `pushes`: [{ stat, way, size, what, date, lasts }]; one dated
// before where they stand counts from there. The world as it was for a country with no sums.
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
    entry = { ...oneDay(entry), on: date };
    onDay(date);
  }
  onDay(to);
  // (One dated past the end belongs to it: a skip's events are never after its last day.)
  for (const push of due) entry = pushed(entry, push);
  return keep(world, entry);
};
// What an Action of his says a number is: it is that, and rests there.
export const withSumsSaid = (world, country, said, date) => {
  const entry = sumsOf(world, country);
  const given = STATS.filter((stat) => num(said?.[stat]) !== null);
  if (!entry || !given.length) return world;
  const values = Object.fromEntries(given.map((stat) => [stat, bounded(said[stat])]));
  return keep(world, {
    ...entry, ...values, home: { ...entry.home, ...values },
    log: [...entry.log, ...given.map((stat) => ({ date, stat, by: values[stat] - entry[stat], what: "your Action" }))].slice(-LOG_MOST),
  });
};
// The country's own record written from its sums, whatever else wrote on it meanwhile.
export const withSumsOnRecord = (world, country) => {
  const entry = sumsOf(world, country);
  const key = entry && getPoliticalProfileKey(world, country);
  const actor = key ? world.politicalActors?.byPolity?.[key] : null;
  if (!actor?.government) return world;
  const government = { ...actor.government, approval: Math.round(entry.support), stability: Math.round(entry.stability) };
  if (government.approval === actor.government.approval && government.stability === actor.government.stability) return world;
  return { ...world, politicalActors: { ...world.politicalActors, byPolity: { ...world.politicalActors.byPolity, [key]: { ...actor, government } } } };
};

// --- In the loop, and by a line --------------------------------------------------------------------------------------------
// A line about a country as a push, or why not: { push } or { problem }. `places`: the countries whose numbers are kept.
export const statPushOf = (row, { places = [], home = "", date = "", lasts = false } = {}) => {
  const country = places.find((one) => fold(one) === fold(row?.place || home));
  if (!country) return { problem: `No numbers are kept for "${clean(row?.place) || "?"}", so nothing moved.` };
  if (!STATS.includes(row.part)) return { problem: `${country} has no number called "${clean(row.part) || "?"}", so nothing moved.` };
  if (!["up", "down"].includes(row.way) || !SIZES.includes(row.size)) return { problem: `How much ${country}'s ${row.part} moved couldn't be read, so it didn't.` };
  return { push: { country, stat: row.part, way: row.way, size: row.size, what: clean(row.why), date, lasts } };
};
// Pushes from a chat, on the day it is: counted, and the countries' records with them.
export const withStatPushes = (world, pushes, date) => [...new Set(list(pushes).map((push) => push.country))]
  .reduce((next, country) => withSumsOnRecord(withSumsAt(withSumsBegun(next, country, date), country, date, pushes.filter((push) => push.country === country)), country), world);
// Somebody new leads it (leadersChanged.js): Support starts afresh from where the country's began, and what the last one had
// earned or lost goes with them. What was done to the country itself stays.
export const sumsOnNewLeader = (world, { country, date, before = null }) => {
  const entry = sumsOf(world, country);
  if (!entry) {
    // Before his country's numbers have begun, its record is where they will begin from, and a change of government takes its
    // Support off (politicalActorOps.js): it stays, or they never would.
    const was = fold(country) === fold(world?.person?.home) ? governmentOf(before, country) : null, key = getPoliticalProfileKey(world, country), actor = key && world.politicalActors.byPolity[key];
    return num(was?.approval) !== null && actor?.government && num(actor.government.approval) === null
      ? { ...world, politicalActors: { ...world.politicalActors, byPolity: { ...world.politicalActors.byPolity, [key]: { ...actor, government: { ...actor.government, approval: was.approval } } } } } : world;
  }
  const by = entry.start.support - entry.support;
  return withSumsOnRecord(keep(world, {
    ...entry, support: entry.start.support, home: { ...entry.home, support: entry.start.support },
    log: Math.abs(by) < 0.5 ? entry.log : [...entry.log, { date: isGameDate(date) ? date : entry.on, stat: "support", by: Math.round(by * 10) / 10, what: "a new leader" }].slice(-LOG_MOST),
  }), country);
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
  const began = withSumsOnRecord(keep(next, { ...entry, ...entry.start }), entry.country);
  const back = { ...began, countrySums: next.countrySums };
  if (back.countrySums === undefined) delete back.countrySums;
  return back;
}, world);
