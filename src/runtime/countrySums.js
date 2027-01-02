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
//   countrySums  [{ country, on, start, now: { growth, jobs, … }, lasting, scar, yours: { <part>: n }, work, firms: { <part>: n }, trends, log: [{ date, stat, by, what, chat }], led: { date, support }, healed }]
//
// `led`: when whoever leads it now took over in the game, and what Support began again at. `healed`: what was only told in the chat
// has been taken off what lasts (withChatHealed). `real`: { now, lasting, scar }, what the calendar's own events alone have done,
// counted from fifty: a vote's real result had them in it already, so they are not counted for a side again (supportMoved).
// `stat` in a log or a push is a part, or a headline: all its parts. Pure.
import { HEADS, HEAD_KEYS, HEAD_SIZES, KINDS, PARTS, PART_KEYS, PART_SIZES, bounded, hasFigures, headOf, headingOf, inCrisis, jobsFrom, oneDay, partsForHead, startOf, trendsOf, withPartMoved, withPartsSet } from "./countryParts.js";
import { addGameDays, compareGameDates, diffGameDays, isGameDate } from "./gameDates.js";
import { getPoliticalProfile, getPoliticalProfileKey } from "./politicalActors.js";
import { SIZES } from "./powerLines.js";
import { sameThrough, settledOnce } from "./settledOnce.js";
import { contractCountries, contractParts, worksBetter } from "./stateContracts.js";
import { countriesFromSpace, partsFromSpace } from "./space/age/aloft.js";
import { techCountries, techParts } from "./techAtWork.js";
import { companyParts } from "./industry.js";
import { staffIn } from "./ventureAbroad.js";
import { housedCountries, housedWorth } from "./links/land.js";
import { netCountries, netParts } from "./net/works.js";
import { banParts, bansIn } from "./religions/says.js";

export const STATS = Object.freeze(["support", "stability"]);
const LOG_MOST = 24;

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value, most = 160) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const fold = (value) => clean(value).toLowerCase();
// (Every day asks for each country among all of them, so what a country's name is folded to is kept.)
const FOLDED = new Map();
const countryKey = (country) => { const name = String(country ?? ""); if (!FOLDED.has(name)) FOLDED.set(name, fold(name)); return FOLDED.get(name); };
const num = (value) => (typeof value === "number" && Number.isFinite(value) ? value : null);
const FIFTY = Object.freeze(Object.fromEntries(PART_KEYS.map((part) => [part, 50])));
const realDay = ({ now, lasting, scar }) => { const next = oneDay({ start: FIFTY, now, lasting, scar, yours: {}, trends: [] }); return { now: next.now, lasting: next.lasting, scar: next.scar }; };
const partsOf = (stat) => (Object.hasOwn(HEADS, stat) ? Object.keys(HEADS[stat]) : [stat]);
const known = (stat) => Object.hasOwn(PARTS, stat) || Object.hasOwn(HEADS, stat);
const pair = (raw) => {
  const [support, stability] = STATS.map((stat) => num(raw?.[stat]));
  return support === null || stability === null ? null : { support: bounded(support), stability: bounded(stability) };
};
const whole15 = (raw) => { const all = {}; for (const part of PART_KEYS) { if (num(raw?.[part]) === null) return null; all[part] = bounded(raw[part]); } return all; };
const some = (raw) => { const kept = {}; for (const part of PART_KEYS) if (num(raw?.[part])) kept[part] = raw[part]; return kept; };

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
// (Each entry is read through once: a day of the loop asks for them dozens of times, and nothing changes one where it stands. It was half
// of what a year of days took.)
const READ = new WeakMap();
const readEntry = (entry) => {
  if (!entry || typeof entry !== "object") return normalizeEntry(entry);
  if (!READ.has(entry)) { const read = normalizeEntry(entry); READ.set(entry, read); if (read) READ.set(read, read); }
  return READ.get(entry);
};
export const normalizeSums = (raw) => list(raw).map(readEntry).filter(Boolean);
const normalizeEntry = (entry) => {
  const country = clean(entry?.country, 120);
  if (!country || !isGameDate(entry?.on)) return null;
  const start = whole15(entry.start), now = whole15(entry.now);
  const sums = start && now ? {
    start, now, lasting: some(entry.lasting), scar: some(entry.scar), yours: some(entry.yours),
    trends: list(entry.trends).filter((trend) => Object.hasOwn(PARTS, trend?.part) && num(trend.month) !== null && num(trend.until) !== null).map(({ part, month, until, gone }) => ({ part, month, until, gone: num(gone) ?? 0 })),
  } : carriedOver(country, entry);
  if (!sums) return null;
  return {
    country, on: entry.on, ...sums, ...(isGameDate(entry.led?.date) && num(entry.led.support) !== null ? { led: { date: entry.led.date, support: bounded(entry.led.support) } } : {}), ...(entry.healed === true ? { healed: true } : {}),
    ...(whole15(entry.real?.now) ? { real: { now: whole15(entry.real.now), lasting: some(entry.real.lasting), scar: some(entry.real.scar) } } : {}),
    ...(Object.keys(some(entry.firms)).length ? { firms: some(entry.firms) } : {}), ...(num(entry.work) !== null ? { work: num(entry.work) } : {}),
    log: logFrom(entry.log),
  };
};
// (Its log is another only when something is written in it.)
const logFrom = settledOnce((raw) => list(raw).map((row) => ({ date: clean(row?.date, 12), stat: clean(row?.stat, 12), by: num(row?.by), what: clean(row?.what), ...(row?.chat === true ? { chat: true } : {}) })).filter((row) => known(row.stat) && row.by !== null).slice(-LOG_MOST));

const governmentOf = (world, country) => getPoliticalProfile(world, country)?.government ?? null;
// A game from before B-55 (2026-12-23) kept for good what he had only told his Advisor: a Prime Minister shot in the chat left the
// country 15 less orderly for ever. What each such reply took off, with no law passed in it, is moved from what lasts to what
// heals, once. By the history's own record of the reply: what the country's log gained by it.
// (Where the history no longer holds how the country stood before it, by the day; a vote settled that day is told by its own row.)
export const LEFT_THE_EU = "Britain voted to leave the EU";
const withChatHealed = (world, entry) => {
  if (entry.healed) return entry;
  const lasting = { ...entry.lasting }, scar = { ...entry.scar }, counted = new Set();
  for (const change of list(world?.recordChanges)) {
    if (change?.source !== "Advisor" || change.undone || !list(change.sections).includes("countrySums") || list(change.sections).includes("laws")) continue;
    const had = change.snapshot?.countrySums;
    const was = (Array.isArray(had) ? had : Object.values(had?.__parts || {})).find((one) => fold(one?.country) === fold(entry.country));
    for (const [index, row] of entry.log.entries()) {
      if (row.date !== change.date || row.by >= 0 || row.what === LEFT_THE_EU || counted.has(index) || list(was?.log).some((old) => old?.date === row.date && old.stat === row.stat && old.what === row.what && old.by === row.by)) continue;
      counted.add(index);
      for (const part of partsOf(row.stat)) {
        // (No more than has gone for good since that reply: a vote or a law before it stays.)
        const by = Math.max(row.by, Math.min(0, lasting[part] || 0), Math.min(0, (entry.lasting[part] || 0) - (Number(was?.lasting?.[part]) || 0)));
        if (!by) continue;
        lasting[part] -= by;
        scar[part] = (scar[part] || 0) + by;
      }
    }
  }
  return { ...entry, lasting: some(lasting), scar: some(scar), healed: true };
};
export const sumsOf = (world, country) => { const wanted = countryKey(country), entry = normalizeSums(world?.countrySums).find((one) => countryKey(one.country) === wanted); return entry ? withChatHealed(world, entry) : null; };
// A country's Support and Stability as they stand: its sums, or what its record says before there are any. null where neither does.
export const feelingOf = (world, country) => {
  const kept = sumsOf(world, country);
  if (kept) return { support: headOf(kept.now, "support"), stability: headOf(kept.now, "stability") };
  const government = governmentOf(world, country);
  // (Nobody has asked yet how a government this new is liked: the middle. Its record is empty then, and its numbers could never begin.)
  const stability = num(government?.stability);
  return pair({ support: num(government?.approval) ?? (world?.person?.home && stability !== null ? 50 : null), stability });
};
// How far its leader's own standing has moved since they took over, past what really happened.
export const supportMoved = (world, country) => { const kept = sumsOf(world, country); return kept ? kept.now.leader - kept.start.leader - (kept.real ? kept.real.now.leader - 50 : 0) : 0; };
// The parts of it that are in crisis.
export const crisesOf = (world, country) => { const kept = sumsOf(world, country); return kept ? PART_KEYS.filter((part) => inCrisis(kept, part)) : []; };

const keep = (world, entry) => ({ ...world, countrySums: [...normalizeSums(world?.countrySums).filter((one) => countryKey(one.country) !== countryKey(entry.country)), entry] });
// What his companies give a country in work: the people who work for him there, by how many of all in work they are. Worked out
// from his staff each time, never added up skip by skip. (A company is in the country he lives in, or in the one it was opened in:
// ventureAbroad.js. One his AIs run, and robots, count for no jobs: his yes, 21:59.)
// And what he does for a government, for as long as he does it (stateContracts.js): `date`, the day it is asked for.
// And what his companies do there beside giving work (industry.js), kept as `firms` from one count to the next.
const firmsIn = (world, country) => some(companyParts(world?.ventures, country, world?.person?.home));
const yoursOf = (jobs, firms, contracts) => some(Object.fromEntries(PART_KEYS.map((part) => [part, (part === "jobs" ? jobs || 0 : 0) + (firms?.[part] || 0) + (contracts?.[part] || 0)])));
// (With what he does for its government, and the discoveries he shares with it: stateContracts.js, techAtWork.js. And what he does to it on the Net: net/works.js; and from space: space/age/sales.js. And a religion banned there: religions/religions.js.)
const doneFor = (world, country, date) => { const parts = { ...contractParts(world?.deals, country, date, worksBetter(world, date)) }; for (const [part, by] of [...Object.entries(techParts(world, country, date)), ...Object.entries(netParts(world, country)), ...Object.entries(partsFromSpace(world, country, date)), ...Object.entries(banParts(world, country, date)), ["pay", housedWorth(world, country)]]) parts[part] = (parts[part] || 0) + by; return parts; };
const staffJobs = (world, country, counted = null) => jobsFrom(country, counted ?? staffIn(world?.ventures, country, world?.person?.home));
// (`work`: how much of what is his in its jobs is his staff's, kept where something else of his moves them too. The days read it, and counted all
// of `yours.jobs` as staff, so that the other was added again each day.)
const withYours = ({ work: _was, ...entry }, yours, jobs) => ({ ...entry, yours, ...((yours.jobs || 0) !== (jobs || 0) ? { work: jobs || 0 } : {}) });
export const workIn = (entry) => entry.work ?? entry.yours.jobs ?? 0;
const withFirms = ({ firms: _was, ...entry }, firms) => (Object.keys(firms).length ? { ...entry, firms } : entry);
// A country's sums begun from its record on `date`, where it has none yet.
export const withSumsBegun = (world, country, date) => {
  if (sumsOf(world, country) || !isGameDate(date)) return world;
  const now = feelingOf(world, country);
  if (!now) return world;
  const start = startOf(country, now);
  const jobs = staffJobs(world, country), firms = firmsIn(world, country);
  return keep(world, withFirms(withYours({ country, on: date, start, now: { ...start }, lasting: {}, scar: {}, trends: trendsOf(country), log: [], healed: true }, yoursOf(jobs, firms, doneFor(world, country, date)), jobs), firms));
};

const noted = (entry, rows) => ({ ...entry, log: [...entry.log, ...rows.map((row) => ({ ...row, by: Math.round(row.by * 10) / 10, what: clean(row.what) }))].slice(-LOG_MOST) });
const pushed = (entry, push) => {
  // Set to a number by an Action of his: it is that, and rests there.
  if (num(push.to) !== null) {
    const was = Object.hasOwn(HEADS, push.stat) ? headOf(entry.now, push.stat) : entry.now[push.stat];
    return noted(withPartsSet(entry, Object.hasOwn(HEADS, push.stat) ? partsForHead(entry.now, push.stat, push.to) : { [push.stat]: push.to }), [{ date: push.date, stat: push.stat, by: bounded(push.to) - was, what: push.what || "your Action" }]);
  }
  const head = Object.hasOwn(HEADS, push.stat), by = (push.way === "down" ? -1 : 1) * (head ? HEAD_SIZES : PART_SIZES)[push.size] * (num(push.share) ?? 1);
  const kind = KINDS.includes(push.kind) ? push.kind : push.lasts ? "lasts" : "fades";
  const moved = (sums) => partsOf(push.stat).reduce((next, part) => withPartMoved(next, part, by, kind), sums);
  return noted({ ...moved(entry), ...(push.real ? { real: moved(entry.real || { now: { ...FIFTY }, lasting: {}, scar: {} }) } : {}) }, [{ date: push.date, stat: push.stat, by, what: push.what, ...(push.chat ? { chat: true } : {}) }]);
};
export const isStatPush = (push) => known(push?.stat) && (num(push.to) !== null || (Object.hasOwn(PART_SIZES, push?.size ?? "") && ["up", "down"].includes(push?.way)));

// A country's sums brought to `to`, each push on its own day. `pushes`: [{ stat, way, size, kind, what, date }], or `to` in place
// of a way and a size; one dated before where they stand counts from there. The world as it was for a country with no sums.
export const withSumsAt = (world, country, to, pushes = [], cache) => {
  let entry = sumsOf(world, country);
  if (!entry || !isGameDate(to)) return world;
  // Between pushes the calculation below reads only the complete, healed
  // entry and the target date. Other countries and the rest of the world
  // still come from this pass, including the order in which keep writes them.
  const before = entry;
  const key = cache && !list(pushes).length ? to + ":" + country : null;
  const previous = key && cache.get(key);
  if (previous && sameThrough(previous.before, before)) return keep(world, previous.after);
  const due = list(pushes).filter(isStatPush).map((push) => ({ ...push, date: isGameDate(push.date) && compareGameDates(push.date, entry.on) > 0 ? push.date : entry.on }))
    .sort((a, b) => compareGameDates(a.date, b.date));
  const onDay = (date) => { while (due.length && compareGameDates(due[0].date, date) <= 0) entry = pushed(entry, due.shift()); };
  onDay(entry.on);
  const days = Math.max(0, diffGameDays(entry.on, to) ?? 0);
  for (let day = 1; day <= days; day += 1) {
    const date = addGameDays(entry.on, 1);
    entry = { ...entry, ...oneDay(entry), ...(entry.real ? { real: realDay(entry.real) } : {}), on: date };
    onDay(date);
  }
  onDay(to);
  // (One dated past the end belongs to it: a skip's events are never after its last day.)
  for (const push of due) entry = pushed(entry, push);
  if (key) cache.set(key, { before, after: entry });
  return keep(world, entry);
};
// What an Action of his says Support or Stability is, by the record's own operation: it is that, and rests there.
export const withSumsSaid = (world, country, said, date) => {
  const entry = sumsOf(world, country);
  const given = STATS.filter((stat) => num(said?.[stat]) !== null);
  return !entry || !given.length ? world : keep(world, given.reduce((next, stat) => pushed(next, { stat, to: said[stat], date, what: "your Action" }), entry));
};
// How many work for him, as they stand in `at`, or `staff` of them: what they give his country from here on.
export const withSumsYours = (world, country, at = world, staff = null, date = "", does = null) => {
  const entry = sumsOf(world, country), firms = entry && (does ? some(does) : firmsIn(at, country)), jobs = entry && staffJobs(at, country, staff), yours = entry && yoursOf(jobs, firms, doneFor(at, country, date || entry.on));
  return !entry || JSON.stringify([entry.yours, entry.firms || {}, workIn(entry)]) === JSON.stringify([yours, firms, jobs || 0]) ? world : keep(world, withFirms(withYours(entry, yours, jobs), firms));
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
// How long it stays, where the line doesn't say: news fades, what an Action of his does lasts, and what he tells his Advisor heals.
// From the chat only a law keeps a country down for good (`law`: one was passed in the same reply); what lifts it may last.
const kindOf = (row, { his, chat, law }) => {
  const said = KINDS.includes(fold(row.lasts)) ? fold(row.lasts) : "";
  if (!chat) return said || (his ? "lasts" : "fades");
  return said === "lasts" && row.way === "down" && !law ? "heals" : said || "heals";
};
// A line about a country as a push, or why not: { push } or { problem }. `places`: the countries whose numbers are kept.
export const statPushOf = (row, { places = [], home = "", date = "", his = false, chat = false, law = false } = {}) => {
  const country = places.find((one) => fold(one) === fold(row?.place || home));
  if (!country) return { problem: `No numbers are kept for "${clean(row?.place) || "?"}", so nothing moved.` };
  if (!known(row.part)) return { problem: `${country} has no number called "${clean(row.part) || "?"}", so nothing moved.` };
  const what = clean(row.why);
  // A number he gives in an Action is that number. Anyone else's line moves it by a word.
  const to = his && /^\d{1,3}(?:\.\d+)?%?$/.test(clean(row.to)) ? Number.parseFloat(row.to) : null;
  if (to !== null && to <= 100) return { push: { country, stat: row.part, to, what, date } };
  if (!["up", "down"].includes(row.way) || !SIZES.includes(row.size)) return { problem: `How much ${country}'s ${row.part} moved couldn't be read, so it didn't.` };
  return { push: { country, stat: row.part, way: row.way, size: row.size, kind: kindOf(row, { his, chat, law }), what, date, ...(chat ? { chat: true } : {}) } };
};
// The news a skip tells of a country, the two largest on any one part: six "huge" crimes in one answer took Safety from 80 to
// nothing. { stats, dropped }, each push where it was. What his Actions did is not news (`his`), and counts whatever its size.
const NEWS_MOST = 2;
export const withNewsCapped = (stats) => {
  const news = list(stats).filter((push) => !push.his && num(push.to) === null);
  const largest = [...news].sort((a, b) => (Object.hasOwn(HEADS, b.stat) ? HEAD_SIZES : PART_SIZES)[b.size] - (Object.hasOwn(HEADS, a.stat) ? HEAD_SIZES : PART_SIZES)[a.size]);
  const taken = new Map(), dropped = new Set();
  for (const push of largest) {
    const parts = partsOf(push.stat).map((part) => `${fold(push.country)}:${part}`);
    if (parts.some((part) => (taken.get(part) || 0) >= NEWS_MOST)) dropped.add(push);
    else for (const part of parts) taken.set(part, (taken.get(part) || 0) + 1);
  }
  return { stats: list(stats).filter((push) => !dropped.has(push)), dropped: [...dropped] };
};
// Pushes from a chat, on the day it is: counted, and the countries' records with them.
export const withStatPushes = (world, pushes, date) => [...new Set(list(pushes).map((push) => push.country))]
  .reduce((next, country) => withSumsOnRecord(withSumsAt(withSumsBegun(next, country, date), country, date, pushes.filter((push) => push.country === country)), country), world);
// Somebody new leads it (leadersChanged.js): the leader's own standing starts afresh from where the country's began, and what the
// last one had earned or lost goes with them. What was done to the country itself stays, and people's trust in its system.
export const sumsOnNewLeader = (world, { country, date, before = null, was: earlier = before }) => {
  const entry = sumsOf(world, country);
  if (!entry) {
    // Before a country's numbers have begun, its record is where they will begin from, and a change of government takes its
    // Support off (politicalActorOps.js): it stays, or they never would. (In a game played as one person: France had none for good after Macron.)
    const was = world?.person?.home ? governmentOf(earlier, country) : null, key = getPoliticalProfileKey(world, country), actor = key && world.politicalActors.byPolity[key];
    return num(was?.approval) !== null && actor?.government && num(actor.government.approval) === null
      ? { ...world, politicalActors: { ...world.politicalActors, byPolity: { ...world.politicalActors.byPolity, [key]: { ...actor, government: { ...actor.government, approval: was.approval } } } } } : world;
  }
  const by = entry.start.leader - entry.now.leader;
  const { leader: _lasting, ...lasting } = entry.lasting, { leader: _scar, ...scar } = entry.scar;
  const now = { ...entry.now, leader: entry.start.leader };
  const without = ({ leader: _gone, ...rest }) => rest;
  const real = entry.real && { now: { ...entry.real.now, leader: 50 }, lasting: without(entry.real.lasting), scar: without(entry.real.scar) };
  const fresh = { ...entry, now, lasting, scar, ...(real ? { real } : {}), led: { date: isGameDate(date) ? date : entry.on, support: headOf(now, "support") } };
  return withSumsOnRecord(keep(world, Math.abs(by) < 0.5 ? fresh : noted(fresh, [{ date: isGameDate(date) ? date : entry.on, stat: "leader", by, what: "a new leader" }])), country);
};
// One day of the loop: every country's numbers brought to it, with what happened that day, and who works for him from it on.
export const statsDay = (state, { date, given, dayCache }) => {
  let next = state.world;
  const counted = given.staff?.at(-1);
  // (What the calendar's own events do to a country counts there from that day, whether or not its numbers had begun.)
  for (const push of given.stats) if (push.real) next = withSumsBegun(next, push.country, date);
  for (const { country } of normalizeSums(next?.countrySums)) next = withSumsAt(next, country, date, given.stats.filter((push) => countryKey(push.country) === countryKey(country)), dayCache?.sums);
  // (Where enough people work for him that a country would notice, its numbers are followed from then on.)
  if (counted) for (const [country, staff] of Object.entries(counted.abroad || {})) if (hasFigures(country) && jobsFrom(country, staff) >= 1) next = withSumsBegun(next, country, date);
  if (counted) for (const { country } of normalizeSums(next?.countrySums)) next = withSumsYours(next, country, next, fold(country) === fold(next?.person?.home) ? Math.max(0, Number(counted.staff) || 0) : Math.max(0, Number(counted.abroad?.[country]) || 0), date, counted.does?.[country] || {});
  // What he does for a government begins and ends on its own day, whether or not his companies did their books on it (stateContracts.js).
  for (const country of new Set([...contractCountries(next?.deals, date), ...techCountries(next, date), ...netCountries(next), ...countriesFromSpace(next, date), ...housedCountries(next), ...bansIn(next)])) next = withSumsBegun(next, country, date);
  for (const entry of normalizeSums(next?.countrySums)) {
    const jobs = workIn(entry), yours = yoursOf(jobs, entry.firms, doneFor(next, entry.country, date));
    if (Object.keys(yours).length !== Object.keys(entry.yours).length || Object.entries(yours).some(([part, by]) => entry.yours[part] !== by)) next = keep(next, withYours(entry, yours, jobs));
  }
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
