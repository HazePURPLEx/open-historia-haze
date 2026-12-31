/*! Open Historia — the player's daily schedule © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Where he is and what he does, day by day ("a daily schedule … how can we make sure it actually works",
// HazePURPLEx, 2026-12-09). The game keeps it and runs it; the AI is told it and never asked to remember it:
//   - places      where he is ("weekends: the Malibu house"), else his home
//   - appearances public events ("Thursdays: Council session, Philadelphia"); one puts him there that day
//   - work        time with ministers, labs and the like ("Mon, Wed: labs with Musk, Pasadena")
//   - routines    what he does regularly to get better ("Mon, Wed, Fri: the gym"), private like work
// A routine (or work) may say what it builds a month he keeps it ("fitness +2, stress -1": "Routines that pay off",
// HazePURPLEx, 2026-12-11). At each time skip the game counts the days he kept it (never a day away) against a month
// of it, adds that share to his progress in each stat, and moves the stat by every whole point reached
// (settleRoutines): what he practises pays off by itself, and the AI writes no stat line for it.
//   - nights      the household's standing arrangements (runtime/household.js), shown with the rest and logged by the
//                 game at each time skip as they always were; on a day he is away they are not.
// Days away (world.schedule.away) replace a day's plan: an order of his, the Advisor's line, the player's own, or a
// time skip's (an event that took him elsewhere). At each time skip the game works out every day of the period
// (settleSchedule), keeps it in the diary, and checks the period's events against it: one that names him somewhere
// else on a scheduled day is a clash, told to the next skip and shown in the panel. Nothing here asks the AI for
// anything; it is told (advisorScheduleBlock, whereaboutsBlock, skipScheduleBlock) and answers with lines
// (readScheduleLines), and the sums are the game's. Pure, and runs in bare node.
import { keptOf, mostOf } from "./rules/numbers.js";
import { keepLive } from "./keepLive.js";
import { lineBody, taggedLine, wordLine } from "./recordLine.js";
import { tidyDiary } from "./tidyLife.js";
import { normalizeBusinessRecap } from "./recapShape.js";
import { addGameDays, compareGameDates, diffGameDays, isGameDate, normalizeGameDate } from "./gameDates.js";
import { arrangementPeople, normalizeHousehold, occasionsOf, scheduleOf } from "./household.js";
import { personStatRow, personStatValue, withPersonStat } from "./person.js";
import { saidDay, saidWhen } from "./saidDay.js";
import { withTechOnStat } from "./techAtWork.js";
import { barValue, counted as countedBar, hasYourStats, isYourBar } from "./yourStats.js";
import { thereOn } from "./upThere.js";
import { settledRows } from "./settledRows.js";

export const SCHEDULE_KINDS = Object.freeze(["place", "appearance", "work", "routine"]);
export const SCHEDULE_MOST = Object.freeze({ entries: 120, away: 200, diary: 400, clashes: 20, get plans() { return keptOf("m-plans"); } });
// The Week Planner ("Do the week planner", HazePURPLEx, 2026-12-13): one-off plans he makes for particular days and
// parts of a day ("Tuesday evening: dinner with Callum"), beside the regular entries. The next time skip plays each
// one out and answers it (a plan line with what happened); one it leaves unanswered happened as planned. Kept with
// their outcomes for PLANS_KEPT_DAYS after their day, to look back on.
export const PLAN_PARTS = Object.freeze(["morning", "afternoon", "evening", "night"]);
export const PLAN_KINDS = Object.freeze(["study", "work", "training", "social", "date", "project", "rest", "other"]);
export const PLAN_STATUSES = Object.freeze(["planned", "done", "missed"]);
export const PLANS_KEPT_DAYS = 56;
// The longest period worked out day by day (a time skip of more is summarised, and the last of it kept).
const PERIOD_DAYS_MOST = 400;

const list = (value) => (Array.isArray(value) ? value : []);
const oneLine = (value, most = 200) => String(value ?? "").replace(/\s{2,}|[^\S ]/g, " ").trim().slice(0, most).trim();
const fold = (value) => oneLine(value, 160).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const same = (a, b) => Boolean(fold(a)) && fold(a) === fold(b);
const dateOf = (value) => { const said = oneLine(value, 20); return isGameDate(said) ? normalizeGameDate(said) : ""; };
const yes = (value) => value === true || /^(y|yes|true|1|on)$/i.test(oneLine(value, 10));
const no = (value) => value === false || /^(n|no|false|0|off)$/i.test(oneLine(value, 10));
const newId = (prefix) => `${prefix}-${globalThis.crypto?.randomUUID?.().slice(0, 8) || Math.random().toString(36).slice(2, 10)}`;

// An entry or a day away written without an id (a scenario's own, say) is given one from what it is, the same every
// time it is read: a new one each read would make every save look changed, and the panel's edit miss it.
const slug = (value) => fold(value).replace(/ /g, "-").slice(0, 40);
const KIND_TRAINS = { training: "training", study: "study" };
const normalizeEntry = (raw, index = -1) => {
  const kind = SCHEDULE_KINDS.includes(raw?.kind) ? raw.kind : "";
  const what = oneLine(raw?.what || raw?.name || raw?.where, 120);
  if (!kind || !what) return null;
  return {
    id: oneLine(raw.id, 60) || (index >= 0 ? `sched-${index}-${kind}-${slug(what)}` : newId("sched")),
    kind,
    what,
    where: kind === "place" ? "" : oneLine(raw.where, 120),
    with: oneLine(raw.with, 160),
    every: oneLine(raw.every, 60) || "weekly",
    from: dateOf(raw.from),
    until: dateOf(raw.until),
    active: raw.active === undefined ? true : !no(raw.active),
    // Other names the same place goes by, so an event that says "Los Angeles" is no clash with "Rosehaven".
    near: kind === "place" ? oneLine(raw.near, 200) : "",
    // What a month of it builds ("fitness +2, stress -1"): a place builds nothing.
    builds: kind === "place" ? "" : oneLine(raw.builds, 200),
    // The kind of session it is, for one made of a plan of his ("Every week"): each counts for his bars as that plan did (trainedByRoutines).
    ...(kind === "routine" && KIND_TRAINS[raw.trains] ? { trains: raw.trains } : {}),
    notes: oneLine(raw.notes, 300),
  };
};
// "fitness +2, Ring control +1.5, stress -1" as [{ stat, change }]: a stat by its key or its label, and a signed number.
export const buildsOf = (text) => String(text ?? "").split(/[,;\n]/).map((part) => part.trim().match(/^(.*?[\p{L}][\p{L}\p{N} '_-]*?)\s*:?\s*([+-]\s*\d+(?:\.\d+)?)\s*(?:a month|per month|\/\s*month)?$/iu))
  .filter(Boolean).map((match) => ({ stat: oneLine(match[1], 60), change: Number(match[2].replace(/\s+/g, "")) }))
  .filter((build) => build.stat && Number.isFinite(build.change) && build.change !== 0);
// How many times it comes round in four weeks, its own dates and pause aside: "a month" of it.
const MONTH_DAYS = 28;
const sessionsAMonth = (entry) => occasionsOf({ every: entry.every }, "2001-01-01", addGameDays("2001-01-01", MONTH_DAYS)).length;
const normalizeAway = (raw, index = -1) => {
  const date = dateOf(raw?.date);
  if (!date) return null;
  const until = dateOf(raw.until);
  return {
    id: oneLine(raw.id, 60) || (index >= 0 ? `away-${index}-${date}-${slug(raw.where)}` : newId("away")),
    date,
    until: until && diffGameDays(date, until) > 0 ? until : "",
    where: oneLine(raw.where, 120),
    why: oneLine(raw.why ?? raw.note ?? raw.notes, 200),
    source: oneLine(raw.source, 40) || "you",
  };
};
// Days he is up there (`there`: his own journeys in space, written by space/age/him.js and by nothing else): on Mars, on a ship on the way. Unlike a day away
// they take nothing from his plan: he trains, works and keeps his dates where he is. Only an appearance waits, and a night with somebody who
// isn't there with him (`with`), unless he lives there (`lives`), and they come. No `until`: till he says.
const normalizeThere = (raw) => {
  const date = dateOf(raw?.date), until = dateOf(raw?.until), where = oneLine(raw?.where, 120);
  return date && where && (!until || diffGameDays(date, until) >= 0) ? { date, until, where, with: list(raw.with).map((name) => oneLine(name, 80)).filter(Boolean), ...(raw.lives ? { lives: true } : {}) } : null;
};
const THERE_MOST = 60;
// (`month`: a whole month of long ago in one entry: tidyLife.js.)
const normalizeDiary = (raw) => {
  const date = dateOf(raw?.date);
  if (!date) return null;
  const status = ["done", "away", "clash"].includes(raw.status) ? raw.status : "done";
  return { date, where: oneLine(raw.where, 120), items: list(raw.items).map((item) => oneLine(item, 160)).filter(Boolean).slice(0, 12), nights: list(raw.nights).map((name) => oneLine(name, 80)).filter(Boolean).slice(0, 20), status, note: oneLine(raw.note, 300), ...(/^\d{4}-\d{2}$/.test(String(raw.month ?? "")) ? { month: raw.month } : {}),
    ...(list(raw.spent).length ? { spent: raw.spent.flatMap((one) => (oneLine(one?.where, 80) && one.days > 0 ? [{ where: oneLine(one.where, 80), away: one.away === true, days: Math.trunc(one.days) }] : [])).slice(0, 31) } : {}) };
};
// A plan's clock time ("9pm", "9.30 pm", "21:00") as "21:00", or "" ("the planner only knows evening", the phone plan,
// HazePURPLEx, 2026-12-16): a plan may have one beside its part of the day, which it then settles.
export const timeOf = (value) => {
  const match = oneLine(value, 20).toLowerCase().match(/^(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)?$/);
  if (!match || (!match[2] && !match[3])) return "";
  let hour = Number(match[1]);
  const minute = Number(match[2] || 0);
  if (match[3] && (hour < 1 || hour > 12)) return "";
  if (match[3]?.startsWith("p") && hour < 12) hour += 12;
  if (match[3]?.startsWith("a") && hour === 12) hour = 0;
  return hour > 23 || minute > 59 ? "" : `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
};
// "21:30" as it is said: "9:30pm".
export const timeLabel = (time) => {
  const [hour, minute] = String(time ?? "").split(":").map(Number);
  if (!timeOf(time) || !Number.isInteger(hour)) return "";
  return `${hour % 12 || 12}${minute ? `:${String(minute).padStart(2, "0")}` : ""}${hour < 12 ? "am" : "pm"}`;
};
export const partOfTime = (time) => {
  const hour = timeOf(time) ? Number(time.slice(0, 2)) : -1;
  return hour < 0 ? "" : hour < 5 ? "night" : hour < 12 ? "morning" : hour < 17 ? "afternoon" : hour < 22 ? "evening" : "night";
};
// When in its day a plan is: its time, else its part, else "".
export const whenInDay = (plan) => timeLabel(plan?.time) || plan?.part || "";
const normalizePlan = (raw) => {
  const date = dateOf(raw?.date);
  const what = oneLine(raw?.what || raw?.name, 120);
  if (!date || !what) return null;
  const time = timeOf(raw.time) || timeOf(raw.part);
  const part = partOfTime(time) || (PLAN_PARTS.includes(oneLine(raw.part, 20).toLowerCase()) ? oneLine(raw.part, 20).toLowerCase() : "");
  const kind = PLAN_KINDS.includes(oneLine(raw.kind, 20).toLowerCase()) ? oneLine(raw.kind, 20).toLowerCase() : "other";
  const status = PLAN_STATUSES.includes(oneLine(raw.status, 20).toLowerCase()) ? oneLine(raw.status, 20).toLowerCase() : "planned";
  return {
    id: oneLine(raw.id, 60) || `plan-${date}-${part || "day"}-${slug(what)}`,
    date, part, ...(time ? { time } : {}), what, kind,
    where: oneLine(raw.where, 120),
    with: oneLine(raw.with, 160),
    // The saved outfit he dresses in for it, by name (runtime/belongings.js).
    ...(oneLine(raw.outfit, 40) ? { outfit: oneLine(raw.outfit, 40) } : {}),
    status,
    outcome: oneLine(raw.outcome, 300),
    source: oneLine(raw.source, 40) || "you",
  };
};
const PART_ORDER = (part) => (part ? PLAN_PARTS.indexOf(part) : -1);
const byDayAndPart = (a, b) => compareGameDates(a.date, b.date) || PART_ORDER(a.part) - PART_ORDER(b.part) || String(a.time || "").localeCompare(String(b.time || ""));
const normalizeClash = (raw) => {
  const date = dateOf(raw?.date);
  return date ? { date, planned: oneLine(raw.planned, 120), event: oneLine(raw.event, 160), at: oneLine(raw.at, 120) } : null;
};

// "Your week" (runtime/recap.js): the recap of each of his last RECAPS_KEPT time skips, kept with his days.
export const RECAPS_KEPT = 12;
const num = (value) => (Number.isFinite(Number(value)) ? Number(value) : 0);
export const normalizeRecap = (raw) => {
  if (!raw || typeof raw !== "object" || !isGameDate(raw.from) || !isGameDate(raw.to)) return null;
  const rows = (value, most, shape) => list(value).map(shape).filter(Boolean).slice(0, most);
  const theirs = rows(raw.theirs, 30, (row) => (oneLine(row?.name, 80) && (num(row.amount) > 0 || num(row.out) > 0) ? { name: oneLine(row.name, 80), amount: Math.max(0, num(row.amount)), ...(num(row.out) > 0 ? { out: num(row.out) } : {}) } : null));
  const lines = (value) => rows(value, 6, (line) => (oneLine(line?.text, 160) ? { text: oneLine(line.text, 160), amount: num(line.amount), date: dateOf(line.date), ...(num(line.times) > 1 ? { times: Math.round(num(line.times)) } : {}) } : null));
  const more = (value) => (num(value?.count) > 0 ? { more: { count: Math.trunc(num(value.count)), amount: num(value.amount) } } : {});
  // (`earlier`: what moved after the skip before had landed and before this one began, in none of the sums.)
  const money = raw.money && typeof raw.money === "object"
    ? { in: num(raw.money.in), out: num(raw.money.out), lines: lines(raw.money.lines), ...(num(raw.money.unpaid) > 0 ? { unpaid: num(raw.money.unpaid), ...(num(raw.money.research) > 0 ? { research: num(raw.money.research) } : {}) } : {}), ...more(raw.money.more), ...(lines(raw.money.earlier?.lines).length ? { earlier: { lines: lines(raw.money.earlier.lines), ...more(raw.money.earlier.more) } } : {}) }
    : null;
  const votes = rows(raw.votes, 12, (vote) => (oneLine(vote?.name, 160) && oneLine(vote.won, 80) ? { name: oneLine(vote.name, 160), won: oneLine(vote.won, 80), by: oneLine(vote.by, 80), ...(["won", "lost"].includes(vote.his) ? { his: vote.his } : {}), ...(vote.stood === true ? { stood: true } : {}) } : null));
  return {
    from: dateOf(raw.from),
    to: dateOf(raw.to),
    days: Math.max(0, Math.trunc(num(raw.days))),
    places: rows(raw.places, 12, (row) => (oneLine(row?.where, 80) ? { where: oneLine(row.where, 80), days: Math.max(0, Math.trunc(num(row.days))), away: Boolean(row.away) } : null)),
    plans: rows(raw.plans, 30, (plan) => (oneLine(plan?.what, 160) && isGameDate(plan.date) ? { date: dateOf(plan.date), part: oneLine(plan.part, 20), what: oneLine(plan.what, 160), with: oneLine(plan.with, 160), status: plan.status === "missed" ? "missed" : "done", outcome: oneLine(plan.outcome, 300) } : null)),
    routines: rows(raw.routines, 20, (row) => (oneLine(row?.what, 120) ? { what: oneLine(row.what, 120), sessions: Math.max(0, Math.trunc(num(row.sessions))), of: Math.max(0, Math.trunc(num(row.of))) } : null)),
    stats: rows(raw.stats, 24, (row) => (oneLine(row?.stat, 60) && num(row.change) ? { stat: oneLine(row.stat, 60), from: Number.isFinite(Number(row.from)) && row.from !== null ? Number(row.from) : null, to: num(row.to), change: num(row.change), ...(isYourBar(row.bar) ? { bar: row.bar, why: list(row.why).map((one) => ({ why: oneLine(one?.why, 120), times: Math.max(1, Math.trunc(num(one?.times)) || 1) })).filter((one) => one.why).slice(0, 2), ...(row.level >= 1 && row.level <= 5 ? { level: Math.trunc(row.level) } : {}) } : {}) } : null)),
    money: money && (money.in || money.out || money.unpaid || money.lines.length || money.earlier) ? money : null,
    // How many lines of its last day his ledger had when it was written (recap.js betweenSkips).
    ...(Number.isFinite(raw.seen) ? { seen: Math.max(0, Math.trunc(raw.seen)) } : {}),
    // How many credits he has more or less than when it began.
    ...(num(raw.credits) ? { credits: Math.trunc(num(raw.credits)) } : {}),
    // The votes counted that he had a hand in: [{ name, won, by, his: "won" | "lost", stood }].
    ...(votes.length ? { votes } : {}),
    people: rows(raw.people, 12, (name) => oneLine(name, 80) || null),
    // What each of his identities took in, and paid out, which is none of his own money: [{ name, amount, out }].
    ...(theirs.length ? { theirs } : {}),
    // His streets: the boroughs won and lost, and who has left his house on her own day (turf/trade.js streetsRecap).
    ...(raw.streets && typeof raw.streets === "object" ? { streets: { won: rows(raw.streets.won, 33, (name) => oneLine(name, 60) || null), lost: rows(raw.streets.lost, 33, (name) => oneLine(name, 60) || null), left: rows(raw.streets.left, 12, (name) => oneLine(name, 60) || null) } } : {}),
    ...(normalizeBusinessRecap(raw.business) ? { business: normalizeBusinessRecap(raw.business) } : {}),
    nights: rows(raw.nights, 8, (row) => (oneLine(row?.name, 80) ? { name: oneLine(row.name, 80), count: Math.max(1, Math.trunc(num(row.count))) } : null)),
  };
};
const thereIn = (source) => list(source?.there).map(normalizeThere).filter(Boolean).sort((a, b) => compareGameDates(a.date, b.date)).slice(-THERE_MOST);
const recapAsIs = settledRows(normalizeRecap);
export const normalizeSchedule = (raw) => {
  const source = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  return {
    entries: keepLive(list(source.entries).map((raw, index) => normalizeEntry(raw, index)).filter(Boolean), SCHEDULE_MOST.entries, (entry) => (entry.active ? 0 : 1)).slice(0, SCHEDULE_MOST.entries),
    away: list(source.away).map((raw, index) => normalizeAway(raw, index)).filter(Boolean).sort((a, b) => compareGameDates(a.date, b.date)).slice(-SCHEDULE_MOST.away),
    ...(list(source.there).length ? { there: thereIn(source) } : {}),
    diary: list(source.diary).map(normalizeDiary).filter(Boolean).slice(-SCHEDULE_MOST.diary),
    clashes: list(source.clashes).map(normalizeClash).filter(Boolean).slice(-SCHEDULE_MOST.clashes),
    plans: [...new Map(list(source.plans).map(normalizePlan).filter(Boolean).map((plan) => [plan.id, plan])).values()].sort(byDayAndPart).slice(-SCHEDULE_MOST.plans),
    settings: { home: oneLine(source.settings?.home, 120), fade: no(source.settings?.fade) || oneLine(source.settings?.fade, 10).toLowerCase() === "off" ? "off" : "on" },
    // What his routines have raised, so it fades once nothing keeps it up (FIXES.md 7, the review of 2026-12-12): by
    // stat key, { floor: where it stood before a routine first raised it, last: the last day a routine kept it up }.
    built: Object.fromEntries(Object.entries(source.built && typeof source.built === "object" && !Array.isArray(source.built) ? source.built : {})
      .map(([stat, row]) => [oneLine(stat, 60), { floor: Number(row?.floor), last: dateOf(row?.last) }])
      .filter(([stat, row]) => stat && Number.isFinite(row.floor) && row.last).slice(0, 40)),
    // Each stat's share of a point the routines have built toward and not yet reached, by its name as built.
    progress: Object.fromEntries(Object.entries(source.progress && typeof source.progress === "object" ? source.progress : {})
      .map(([stat, value]) => [oneLine(stat, 60), Number(value)]).filter(([stat, value]) => stat && Number.isFinite(value) && Math.abs(value) >= 0.001 && Math.abs(value) < 1).slice(0, 40)),
    // What the last time skip's routines did: [{ what, sessions, of, stat, change }].
    kept: list(source.kept).map((row) => ({ what: oneLine(row?.what, 120), sessions: Math.max(0, Math.trunc(Number(row?.sessions)) || 0), of: Math.max(0, Math.trunc(Number(row?.of)) || 0) })).filter((row) => row.what).slice(0, 40),
    gains: list(source.gains).map((row) => ({ stat: oneLine(row?.stat, 60), change: Number(row?.change) })).filter((row) => row.stat && Number.isFinite(row.change) && row.change !== 0).slice(0, 40),
    recaps: list(source.recaps).map((row) => recapAsIs(row)).filter(Boolean).slice(-RECAPS_KEPT),
  };
};
// His next plan still to come after `today` (not today's: that one is his to play now), for the Timeline's "Skip to
// your next plan" (GameUI/time.jsx). { date, what, part, days } or null; none beyond NEXT_PLAN_MOST_DAYS.
export const NEXT_PLAN_MOST_DAYS = 365;
export const nextPlan = (schedule, today) => {
  if (!isGameDate(today)) return null;
  const next = normalizeSchedule(schedule).plans
    .filter((plan) => plan.status === "planned" && diffGameDays(today, plan.date) >= 1 && diffGameDays(today, plan.date) <= NEXT_PLAN_MOST_DAYS)
    .sort((a, b) => diffGameDays(b.date, a.date) || PLAN_PARTS.indexOf(a.part) - PLAN_PARTS.indexOf(b.part))[0];
  return next ? { date: next.date, what: next.what, part: next.part, days: diffGameDays(today, next.date) } : null;
};
// His next plan with someone in it, as nextPlan: a skip past its day would play the meeting for him, so the Timeline asks
// first (GameUI/time.jsx; "the AI plays out events for the day automatically", HazePURPLEx, 2026-12-16). { date, what,
// part, with, days } or null.
// `today`: one for this very day counts too, not played yet (a dinner agreed by text for tonight).
export const nextMeeting = (schedule, today, { tonight = false } = {}) => {
  if (!isGameDate(today)) return null;
  const next = normalizeSchedule(schedule).plans
    .filter((plan) => plan.status === "planned" && plan.with && diffGameDays(today, plan.date) >= (tonight ? 0 : 1) && diffGameDays(today, plan.date) <= NEXT_PLAN_MOST_DAYS)
    .sort(byDayAndPart)[0];
  return next ? { id: next.id, date: next.date, what: next.what, part: next.part, ...(next.time ? { time: next.time } : {}), with: next.with, days: diffGameDays(today, next.date) } : null;
};
// A plan he says he has played already ("I've had the meeting", HazePURPLEx, 2026-12-18: the Advisor had played it and not
// marked it): done, so no time skip plays it again or asks about it.
export const withPlanDone = (schedule, id) => {
  const s = normalizeSchedule(schedule);
  return { ...s, plans: s.plans.map((plan) => (plan.id === id && plan.status === "planned" ? { ...plan, status: "done" } : plan)) };
};
export const keepsSchedule = (world) => {
  const s = normalizeSchedule(world?.schedule);
  return Boolean(s.entries.length || s.away.length || s.settings.home || s.plans.length);
};

// --- The panel's own changes (Game/GameUI/schedule.jsx) ----------------------------------------------

// An entry saved from its form: the one of its id replaced, or a new one added.
export const withScheduleEntry = (schedule, values) => {
  const s = normalizeSchedule(schedule);
  const made = normalizeEntry(values);
  if (!made) return s;
  const at = s.entries.findIndex((entry) => entry.id === made.id);
  if (at < 0 && s.entries.length >= SCHEDULE_MOST.entries) return s;
  return normalizeSchedule({ ...s, entries: at < 0 ? [...s.entries, made] : s.entries.map((entry, index) => (index === at ? made : entry)) });
};
// Whether what a form holds is over before it begins: no day is in it.
export const endsBeforeItStarts = (values) => diffGameDays(values?.from || values?.date || "", values?.until || "") < 0;
export const withoutScheduleEntry = (schedule, id) => {
  const s = normalizeSchedule(schedule);
  return { ...s, entries: s.entries.filter((entry) => entry.id !== id) };
};
export const withAwayDay = (schedule, values, { source = "you" } = {}) => {
  const s = normalizeSchedule(schedule);
  const made = normalizeAway({ ...values, source: values?.source || source });
  if (!made) return s;
  return normalizeSchedule({ ...s, away: [...s.away.filter((away) => away.id !== made.id), made] });
};
export const withoutAwayDay = (schedule, id) => {
  const s = normalizeSchedule(schedule);
  return { ...s, away: s.away.filter((away) => away.id !== id) };
};
export const withScheduleHome = (schedule, home) => {
  const s = normalizeSchedule(schedule);
  return { ...s, settings: { ...s.settings, home: oneLine(home, 120) } };
};
// A plan saved from the Week Planner: the one of its id replaced, or a new one added.
export const withPlan = (schedule, values) => {
  const s = normalizeSchedule(schedule);
  const made = normalizePlan({ ...values, id: values?.id || newId("plan") });
  if (!made) return s;
  const kept = s.plans.filter((plan) => plan.id !== made.id);
  if (kept.length >= mostOf("m-plans")) return s;
  return normalizeSchedule({ ...s, plans: [...kept, made] });
};
// A plan with somebody, as the game itself puts it into words.
export const PLAN_WITH = Object.freeze({ see: (name) => `See ${name}`, date: (name) => `Date with ${name}`, meet: (name) => `Meet ${name}` });
// Somebody renamed: they are still who he sees then. What he wrote himself stays as he wrote it.
export const withScheduleRenamed = (schedule, from, to) => {
  const name = oneLine(to, 80), was = fold(from); if (!name || !was) return schedule;
  const moved = (row) => {
    if (!row) return row;
    if (Array.isArray(row.with)) return row.with.some((one) => fold(one) === was) ? { ...row, with: row.with.map((one) => (fold(one) === was ? name : one)) } : row;
    const others = String(row.with ?? "").split(/(\s*(?:,|&|\band\b)\s*)/i), who = same(row.with, from) ? name : others.some((one) => fold(one) === was) ? others.map((one) => (fold(one) === was ? name : one)).join("") : row.with;
    const said = Object.values(PLAN_WITH).find((say) => same(row.what, say(from)));
    return who === row.with ? row : { ...row, with: who, ...(said ? { what: said(name) } : {}) };
  };
  const rows = (kept) => list(kept).map(moved), next = Object.fromEntries(["plans", "entries", "there"].filter((key) => Array.isArray(schedule?.[key])).map((key) => [key, rows(schedule[key])]));
  return Object.entries(next).some(([key, kept]) => kept.some((row, at) => row !== schedule[key][at])) ? { ...schedule, ...next } : schedule;
};
export const withoutPlan = (schedule, id) => {
  const s = normalizeSchedule(schedule);
  return { ...s, plans: s.plans.filter((plan) => plan.id !== id) };
};
// The seven days from `from` cleared ("On my planner i cant clear the current stuff", HazePURPLEx, 2026-12-16): its plans
// and, with `routines`, every routine that comes round in them, which stops for good and not for that week alone. His
// work, appearances and places stay.
export const routinesOfWeek = (schedule, from) => {
  const due = new Set(weekPlan({ schedule }, from).flatMap((day) => day.items.filter((item) => item.kind === "routine").map((item) => item.id)));
  return normalizeSchedule(schedule).entries.filter((entry) => due.has(entry.id));
};
export const withWeekCleared = (schedule, from, { routines = false } = {}) => {
  const s = normalizeSchedule(schedule);
  const plans = new Set(plansOfWeek(s, from).map((plan) => plan.id));
  const stopped = new Set(routines ? routinesOfWeek(s, from).map((entry) => entry.id) : []);
  return { ...s, plans: s.plans.filter((plan) => !plans.has(plan.id)), entries: s.entries.filter((entry) => !stopped.has(entry.id)) };
};
// His last planned week copied onto the seven days from `from`: each plan of then, the same day of the week and the same
// time, where its slot (its time, else its part of the day) had nothing in this week. The last week before `from` that has any plans, however many weeks back ("a massive chore to fill out
// each week if you missed the last week", HazePURPLEx, 2026-12-15).
export const withLastWeekCopied = (schedule, from) => {
  let s = normalizeSchedule(schedule);
  if (!isGameDate(from)) return s;
  const latest = s.plans.filter((plan) => diffGameDays(plan.date, from) > 0).reduce((last, plan) => (!last || diffGameDays(last, plan.date) > 0 ? plan.date : last), "");
  if (!latest) return s;
  const weeksBack = Math.ceil(diffGameDays(latest, from) / 7);
  const start = addGameDays(from, -7 * weeksBack);
  const taken = new Set(s.plans.filter((plan) => diffGameDays(from, plan.date) >= 0 && diffGameDays(plan.date, addGameDays(from, 6)) >= 0).map((plan) => `${plan.date}|${plan.time || plan.part}`));
  for (const plan of s.plans.filter((row) => diffGameDays(start, row.date) >= 0 && diffGameDays(row.date, addGameDays(start, 6)) >= 0)) {
    const date = addGameDays(plan.date, 7 * weeksBack);
    if (taken.has(`${date}|${plan.time || plan.part}`)) continue;
    s = withPlan(s, { date, part: plan.part, time: plan.time, what: plan.what, kind: plan.kind, where: plan.where, with: plan.with, outfit: plan.outfit });
  }
  return s;
};
// A plan made a routine ("Do this every week"): a routine of what it is, on each day of the week from `from` it is
// planned (every day of the week: "daily"), and its plans from its day on taken out, the routine doing them now. A
// routine of it already running takes the days too.
const WEEKDAYS_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const weekdayName = (date) => WEEKDAYS_SHORT[((diffGameDays("2001-01-01", date) % 7) + 7) % 7];
export const withPlanAsRoutine = (schedule, planId, from) => {
  const s = normalizeSchedule(schedule);
  const plan = s.plans.find((row) => row.id === planId);
  if (!plan) return s;
  const start = isGameDate(from) ? from : plan.date;
  const alike = s.plans.filter((row) => same(row.what, plan.what) && row.status === "planned");
  const week = alike.filter((row) => diffGameDays(start, row.date) >= 0 && diffGameDays(row.date, addGameDays(start, 6)) >= 0);
  const running = s.entries.find((entry) => entry.kind === "routine" && entry.active && same(entry.what, plan.what));
  const said = new Set(running && running.every !== "daily" ? running.every.split(/[,\s]+/).map((day) => WEEKDAYS_SHORT.find((name) => name.toLowerCase() === day.slice(0, 3).toLowerCase())).filter(Boolean) : []);
  for (const row of week.length ? week : [plan]) said.add(weekdayName(row.date));
  const every = running?.every === "daily" || said.size === 7 ? "daily" : WEEKDAYS_SHORT.filter((name) => said.has(name)).join(", ");
  const made = withScheduleEntry(s, running
    ? { ...running, every }
    : { kind: "routine", what: plan.what, where: plan.where, with: plan.with, every, from: start, trains: plan.kind });
  const first = week.length ? week.reduce((a, row) => (diffGameDays(row.date, a) > 0 ? row.date : a), week[0].date) : plan.date;
  const gone = new Set(alike.filter((row) => diffGameDays(first, row.date) >= 0).map((row) => row.id));
  return { ...made, plans: made.plans.filter((row) => !gone.has(row.id)) };
};
// The same plan on each of `dates`, one that already has it at that time of day left as it is; `weekly`: on those days of every week from `from` on.
export const withPlanOn = (schedule, plan, dates, { weekly = false, from = "" } = {}) => {
  let s = normalizeSchedule(schedule), last = "";
  for (const date of [...new Set(dates)].filter(isGameDate)) {
    const had = s.plans.find((row) => row.date === date && row.status === "planned" && same(row.what, plan.what) && row.part === (plan.part || row.part) && String(row.time || "") === String(plan.time || ""));
    if (had) { last = had.id; continue; }
    const before = new Set(s.plans.map((row) => row.id));
    s = withPlan(s, { ...plan, id: "", date });
    last = s.plans.find((row) => !before.has(row.id))?.id || last;
  }
  return weekly && last ? withPlanAsRoutine(s, last, from) : s;
};
// The plans of the seven days from `from`, his own record's way of telling a week.
export const plansOfWeek = (schedule, from) => (isGameDate(from) ? normalizeSchedule(schedule).plans.filter((plan) => diffGameDays(from, plan.date) >= 0 && diffGameDays(plan.date, addGameDays(from, 6)) >= 0) : []);
// The plans already played out, newest first.
export const pastPlans = (schedule, before, most = 20) => normalizeSchedule(schedule).plans.filter((plan) => plan.status !== "planned" || (isGameDate(before) && diffGameDays(plan.date, before) > 0)).reverse().slice(0, most);

// Whether what a routine built fades once none keeps it up: "on" or "off".
export const withScheduleFade = (schedule, fade) => {
  const s = normalizeSchedule(schedule);
  return { ...s, settings: { ...s.settings, fade: fade === "off" ? "off" : "on" } };
};

// --- A day -------------------------------------------------------------------------------------------

// Whether an entry comes round on `date`: its own from and until, and its "every" (household.js scheduleOf, the
// arrangements' own reading: "daily", "weekends", "Tuesday", "Mon, Thu", "every 3 days", "twice a week"…).
const onDay = (entry, date) => entry.active && occasionsOf(entry, addGameDays(date, -1), date).includes(date);
// How particular an entry's days are: a Tuesday place beats a daily one on a Tuesday.
// (Where he went himself, by "Go there" on a map, comes before any of them: goOnEarth.js.)
const rarity = (entry) => {
  if (entry.id === "gone-there") return Infinity;
  const schedule = scheduleOf(entry.every);
  return schedule.monthDay || schedule.nth ? 30 : schedule.weekdays ? (7 * (schedule.weeks || 1)) / Math.max(1, schedule.weekdays.length) : schedule.interval;
};
const awayOn = (schedule, date) => schedule.away.findLast((away) => away.date === date || (away.until && diffGameDays(away.date, date) >= 0 && diffGameDays(date, away.until) >= 0)) || null;

// Whether somebody is with him on such a day: always, where he lives there.
const withHimThere = (there, name) => !there || there.lives || there.with.some((one) => fold(one) === fold(name));
// Where he is up there on a day, or null: { where, with, lives }. (Away on Earth by a line of its own, he is there and not here.)
export const upThere = (world, date) => { const s = normalizeSchedule(world?.schedule); return s.there && isGameDate(date) && !awayOn(s, date) ? thereOn(s, date) : null; };
// The place's name alone, for a line that says where he is (nothing more is sent than was); "" on the Earth.
export const upThereSaid = (world, date) => upThere(world, date)?.where || "";
// Whether a place is one of those: no map of the Earth has it, and nobody is asked where it is. (Asked of every place on the map: his days up
// there are read by themselves.)
export const isUpThere = (world, where) => Boolean(where) && thereIn(world?.schedule).some((one) => fold(one.where) === fold(where));
// Whether a standing night with somebody can't be, that day: he is up there and they aren't.
export const apartOn = (world) => { const s = normalizeSchedule(world?.schedule); return s.there ? (date, name) => !awayOn(s, date) && !withHimThere(thereOn(s, date), name) : null; };

// One day's plan: { date, where, near, items: [{ kind, what, where, with }], nights: [names], away }. Where he is: a
// day away's place, else an appearance's, else the most particular place for the day, else his home.
// The schedule and the household read once for many days (a skip plans up to PERIOD_DAYS_MOST of them), and who
// each arrangement is with worked out once.
const plannerOf = (world, { household = null } = {}) => {
  const s = normalizeSchedule(world?.schedule);
  const h = normalizeHousehold(household ?? world?.household);
  const arrangements = h.arrangements.filter((arrangement) => arrangement.active).map((arrangement) => ({ arrangement, people: arrangementPeople(h, arrangement) }));
  return (date) => planOne(s, arrangements, date);
};
export const dayPlan = (world, date, options = {}) => plannerOf(world, options)(date);
const planOne = (s, arrangements, date) => {
  const away = awayOn(s, date), there = away || !s.there ? null : thereOn(s, date);
  const due = s.entries.filter((entry) => onDay(entry, date));
  const places = due.filter((entry) => entry.kind === "place").sort((a, b) => (rarity(b) > rarity(a) ? 1 : rarity(b) < rarity(a) ? -1 : 0));
  const items = away ? [] : [
    ...due.filter((entry) => entry.kind !== "place" && !(there && entry.kind === "appearance")).map((entry) => ({ id: entry.id, kind: entry.kind, what: entry.what, where: entry.where, with: entry.with })),
    // His plans for the day (the Week Planner), in the order of the day's parts.
    ...s.plans.filter((plan) => plan.date === date).map((plan) => ({ id: plan.id, kind: "plan", part: plan.part, ...(plan.time ? { time: plan.time } : {}), what: plan.what, where: plan.where, with: plan.with, ...(plan.outfit ? { outfit: plan.outfit } : {}) })),
  ];
  const shown = items.find((item) => item.kind === "appearance" && item.where);
  const where = away ? away.where || "away" : there ? there.where : shown?.where || places[0]?.what || s.settings.home;
  const near = away || there || shown ? "" : places[0]?.near || "";
  const nights = away ? [] : arrangements.filter(({ arrangement }) => occasionsOf(arrangement, addGameDays(date, -1), date).includes(date))
    .flatMap(({ people }) => people).filter((name) => withHimThere(there, name));
  return { date, where, near, items, nights: [...new Map(nights.map((name) => [fold(name), name])).values()], away, ...(there ? { there } : {}) };
};
// The days after `from` up to `to` (at most PERIOD_DAYS_MOST, the last of them).
export const periodDays = (from, to) => {
  if (!isGameDate(from) || !isGameDate(to)) return [];
  const span = diffGameDays(from, to);
  if (!(span > 0)) return [];
  const first = Math.max(1, span - PERIOD_DAYS_MOST + 1);
  const days = [];
  for (let step = first; step <= span; step += 1) days.push(addGameDays(from, step));
  return days.filter(Boolean);
};
export const periodPlan = (world, from, to) => {
  const days = periodDays(from, to);
  if (!days.length) return [];
  const plan = plannerOf(world);
  return days.map(plan);
};
export const weekPlan = (world, date, options = {}) => weeksPlan(world, date, 1, options);
// Several weeks in a row, with his schedule and his household read once for all of them.
export const weeksPlan = (world, date, weeks, options = {}) => {
  if (!isGameDate(date)) return [];
  const plan = plannerOf(world, options);
  return Array.from({ length: weeks * 7 }, (_, step) => plan(addGameDays(date, step)));
};
// The household may consider dates older than the diary's last 400 days.
// Check those occasions too, without constructing every day of a long skip.
export const awayDays = (world, from, to) => {
  const schedule = normalizeSchedule(world?.schedule);
  const dates = new Set(periodDays(from, to).filter((day) => awayOn(schedule, day)));
  if (schedule.away.length && diffGameDays(from, to) > PERIOD_DAYS_MOST) {
    const through = addGameDays(to, -PERIOD_DAYS_MOST);
    for (const arrangement of normalizeHousehold(world?.household).arrangements) {
      if (!arrangement.active) continue;
      for (const date of occasionsOf(arrangement, from, through)) {
        if (awayOn(schedule, date)) dates.add(date);
      }
    }
  }
  return new Set([...dates].sort(compareGameDates));
};

// --- What the AI writes -----------------------------------------------------------------------------

//   [SCHEDULE] place add | what: Malibu house | every: weekends | near: Malibu
//   [SCHEDULE] appearance add | what: Council session | where: Philadelphia | every: Thursday
//   [SCHEDULE] work add | what: labs with Musk | with: Elon Musk | where: Pasadena | every: Mon, Wed
//   [SCHEDULE] work remove | what: labs with Musk
//   [SCHEDULE] away | date: 2016-01-14 | until: 2016-01-16 | where: Beijing | why: summit (his order)
//   [SCHEDULE] home set | where: Rosehaven
// A time skip writes the away line alone, among its characterUpdates ("away | date: … | where: … | why: …").
const TAGGED = taggedLine("SCHEDULE");
const KIND_OF = { place: "place", places: "place", appearance: "appearance", appearances: "appearance", event: "appearance", work: "work", meeting: "work", away: "away", home: "home", plan: "plan", plans: "plan",
  routine: "routine", routines: "routine", training: "routine", practice: "routine", habit: "routine", study: "routine" };
const OPS = ["add", "update", "remove", "set", "cancel", "end", "pause", "resume"];
const keyOf = (raw) => {
  const flat = String(raw || "").toLowerCase().replace(/[^a-z]/g, "");
  return { name: "what", place: "what", at: "where", who: "with", when: "every", on: "every", note: "notes", reason: "why", to: "until", end: "until", start: "from",
    // (Review, 2026-12-10.)
    location: "where", city: "where", destination: "where", days: "every", frequency: "every", schedule: "every", day: "date", dates: "date", ends: "until", till: "until", untill: "until",
    // A plan's (the Week Planner's): its part of the day, and what became of it.
    time: "part", slot: "part", result: "outcome", happened: "outcome", what_happened: "outcome", whathappened: "outcome",
    // What a routine builds.
    build: "builds", raises: "builds", improves: "builds", effect: "builds", effects: "builds", gives: "builds",
    // What he wears to a plan.
    wearing: "outfit", wear: "outfit", dressed: "outfit", dressedin: "outfit" }[flat] || flat;
};
// An entry a line names: its own words (case and spacing aside), else the one entry of its kind whose words hold all
// of the line's or the other way about ("labs with Musk" for "Labs with Elon Musk": the remove found nothing and an
// add made a second one, review 2026-12-10); none where two would.
const entryWords = (value) => fold(value).split(" ").filter(Boolean);
const findEntry = (entries, kind, what) => {
  const exact = entries.findIndex((entry) => entry.kind === kind && same(entry.what, what));
  if (exact >= 0) return exact;
  const said = entryWords(what);
  if (!said.length) return -1;
  const hits = entries.map((entry, index) => [entry, index]).filter(([entry]) => {
    if (entry.kind !== kind) return false;
    const own = entryWords(entry.what);
    return own.length > 0 && (said.every((word) => own.includes(word)) || own.every((word) => said.includes(word)));
  });
  return hits.length === 1 ? hits[0][1] : -1;
};
// An away line's days: its date (or from, day, dates, when), a range in it split ("2016-01-14 to 2016-01-16", "January
// 14 - January 16"), and its until. Only a strict "date:" was read, and the rest put him away today (review, 2026-12-10).
const awaySpan = (fields, ref) => {
  const said = oneLine(fields.date || fields.from || fields.every, 80);
  const range = said.match(/^(.+?)\s+(?:to|until|till|through|thru|[-–—])\s+(.+)$/i);
  const start = saidDay(range ? range[1] : said, ref);
  const lastSaid = oneLine(fields.until, 80) || (range ? range[2] : "");
  // "January 14 to 16, 2016": the last day alone takes the first's month and year.
  const dayOnly = lastSaid.match(/^(\d{1,2})(?:st|nd|rd|th)?(?:,?\s*\d{3,6})?$/);
  const last = saidDay(lastSaid, start || ref) || (start && dayOnly ? saidDay(`${start.slice(0, -2)}${dayOnly[1].padStart(2, "0")}`, ref) : "");
  return { date: start, until: last };
};
export const readScheduleLines = (reply, { bare = false } = {}) => {
  const ops = [];
  for (const line of String(reply ?? "").replace(/\r/g, "").split("\n")) {
    const tagged = line.match(TAGGED);
    // A time skip's lines come untagged, one change a line (characterUpdates): only its away lines are read.
    // (And its plan lines, its answer for each plan he made: the Week Planner.)
    const said = tagged ? lineBody(tagged[1]) : bare && wordLine("away").test(line) ? lineBody(`away ${line.match(wordLine("away"))[1]}`)
      : bare && wordLine("plan").test(line) ? lineBody(`plan ${line.match(wordLine("plan"))[1]}`) : null;
    if (said === null) continue;
    const [head, ...parts] = said.replace(/[`*_]+\s*$/, "").split("|");
    const words = head.trim().split(/\s+/).map((word) => word.toLowerCase().replace(/[*_`]+/g, "").replace(/:$/, ""));
    // "add work" as good as "work add" (review, 2026-12-10).
    if (!KIND_OF[words[0]] && OPS.includes(words[0]) && KIND_OF[words[1]]) [words[0], words[1]] = [words[1], words[0]];
    const kind = KIND_OF[words[0]] || "";
    if (!kind) continue;
    const op = OPS.includes(words[1]) ? words[1] : kind === "away" || kind === "home" ? "set" : kind === "plan" ? "update" : "add";
    const fields = {};
    const bareParts = [];
    for (const part of parts) {
      const colon = part.indexOf(":");
      if (colon < 0) {
        if (part.trim()) bareParts.push(part.trim());
        continue;
      }
      const key = keyOf(part.slice(0, colon));
      if (key) fields[key] = part.slice(colon + 1).trim();
    }
    const rest = head.trim().split(/\s+/).slice(OPS.includes(words[1]) ? 2 : 1).join(" ").replace(/^:\s*/, "").trim();
    if (!fields.what && kind !== "away" && kind !== "home" && (rest || bareParts[0])) fields.what = rest || bareParts[0];
    // "plan add Dinner with Callum": an add's own words.
    if (kind === "home" && !fields.where && (rest || bareParts[0])) fields.where = rest || bareParts[0];
    ops.push({ kind, op, fields });
  }
  return ops;
};
export const withoutScheduleLines = (reply) => String(reply ?? "").replace(/\r/g, "").split("\n").filter((line) => !TAGGED.test(line)).join("\n").replace(/\n{3,}/g, "\n\n").trim();

// The schedule with `ops` made. { schedule, notes, warnings: what could not be kept, for him to read }.
export const applyScheduleOps = (schedule, ops, { date = "", source = "you" } = {}) => {
  let s = normalizeSchedule(schedule);
  const notes = [], warnings = [];
  for (const { kind, op, fields } of list(ops)) {
    if (kind === "home") {
      const home = oneLine(fields.where || fields.what, 120);
      if (home && home !== s.settings.home) { s = { ...s, settings: { ...s.settings, home } }; notes.push(`home: ${home}`); }
      continue;
    }
    if (kind === "away") {
      const span = awaySpan(fields, date);
      const day = span.date || dateOf(date);
      if (!day) continue;
      if (op === "remove" || op === "cancel") {
        const before = s.away.length;
        s = { ...s, away: s.away.filter((away) => away.date !== day) };
        if (s.away.length !== before) notes.push(`away on ${day} cancelled`);
        continue;
      }
      const away = normalizeAway({ date: day, until: span.until, where: fields.where || fields.what, why: fields.why || fields.notes, source });
      if (!away) continue;
      s = { ...s, away: normalizeSchedule({ ...s, away: [...s.away.filter((row) => !(row.date === away.date && fold(row.where) === fold(away.where))), away] }).away };
      notes.push(`away ${away.date}${away.until ? ` to ${away.until}` : ""}${away.where ? `: ${away.where}` : ""}`);
      continue;
    }
    if (kind === "plan") {
      const day = saidDay(fields.date, date);
      const what = oneLine(fields.what, 120);
      if (!what) continue;
      const part = partOfTime(timeOf(fields.part)) || oneLine(fields.part, 20).toLowerCase();
      // The plan a line names: its day and its words (exactly, else the one plan of the day whose words hold the
      // line's or the other way about), and its part where two of the day share words.
      const ofDay = s.plans.filter((plan) => plan.date === day);
      const words = entryWords(what);
      const hits = ofDay.filter((plan) => same(plan.what, what)).length ? ofDay.filter((plan) => same(plan.what, what))
        : ofDay.filter((plan) => { const own = entryWords(plan.what); return own.length && words.length && (words.every((w) => own.includes(w)) || own.every((w) => words.includes(w))); });
      const here = hits.length === 1 ? hits[0] : hits.find((plan) => plan.part === part) || null;
      // Moved ("plan update | date: 2016-01-16 | what: Dinner", which stood on the 15th), played on another day than it was for, or called off with
      // no day said: the one plan of his still to come that it can mean. (It was looked for on the day the line gave alone, and left where it was.)
      const other = !here && op !== "add" && source !== "time skip" ? s.plans.filter((plan) => plan.date !== day && plan.status === "planned" && !(dateOf(date) && diffGameDays(plan.date, date) > 0)) : [];
      const meant = other.filter((plan) => same(plan.what, what)).length ? other.filter((plan) => same(plan.what, what))
        : other.filter((plan) => { const own = entryWords(plan.what); return own.length && words.length && (words.every((w) => own.includes(w)) || own.every((w) => words.includes(w))); });
      const moved = meant.length === 1 && (day || !fields.date) ? meant[0] : null;
      const found = here || moved;
      if (op === "remove" || op === "cancel" || op === "end") {
        if (found) { s = { ...s, plans: s.plans.filter((plan) => plan.id !== found.id) }; notes.push(`plan cancelled: ${found.what} (${found.date})`); }
        continue;
      }
      if (found) {
        const status = PLAN_STATUSES.includes(oneLine(fields.status, 20).toLowerCase()) ? oneLine(fields.status, 20).toLowerCase() : fields.outcome ? "done" : found.status;
        const next = normalizePlan({ ...found, ...(moved && day ? { id: "", date: day } : {}), ...Object.fromEntries(Object.entries({ where: fields.where, with: fields.with, outcome: fields.outcome, outfit: fields.outfit, part: fields.part, ...(fields.part ? { time: timeOf(fields.part) || (part === found.part ? found.time : "") } : {}) }).filter(([, value]) => value)), ...(fields.part && part !== found.part && !timeOf(fields.part) ? { time: "" } : {}), status });
        if (next && JSON.stringify(next) !== JSON.stringify(found)) {
          s = { ...s, plans: s.plans.map((plan) => (plan.id === found.id ? next : plan)) };
          notes.push(status !== "planned" ? `${found.what} (${found.date}): ${status}${next.outcome ? `, ${next.outcome}` : ""}` : moved && day ? `plan moved: ${found.what} (${found.date} to ${next.date})` : `plan updated: ${found.what} (${found.date})`);
        }
        continue;
      }
      // Only an add makes a plan: a skip's answer for a plan that is not there makes none.
      if (source === "time skip") continue;
      if (op === "add" && !day) warnings.push(`${what}: ${fields.date ? `"${oneLine(fields.date, 40)}" is not a day the planner can read` : "no day was given"}, so it is not in your plans`);
      if (op !== "add" && !day && fields.date) warnings.push(`${what}: "${oneLine(fields.date, 40)}" is not a day the planner can read, so nothing was moved`);
      if (op !== "add" || !day) continue;
      const made = normalizePlan({ date: day, part, time: timeOf(fields.part), what, kind: fields.kind, where: fields.where, with: fields.with, outfit: fields.outfit, source });
      if (made && s.plans.length < mostOf("m-plans")) {
        s = normalizeSchedule({ ...s, plans: [...s.plans.filter((plan) => plan.id !== made.id), made] });
        notes.push(`plan added: ${made.what} (${made.date}${whenInDay(made) ? ` ${whenInDay(made)}` : ""})`);
      }
      continue;
    }
    // A place named by where ("place add | where: Malibu house") is that place (review, 2026-12-10).
    const what = oneLine(fields.what || (kind === "place" ? fields.where : ""), 120);
    if (!what) continue;
    const at = findEntry(s.entries, kind, what);
    if (op === "remove" || op === "end" || op === "cancel") {
      if (at >= 0) { s = { ...s, entries: s.entries.filter((_, index) => index !== at) }; notes.push(`${kind} ended: ${what}`); }
      continue;
    }
    const given = Object.fromEntries(Object.entries(fields).filter(([key, value]) => value !== "" && ["where", "with", "every", "from", "until", "near", "builds", "notes", "active"].includes(key)));
    // ("from: next Monday": it was left out, and began at once.)
    for (const key of ["from", "until"]) if (given[key] && !dateOf(given[key])) {
      const day = saidWhen(given[key], date);
      if (day || /^(?:none|never|no end|ongoing)$/i.test(given[key].trim())) given[key] = day;
      else { warnings.push(`${what}: "${oneLine(given[key], 40)}" is not a day the planner can read, so it has no day to ${key === "from" ? "begin" : "end"}`); delete given[key]; }
    }
    if (op === "pause") given.active = "no";
    if (op === "resume") given.active = "yes";
    if (at >= 0) {
      s = { ...s, entries: s.entries.map((entry, index) => (index === at ? normalizeEntry({ ...entry, ...given }) || entry : entry)) };
      notes.push(`${kind} updated: ${what}`);
    } else if (s.entries.length < SCHEDULE_MOST.entries) {
      const made = normalizeEntry({ kind, what, ...given });
      if (made) { s = { ...s, entries: [...s.entries, made] }; notes.push(`${kind} added: ${what}${made.every ? ` (${made.every})` : ""}`); }
    }
  }
  return { schedule: normalizeSchedule(s), notes, warnings };
};
// A reply's [SCHEDULE] lines made, and taken out of what is shown: { world, changed, notes, reply }.
export const fileScheduleReply = (world, reply, { date = "", source = "Advisor" } = {}) => {
  const ops = readScheduleLines(reply);
  const shown = withoutScheduleLines(reply);
  if (!ops.length) return { world, changed: false, notes: [], reply: shown };
  const done = applyScheduleOps(world?.schedule, ops, { date, source });
  const changed = JSON.stringify(done.schedule) !== JSON.stringify(normalizeSchedule(world?.schedule));
  return { world: changed ? { ...world, schedule: done.schedule } : world, changed, notes: done.notes, warnings: done.warnings, reply: shown };
};

// --- A time skip ---------------------------------------------------------------------------------

// Whether an event of the period places him somewhere other than his plan for its day: it names him, says where it
// happened, and none of its places is his planned place (or a name it goes by). A day away is never a clash: he
// was where the day away says, or the event is why.
// Whole words only: "LA" is not in "Atlanta" (review, 2026-12-10).
const placeMatches = (place, plan) => {
  const names = [plan.where, ...String(plan.near || "").split(/[;,]/), ...plan.items.map((item) => item.where)].map(fold).filter(Boolean);
  const said = fold(place);
  return Boolean(said) && names.some((name) => said === name || ` ${said} `.includes(` ${name} `) || ` ${name} `.includes(` ${said} `));
};
// The words that say an event is about him: his whole name, or the name he goes by: the first of "Zandar the Great",
// the first or last of "Zandar Vale"; none of a style alone ("King of Rosehaven"). Any word of three letters was taken, so
// "the" was Zandar and "King of Spain" him (review, 2026-12-10).
const LEADER_TITLES = new Set("king queen emperor empress president premier prime minister chancellor general lord lady sir dame prince princess duke duchess tsar czar sultan emir shah pharaoh consul dictator chairman supreme leader his her majesty highness excellency grand high the".split(" "));
const STYLE_BREAK = new Set(["the", "of", "von", "van", "de", "del", "della", "du", "da", "di"]);
const leaderNames = (leader) => {
  const whole = fold(leader);
  if (!whole) return [];
  const words = whole.split(" ");
  while (words.length && LEADER_TITLES.has(words[0])) words.shift();
  const cut = words.findIndex((word) => STYLE_BREAK.has(word));
  const own = cut < 0 ? words : words.slice(0, cut);
  // His own name, its first word ("Zandar" of Zandar Vale) and its last (the surname).
  return [...new Set([whole, own.join(" "), own[0] || "", own.at(-1) || ""].filter((name) => name.length >= 3 && !LEADER_TITLES.has(name)))];
};
const IN_PERSON = /\b(visit|visits|visited|visiting|arrive|arrives|arrived|arriving|travel|travels|travelled|traveled|travelling|traveling|flew|flies|fly|flying|land|lands|landed|tour|tours|toured|touring|attend|attends|attended|attending|in person|addressed|addresses|spoke at|speaks at|appeared at|appears at|appearance at|met with|meets with|hosted|hosts|summit|rally|stayed|stays|went to|goes to|came to|comes to|returned to|returns to)\b/;
export const clashesIn = (plans, events, { leader = "" } = {}) => {
  const who = leaderNames(leader);
  if (!who.length) return [];
  const byDate = new Map(plans.map((plan) => [plan.date, plan]));
  const clashes = [];
  for (const event of list(events)) {
    const plan = byDate.get(dateOf(event?.date));
    if (!plan || plan.away || !plan.where) continue;
    const text = ` ${fold(`${event.title || ""} ${event.description || ""}`)} `;
    if (!who.some((word) => text.includes(` ${word} `))) continue;
    // Him there in person, not an order of his carried out there ("Zandar orders the fleet to Taiwan").
    if (!IN_PERSON.test(text)) continue;
    // A town or a building: a country or a region is too wide to say he was not at his place in it.
    const places = list(event.places).filter((place) => !place?.kind || ["city", "structure"].includes(place.kind)).map((place) => oneLine(place?.name, 120)).filter(Boolean);
    if (!places.length || places.some((place) => placeMatches(place, plan))) continue;
    clashes.push({ date: plan.date, planned: plan.where, event: oneLine(event.title, 160), at: places[0] });
  }
  return clashes.slice(0, SCHEDULE_MOST.clashes);
};
// The full planner stops at 400 days. For earlier dates we only need locations
// for the monthly diary. Do not award a routine or settle a night a second time.
const diaryForPeriod = (schedule, prior, rows, from, to) => {
  const span = diffGameDays(from, to);
  const earlier = [];
  if (span > PERIOD_DAYS_MOST) {
    const places = {
      ...schedule, plans: [],
      entries: schedule.entries.filter((entry) => entry.kind === "place" || entry.kind === "appearance"),
    };
    // Even if every retained row were a whole month, no earlier date could
    // survive. Keep work bounded for jumps of centuries.
    const first = Math.max(1, span - 31 * SCHEDULE_MOST.diary + 1);
    for (let step = first; step <= span - PERIOD_DAYS_MOST; step++) {
      const date = addGameDays(from, step);
      earlier.push({ date, where: planOne(places, [], date).where });
    }
  }
  const diary = [...prior, ...earlier, ...rows].sort((a, b) => compareGameDates(a.date, b.date));
  if (diary.length <= SCHEDULE_MOST.diary) return diary;
  // A split jump may already have recorded the first part of a month.
  // Fold both parts together before enforcing the diary's storage limit.
  return tidyDiary({ diary }, to).diary.slice(-SCHEDULE_MOST.diary);
};

// The world after a period: the time skip's away lines made, every day worked out and kept in the diary (done, away,
// or clash), and the clashes kept for the next skip to be told. { world, days, clashes, notes }.
export const settleSchedule = (world, from, to, { events = [], leader = "", lines = [], player = "" } = {}) => {
  // A plan's answer only for a day the period reached: an auto skip is shown the plans of the month ahead and may stop
  // after a week (review, 2026-12-13), and a later plan answered then would be done before its day.
  const ops = readScheduleLines(list(lines).map(String).join("\n"), { bare: true })
    .filter((op) => op.kind !== "plan" || !isGameDate(to) || !(diffGameDays(to, saidDay(op.fields.date, from) || to) > 0));
  const filed = applyScheduleOps(world?.schedule, ops, { date: to, source: "time skip" });
  let next = filed.notes.length ? { ...world, schedule: filed.schedule } : world;
  if (!keepsSchedule(next) && !normalizeSchedule(next.schedule).there) {
    // Nothing scheduled, but what routines built still fades.
    if (!Object.keys(normalizeSchedule(next.schedule).built).length) return { world: next, days: [], clashes: [], notes: filed.notes };
    const routines = settleRoutines(next, periodPlan(next, from, to), { player });
    return { world: routines.world, days: [], clashes: [], notes: filed.notes, gains: routines.gains };
  }
  const plans = skipDays(next, from, to);
  // No days passed (an interactive event resolved, say): the diary and the last skip's clashes stay as they are.
  if (!plans.length) return { world: next, days: [], clashes: [], notes: filed.notes };
  const clashes = clashesIn(plans, events, { leader });
  const clashed = new Map(clashes.map((clash) => [clash.date, clash]));
  const diaryItem = (item) => `${item.what}${item.where ? ` (${item.where})` : ""}${item.with ? ` with ${item.with}` : ""}`;
  const rows = plans.map((plan) => normalizeDiary({
    date: plan.date,
    where: plan.where,
    items: plan.items.map(diaryItem),
    nights: plan.nights,
    status: plan.away ? "away" : clashed.has(plan.date) ? "clash" : "done",
    note: plan.away ? [plan.away.where, plan.away.why].filter(Boolean).join(": ") : clashed.has(plan.date) ? `"${clashed.get(plan.date).event}" took place in ${clashed.get(plan.date).at}` : "",
  })).filter(Boolean);
  const s = normalizeSchedule(next.schedule);
  // Landing days keep their evening free. When we leave that day, complete
  // its existing row without counting another day of routines or nights.
  const prior = s.diary.filter((row) => compareGameDates(row.date, from) <= 0 || compareGameDates(row.date, to) > 0);
  const index = prior.findIndex((row) => !row.month && row.date === from);
  if (index >= 0 && !awayOn(s, from)) {
    const completed = s.plans.filter((plan) => plan.date === from && plan.status !== "missed");
    if (completed.length) {
      const row = prior[index];
      const items = [...row.items];
      const existing = [...items];
      for (const plan of completed) {
        const label = oneLine(diaryItem(plan), 160);
        const match = existing.indexOf(label);
        if (match >= 0) existing.splice(match, 1);
        else items.push(label);
      }
      prior[index] = normalizeDiary({ ...row, items });
    }
  }
  const diary = diaryForPeriod(s, prior, rows, from, to);
  // His plans of the period (the Week Planner): one the skip did not answer happened as planned, unless he was away
  // that day; those long past are let go.
  // (A plan for the day the skip starts on, still planned, is the period's too: planSection. One for the day it lands
  // on is his to play, as that day goes on.)
  // (One written down after its day had gone is over too: nothing asked about it, and it waited for ever. BUGS.md B-68.)
  const inPeriod = (plan) => diffGameDays(from, plan.date) >= 0 && diffGameDays(plan.date, to) > 0, over = (plan) => diffGameDays(plan.date, from) > 0;
  const settledPlans = s.plans
    .map((plan) => {
      if (!(inPeriod(plan) || over(plan)) || plan.status !== "planned") return plan;
      // The start date is eligible for plans but absent from the elapsed days.
      const missed = Boolean(awayOn(s, plan.date));
      return { ...plan, status: missed ? "missed" : "done", outcome: plan.outcome || (missed ? "He was away that day." : "") };
    })
    // Personal settlement follows this function. Keep its evidence for this pass only.
    .filter((plan) => plan.status === "planned" || diffGameDays(plan.date, to) <= PLANS_KEPT_DAYS ||
      (inPeriod(plan) && (plan.source === "Household" || world.household?.routines?.length)));
  next = { ...next, schedule: { ...s, diary, clashes, plans: settledPlans } };
  const routines = settleRoutines(next, plans, { player });
  return { world: routines.world, days: rows, clashes, notes: filed.notes, gains: routines.gains, kept: routines.kept, weekly: s.entries.filter((entry) => trainsBody(next, entry)).reduce((sum, entry) => sum + sessionsIn(plans, entry).length, 0) };
};

// (The same session put in his week twice for the same part of a day is one: B-173. What was asked for in words, an Action's or his Advisor's, counts
// as it was written.)
const eachOnce = (plans) => plans.filter((plan) => plan.source !== "you" || !plans.some((other) => other !== plan && same(other.what, plan.what) && other.date === plan.date && other.part === plan.part && (other.source !== "you" || plans.indexOf(other) < plans.indexOf(plan))));

// How many sessions of training for his body he kept in a period (appearance.js withTraining), by the records and never by their words:
// each day of a routine that builds Fitness, and each plan kept of the kind "training", but for one to train a power of his (the
// planner's own "Train <its name>") or to do a routine that builds something else. A plan for a routine on its own day is one session.
// `before`: the world the period began with; `days`: what settleSchedule gave. A planned session made weekly ("Every week") counts as it did once.
const sessionsIn = (plans, entry) => list(plans).filter((plan) => !plan.away && plan.items.some((item) => item.id === entry.id));
const trainsBody = (world, entry) => entry.kind === "routine" && !entry.builds && entry.trains === "training" && !powerSessions(world).has(fold(entry.what));
export const trainingKept = (before, days, from, to) => {
  const s = normalizeSchedule(days?.world?.schedule), routines = s.entries.filter((entry) => ["routine", "work"].includes(entry.kind));
  const body = (entry) => trainsBody(days.world, entry) || buildsIn(days.world, entry).some((build) => build.change > 0 && [fold(build.stat), progressKey(days.world, build.stat)].includes("fitness")), names = new Set(routines.filter(body).map((entry) => fold(entry.what)));
  const powers = powerSessions(days?.world), waiting = new Set(normalizeSchedule(before?.schedule).plans.filter((plan) => plan.status === "planned").map((plan) => plan.id));
  const plans = s.plans.filter((plan) => plan.kind === "training" && plan.status === "done" && !powers.has(fold(plan.what)) && diffGameDays(plan.date, to) > 0 && (diffGameDays(from, plan.date) >= 0 || waiting.has(plan.id)));
  const running = (plan) => routines.find((entry) => same(entry.what, plan.what));
  const once = eachOnce(plans.filter((plan) => { const entry = running(plan); return !entry || (body(entry) && !onDay(entry, plan.date)); }));
  return once.length + list(days?.kept).filter((row) => names.has(fold(row.what))).reduce((sum, row) => sum + row.sessions, 0) + (days?.weekly || 0);
};

// The world after the routines of a period's days (`plans`, periodPlan): each routine (or work) that builds something
// kept on the days it came round and he was not away; its share of a month of it added to his progress in each stat it
// builds; every whole point reached moved on his own record (runtime/person.js) or, where that has no such stat, on his
// polity's sheet (`player`); the rest kept toward the next. A stat neither holds is left. { world, gains: [{ stat,
// change }], kept: [{ what, sessions, of }] }.
// The key a stat's progress is kept under: his own stat's key where his record holds it ("Ring control" and
// "ringControl" are one stat, review 2026-12-11), else the name as written.
export const progressKey = (world, stat) => fold(personStatRow(world?.person, stat)?.key || stat);
// What a routine built fades once no routine keeps it up: after FADE_GRACE_DAYS, a point every 1 / FADE_PER_DAY days,
// never below where it stood before (`built`), and only on his own record. Off with settings.fade "off".
export const FADE_GRACE_DAYS = 14;
export const FADE_PER_DAY = 1 / 14;
// The stat keys an active routine builds up now.
const keptUpKeys = (world, s) => new Set(s.entries.filter((entry) => entry.active).flatMap((entry) => buildsOf(entry.builds).filter((build) => build.change > 0).map((build) => progressKey(world, build.stat))));
// The stats fading now: [{ key, label, floor }].
export const fadingStats = (world) => {
  const s = normalizeSchedule(world?.schedule);
  if (s.settings.fade === "off") return [];
  const up = keptUpKeys(world, s);
  return Object.entries(s.built).filter(([key]) => !up.has(key)).map(([key, row]) => {
    const stat = personStatRow(world?.person, key);
    return stat ? { key, label: stat.label || stat.key, floor: row.floor, last: row.last } : null;
  }).filter(Boolean);
};
// In a game with the new bars (yourStats.js) each session a routine trains one of them in counts on its own day, by the one figure for it,
// whatever a month of it was said to build; and nothing of those fades here (growingLife.js withEased): { world, gains }.
const A_SESSION = { fitness: "training", intellect: "study", ringControl: "powerTraining" };
const barOf = (world, stat) => { const key = hasYourStats(world) ? personStatRow(world?.person, stat)?.key : ""; return isYourBar(key) ? key : ""; };
// What a routine builds; and one that only names a bar its sessions train ("Fitness", with no figure) trains it, as the figure counts for
// nothing there (BUGS.md B-473: such a routine was kept and built nothing).
const buildsIn = (world, entry) => [...buildsOf(entry.builds), ...String(entry.builds ?? "").split(/[,;\n]/).map((part) => part.trim()).filter((part) => A_SESSION[barOf(world, part)]).map((stat) => ({ stat, change: 1 }))];
// What one session he planned himself, once or weekly, trains: a power of his (the planner's own "Train <its name>"), or what its kind says.
const powerSessions = (world) => new Set(list(world?.character?.powers).map((power) => fold(`Train ${power?.name}`)));
const sessionTrains = (powers, what, kind) => (powers.has(fold(what)) ? "powerTraining" : KIND_TRAINS[kind]);
// The bar a weekly session of his keeps up (growingLife.js: what has something behind it doesn't ease).
export const weeklyTrains = (world, entry) => { const what = entry?.kind === "routine" && !entry.builds ? sessionTrains(powerSessions(world), entry.what, entry.trains) : ""; return Object.keys(A_SESSION).find((bar) => A_SESSION[bar] === what) || ""; };
const trainedByRoutines = (world, plans, building, weekly = []) => {
  if (!hasYourStats(world)) return { world, gains: [] };
  const facts = building.flatMap((entry) => { const month = sessionsAMonth(entry); return sessionsIn(plans, entry).flatMap(({ date }) => buildsIn(world, entry).flatMap((build) => {
    const stat = barOf(world, build.stat);
    return !stat || !(build.change > 0) ? [] : [{ date, why: entry.what, ...(A_SESSION[stat] ? { what: A_SESSION[stat] } : { stat, by: build.change / Math.max(1, month) }) }];
  })); });
  if (weekly.length) { const powers = powerSessions(world); for (const entry of weekly) {
    const what = sessionTrains(powers, entry.what, entry.trains);
    if (what) for (const { date } of sessionsIn(plans, entry)) facts.push({ date, why: entry.what, what });
  } }
  facts.sort((a, b) => compareGameDates(a.date, b.date));
  const next = facts.reduce((now, fact) => countedBar(now, fact).world, world), keys = [...new Set(building.flatMap((entry) => buildsIn(world, entry).map((build) => barOf(world, build.stat))).filter(Boolean))];
  return { world: next, gains: keys.map((key) => ({ stat: personStatRow(next.person, key).label || key, change: Math.round((barValue(next, key) - barValue(world, key)) * 10) / 10 })).filter((gain) => gain.change) };
};
// The sessions of training and study he planned himself and kept between two worlds, as facts for his bars (growingLife.js): one to train a power of
// his (the planner's own "Train <its name>") trains his powers, one to do a routine counts as that routine does (and not on the routine's own day,
// where it is counted already), any other what its kind says.
export const plannedSessions = (before, after) => {
  const s = normalizeSchedule(after?.schedule), had = new Map(normalizeSchedule(before?.schedule).plans.map((plan) => [plan.id, plan.status]));
  const routines = s.entries.filter((entry) => ["routine", "work"].includes(entry.kind)), powers = powerSessions(after);
  return eachOnce(s.plans.filter((plan) => KIND_TRAINS[plan.kind] && plan.status === "done" && had.get(plan.id) !== "done")).flatMap((plan) => {
    const fact = { date: plan.date, why: plan.what };
    const routine = routines.find((entry) => same(entry.what, plan.what));
    if (powers.has(fold(plan.what))) return routine && !routine.builds && onDay(routine, plan.date) ? [] : [{ what: "powerTraining", ...fact }];
    if (!routine) return [{ what: KIND_TRAINS[plan.kind], ...fact }];
    if (!routine.builds && routine.trains) return onDay(routine, plan.date) ? [] : [{ what: KIND_TRAINS[routine.trains], ...fact }];
    return onDay(routine, plan.date) ? [] : buildsIn(after, routine).filter((build) => build.change > 0).map((build) => A_SESSION[barOf(after, build.stat)]).filter(Boolean).map((what) => ({ what, ...fact }));
  });
};
export const settleRoutines = (saved, plans, { player = "" } = {}) => {
  const s = normalizeSchedule(saved?.schedule);
  const trained = list(plans).length ? trainedByRoutines(saved, plans, s.entries.filter((entry) => entry.builds), s.entries.filter((entry) => entry.kind === "routine" && !entry.builds)) : { world: saved, gains: [] }, world = trained.world;
  const building = s.entries.filter((entry) => entry.builds && buildsIn(world, entry).length);
  if (!list(plans).length) return { world, gains: [], kept: [] };
  const fading = s.settings.fade !== "off" && Object.keys(s.built).length > 0;
  // No routine builds anything now and nothing fades: what an earlier skip's did is no longer this skip's (review,
  // 2026-12-11: a removed routine's "last time skip moved" stayed on the panel and in the AI's prompt for good).
  if (!building.length && !fading) {
    return s.kept.length || s.gains.length ? { world: { ...world, schedule: { ...s, kept: [], gains: [] } }, gains: [], kept: [] } : { world, gains: [], kept: [] };
  }
  const progress = { ...s.progress };
  const end = list(plans).at(-1).date;
  const start = addGameDays(list(plans)[0].date, -1);
  const built = { ...s.built };
  const up = keptUpKeys(world, s);
  // Kept up to the period's end by an active routine; else fading after its grace, from where the period starts.
  for (const key of Object.keys(built)) {
    if (up.has(key)) { built[key] = { ...built[key], last: end }; continue; }
    if (!fading) continue;
    const from = addGameDays(built[key].last, FADE_GRACE_DAYS);
    const days = diffGameDays(diffGameDays(from, start) > 0 ? start : from, end);
    if (days > 0) progress[key] = (progress[key] || 0) - days * FADE_PER_DAY;
  }
  const kept = [];
  for (const entry of building) {
    const sessions = sessionsIn(plans, entry).length;
    const month = sessionsAMonth(entry);
    // Out of the days it ran in the period, between its own from and until: one that had ended, not begun or been
    // switched off was counted over the whole period ("Final-year lectures: 0 of 21" in October, for lectures that
    // ended in March: HazePURPLEx's save, 2026-12-13), and is now left out of the count.
    const ran = entry.active ? list(plans).filter((plan) => (!entry.from || diffGameDays(entry.from, plan.date) >= 0) && (!entry.until || diffGameDays(plan.date, entry.until) >= 0)).length : 0;
    if (ran) kept.push({ what: entry.what, sessions, of: Math.max(sessions, Math.round((month * ran) / MONTH_DAYS)) });
    if (!sessions || !month) continue;
    for (const build of buildsIn(world, entry).filter((one) => !barOf(world, one.stat))) {
      const key = progressKey(world, build.stat);
      // (With what he has found of training, of people and of staying hidden: techAtWork.js.)
      progress[key] = (progress[key] || 0) + withTechOnStat(world, personStatRow(world?.person, build.stat), (build.change * sessions) / month);
    }
  }
  let next = world;
  const gains = [...trained.gains];
  const sheet = player ? next?.countryStats?.[player]?.customStats : null;
  for (const [key, value] of Object.entries(progress)) {
    const whole = Math.trunc(value + (value > 0 ? 1e-9 : -1e-9));
    if (!whole) continue;
    const said = building.flatMap((entry) => buildsIn(world, entry)).find((build) => progressKey(world, build.stat) === key)?.stat || key;
    const row = personStatRow(next?.person, said);
    if (row) {
      const now = personStatValue(next, row.key) ?? 0;
      // A fade stops at where a routine first found it; nothing kept toward a fade past it.
      const floor = built[key]?.floor;
      const move = whole < 0 && Number.isFinite(floor) ? Math.max(whole, Math.min(0, Math.ceil(floor - now))) : whole;
      if (whole < 0 && Number.isFinite(floor) && now + whole <= floor) { delete built[key]; progress[key] = 0; }
      if (!move) continue;
      const moved = withPersonStat(next, row.key, now + move);
      next = moved.world;
      if (moved.after !== moved.before) {
        gains.push({ stat: row.label || row.key, change: move });
        // Where it stood before a routine first raised it, and the last day one kept it up.
        if (move > 0 && up.has(key)) built[key] = built[key] ? { ...built[key], last: end } : { floor: now, last: end };
      }
    } else if (sheet && Object.keys(sheet).some((name) => fold(name) === key)) {
      const name = Object.keys(sheet).find((stat) => fold(stat) === key);
      const before = Number(sheet[name]) || 0;
      next = { ...next, countryStats: { ...next.countryStats, [player]: { ...next.countryStats[player], customStats: { ...next.countryStats[player].customStats, [name]: Math.round((before + whole) * 100) / 100 } } } };
      gains.push({ stat: name, change: whole });
    } else {
      // Nothing holds it: nothing kept toward it either.
      delete progress[key];
      delete built[key];
      continue;
    }
    if (key in progress) progress[key] = progress[key] === 0 ? 0 : value - whole;
  }
  const after = normalizeSchedule(next?.schedule);
  // Whole points taken off leave a rounding crumb ("half and half" is 0.9999…): kept as nothing.
  const keptProgress = Object.fromEntries(Object.entries(progress).filter(([, value]) => Math.abs(value) >= 0.001));
  return { world: { ...next, schedule: { ...after, progress: keptProgress, kept, gains, built } }, gains, kept };
};

// --- What the AI is told ------------------------------------------------------------------------

const WEEKDAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const weekday = (date) => WEEKDAY_NAMES[((diffGameDays("2001-01-01", date) % 7) + 7) % 7];
const outfitSaid = (name) => `, dressed in his "${name}" outfit`;
const dayLine = (plan, { nights = true, work = true, why = true } = {}) => {
  const items = plan.items.filter((item) => work || !["work", "routine", "plan"].includes(item.kind)).map((item) => `${item.kind === "plan" ? `planned${whenInDay(item) ? ` (${whenInDay(item)})` : ""}: ` : ""}${item.what}${item.where ? ` (${item.where})` : ""}${item.with ? ` with ${item.with}` : ""}${item.outfit ? outfitSaid(item.outfit) : ""}`);
  return [
    `${weekday(plan.date)} ${plan.date}: ${plan.away ? `away${plan.where && plan.where !== "away" ? ` in ${plan.where}` : ""}${why && plan.away.why ? ` (${plan.away.why})` : ""}` : plan.where ? `at ${plan.where}` : "no place set"}`,
    ...items,
    nights && plan.nights.length ? `night with ${plan.nights.join(", ")}` : "",
  ].filter(Boolean).join("; ");
};
const GRAMMAR = [
  "To change his schedule, add a line at the end of the reply (the game files it and takes it out of what is shown):",
  "[SCHEDULE] <place|appearance|work|routine> <add|update|remove|pause|resume> | what: <it> | where: <place> | with: <who> | every: <daily, weekends, weekdays, Tuesday, Mon and Thu, every 3 days, twice a week…> | from: <date> | until: <date> | builds: <what a month of it does to his stats, e.g. fitness +2>",
  "A routine is what he does regularly to get better (the gym, a course, practice). When he settles into one, add it with what it builds: the game moves those stats itself at each time skip, as far as he keeps it. Never write a stat line for what a routine builds.",
  "[SCHEDULE] away | date: <YYYY-MM-DD> | until: <date> | where: <place> | why: <a few words>  (a day or days he is elsewhere: it replaces the plan for them, his nights included)",
  "[SCHEDULE] home set | where: <place>  (where he is on a day with nothing planned)",
  "[SCHEDULE] plan add | date: <YYYY-MM-DD> | time: <9pm where a time was said, else morning, afternoon, evening or night> | what: <it> | where: <place> | with: <who> | outfit: <one of his saved outfits, only where he says what he will wear>  (something he arranges for a particular day: \"dinner with Callum on Friday\"; plan remove | date: … | what: … when it is called off; plan update | date: … | what: … | status: done | outcome: <what came of it, a few words> the moment the story has played it through here, so that no time skip plays it again. These are his Week Planner's: the next time skip plays them out.)",
  "His regular nights are the household's arrangements: change them with [HOUSEHOLD] arrangement lines.",
].join("\n");

// His routines as the AI is told them: each with what a month of it builds, and what the last skip's did.
const routinesLine = (s) => {
  const building = s.entries.filter((entry) => entry.active && entry.builds && buildsOf(entry.builds).length);
  if (!building.length) return "";
  return [
    `His routines build his stats by themselves at each time skip, as far as he keeps them (the game counts the days): ${building.map((entry) => `${entry.what} (${entry.every}): ${entry.builds} a month`).join("; ")}. Never write a stat line for what a routine builds.`,
    s.gains.length ? `The last time skip's routines moved: ${s.gains.map((gain) => `${gain.stat} ${gain.change > 0 ? "+" : ""}${gain.change}`).join(", ")}.` : "",
  ].filter(Boolean).join(" ");
};

// What fades now that no routine keeps it up, and what the last skip took off.
const fadeLine = (world, s) => {
  const fading = fadingStats(world);
  if (!fading.length) return "";
  const lost = s.gains.filter((gain) => gain.change < 0);
  return `Fading, with no routine keeping them up (the game takes a point every ${Math.round(1 / FADE_PER_DAY)} days after ${FADE_GRACE_DAYS} without, never below where a routine found them): ${fading.map((stat) => `${stat.label} (no lower than ${Math.round(stat.floor)})`).join(", ")}.${lost.length ? ` The last time skip took off: ${lost.map((gain) => `${gain.stat} ${gain.change}`).join(", ")}.` : ""}`;
};

// The Advisor's view: the coming week, day by day, what the last time skip left clashing, and how to change it.
export const advisorScheduleBlock = (world, date) => {
  const s = normalizeSchedule(world?.schedule);
  if (!isGameDate(date)) return "";
  const days = weekPlan(world, date);
  return [
    "[His Schedule, Kept by the Game]",
    keepsSchedule(world) || days.some((day) => day.nights.length) ? days.map((day) => `- ${dayLine(day)}`).join("\n") : "Nothing is scheduled yet.",
    s.clashes.length ? `The last time skip put him somewhere else than planned: ${s.clashes.map((clash) => `${clash.date} "${clash.event}" in ${clash.at} (planned: ${clash.planned})`).join("; ")}.` : "",
    routinesLine(s),
    fadeLine(world, s),
    "This is where he is and what he does, day by day: the game keeps it and runs it at each time skip. Say where he is by it, and when he goes elsewhere write an away line.",
    GRAMMAR,
  ].filter(Boolean).join("\n");
};
// What anyone he talks to may know: where he is today and tomorrow, and his public appearances. Never his nights,
// never his work.
export const whereaboutsBlock = (world, date, { leader = "" } = {}) => {
  if (!isGameDate(date) || !keepsSchedule(world)) return "";
  const [today, tomorrow] = weekPlan(world, date);
  // (Not why he is away: an away line's reason may be his own business.)
  const said = (plan) => dayLine(plan, { nights: false, work: false, why: false });
  if (!today.where && !tomorrow.where) return "";
  return `[Where ${leader || "He"} Is]\nToday, ${said(today)}. Tomorrow, ${said(tomorrow)}. Where a scene meets him, it is here unless he says otherwise.`;
};
// His Week Planner's plans for the period, as the skip owes them: each played out and answered.
// A plan for the day the skip starts on, still planned when it starts, is played by it too: the period's days begin
// the day after, and such a plan was never played nor answered, and stayed "planned" on a day gone (review of the
// calendar and time skips, 2026-12-13).
// A plan for the day the skip lands on is his to play, not the skip's: that day is where he picks up (the Oxford
// game's first night at Joanne's cottage, played out and marked done by the skip that landed on its morning,
// HazePURPLEx, 2026-12-14).
// One plan as the skip is shown it.
const planLine = (plan, from) => `- ${weekday(plan.date)} ${plan.date}${plan.date === from ? " (today, later on)" : ""}${whenInDay(plan) ? ` (${whenInDay(plan)})` : ""}: ${plan.what}${plan.where ? ` at ${plan.where}` : ""}${plan.with ? ` with ${plan.with}` : ""}${plan.outfit ? outfitSaid(plan.outfit) : ""}`;
// The same plan made again and again ("Work on Z-Bills" in all four parts of every day, HazePURPLEx's Fate: London
// save, 2026-12-15: 28 lines a week, each answered): one line, by its exact what, where, with and kind.
const planKey = (plan) => [plan.what, plan.where, plan.with, plan.kind, plan.time || "", plan.outfit || ""].map((value) => String(value).toLowerCase()).join("\u0001");
const PART_PLURAL = { morning: "mornings", afternoon: "afternoons", evening: "evenings", night: "nights" };
const planGroupLine = (group) => {
  const [first] = group;
  const last = group[group.length - 1];
  const parts = PLAN_PARTS.filter((part) => group.some((plan) => plan.part === part)).map((part) => PART_PLURAL[part]);
  return `- ${first.what}${first.where ? ` at ${first.where}` : ""}${first.with ? ` with ${first.with}` : ""}: ${group.length} times, ${weekday(first.date)} ${first.date} to ${weekday(last.date)} ${last.date}${parts.length ? ` (${parts.join(", ")})` : ""}${first.outfit ? outfitSaid(first.outfit) : ""}`;
};
const planSection = (s, from, to, leader) => {
  const due = s.plans.filter((plan) => plan.status === "planned" && diffGameDays(from, plan.date) >= 0 && diffGameDays(plan.date, to) > 0);
  if (!due.length) return [];
  const groups = new Map();
  for (const plan of due) groups.set(planKey(plan), [...(groups.get(planKey(plan)) ?? []), plan]);
  const shared = due.some((plan) => plan.with);
  return [
    `HIS PLANS FOR THIS PERIOD: ${leader} chose these himself, in his Week Planner. Each one happens as planned, on its day, unless an event of the period gets in the way (then say what did). Play them out: what he does in them is his own choice, already made, so show it happening and what came of it, as the people involved would really respond.`,
    ...[...groups.values()].map((group) => (group.length === 1 ? planLine(group[0], from) : planGroupLine(group))),
    `Answer a plan with a characterUpdates line: plan | date: <its date> | what: <it, as listed> | status: <done or missed> | outcome: <what happened, one short sentence>.${shared ? " Answer EVERY plan with someone in it whose day this period reaches." : ""} Answer one he makes alone only where it was missed or something came of it worth telling: one left unanswered happened as planned, and the game records it, so never answer each of a run of the same plan. Where the period ends before a plan's day, leave that plan unanswered: it waits for the next. What a plan does to him follows the usual rules, in proportion: real effort moves the stat it touches with its stat line (studying, training, practising: +1 to +2 for a good session), time with someone moves how they get on with him (their circle or household line), money spent or earned moves his Fortune by its line, and what is between him and a woman follows the household's and the Bedroom's rules as always. Give a plan an event of its own only where something worth telling came of it; an ordinary one is its plan line alone.`,
  ];
};
// His plans for the day the skip lands on and after: his to play, so the skip is told they have not happened. Left
// out without a word, a skip that read "Tuesday, 11am" in his texts played Tuesday's meeting two days early and
// sent its aftermath (Clemency at Fennick's, HazePURPLEx's Fate: London game 5, 2026-12-16). The nearest few, within
// WAITING_PLAN_DAYS of the landing day; "" where none waits. Near the end of a skip's
// instruction (gameplay.js), where it is followed best.
export const WAITING_PLAN_DAYS = 14;
export const WAITING_PLANS_MOST = 8;
export const waitingPlansBlock = (world, to, { leader = "the player" } = {}) => {
  if (!isGameDate(to)) return "";
  const waiting = normalizeSchedule(world?.schedule).plans
    .filter((plan) => plan.status === "planned" && diffGameDays(to, plan.date) >= 0 && diffGameDays(to, plan.date) <= WAITING_PLAN_DAYS)
    .sort(byDayAndPart);
  if (!waiting.length) return "";
  const groups = new Map();
  for (const plan of waiting) groups.set(planKey(plan), [...(groups.get(planKey(plan)) ?? []), plan]);
  return [
    `STILL TO COME, NOT IN THIS PERIOD: ${leader} plays these himself when their day comes.`,
    ...[...groups.values()].slice(0, WAITING_PLANS_MOST).map((group) => (group.length === 1 ? planLine(group[0], "") : planGroupLine(group))),
    `This period ends before any of them. None has happened: never play one, never bring one forward to an earlier day, and never write what came of it, in an event, the summary, a text or a record line, and answer none of them. The people in them may look forward to it or prepare for it, no more.`,
  ].join("\n");
};
// What someone he has made plans with knows of them: his plans still to come that name them in their "with" (by their
// name exactly, case aside, one name of a list), for their own chat or texts. "" when none.
export const plansWithBlock = (world, name, date, { leader = "" } = {}) => {
  const wanted = fold(name);
  if (!wanted || !isGameDate(date)) return "";
  const withThem = (plan) => plan.with.split(/\s*(?:,|&|\band\b)\s*/i).some((who) => fold(who) === wanted);
  const coming = normalizeSchedule(world?.schedule).plans.filter((plan) => plan.status === "planned" && diffGameDays(date, plan.date) >= 0 && withThem(plan)).slice(0, 8);
  if (!coming.length) return "";
  return [
    `[Plans ${leader || "He"} Has Made With You]`,
    ...coming.map((plan) => `- ${weekday(plan.date)} ${plan.date}${whenInDay(plan) ? ` (${whenInDay(plan)})` : ""}: ${plan.what}${plan.where ? ` at ${plan.where}` : ""}`),
    "You know of these and expect them, as arranged between you.",
  ].join("\n");
};
// The time skip's view: the period summarised (a long one by its pattern, never thirty lines), the days away, and the
// clashes the last skip left; and the rule that keeps the story to it.
// A skip's days: the period's, without the plans of the day it lands on, which are his to play (planSection).
const skipDays = (world, from, to) => periodPlan(world, from, to)
  .map((day) => (day.date === to ? { ...day, items: day.items.filter((item) => item.kind !== "plan") } : day));
export const skipScheduleBlock = (world, from, to, { leader = "the player" } = {}) => {
  if (!keepsSchedule(world)) return "";
  const plans = skipDays(world, from, to);
  if (!plans.length) return "";
  const s = normalizeSchedule(world?.schedule);
  const count = (pick) => {
    const tally = new Map();
    for (const plan of plans) for (const name of pick(plan)) tally.set(name, (tally.get(name) || 0) + 1);
    return [...tally.entries()].map(([name, n]) => `${name} (${n} day${n === 1 ? "" : "s"})`).join("; ");
  };
  const short = plans.length <= 10;
  // His Week Planner plans are listed once, grouped, under HIS PLANS (planSection), not again in each day's line.
  const lines = short
    ? plans.map((plan) => `- ${dayLine({ ...plan, items: plan.items.filter((item) => item.kind !== "plan") }, { nights: false })}`)
    : [
      `- Where he is: ${count((plan) => (plan.away ? [] : [plan.where || "no place set"]))}`,
      `- Appearances: ${count((plan) => plan.items.filter((item) => item.kind === "appearance").map((item) => `${item.what}${item.where ? ` (${item.where})` : ""}`)) || "none"}`,
      `- Work: ${count((plan) => plan.items.filter((item) => item.kind === "work").map((item) => `${item.what}${item.with ? ` with ${item.with}` : ""}`)) || "none"}`,
      `- Routines: ${count((plan) => plan.items.filter((item) => item.kind === "routine").map((item) => item.what)) || "none"}`,
      ...plans.filter((plan) => plan.away).map((plan) => `- ${dayLine(plan, { nights: false })}`),
    ];
  return [
    `[${leader}'s Schedule This Period, Kept by the Game]`,
    ...lines,
    routinesLine(s),
    s.clashes.length ? `Last period these events put him somewhere other than his schedule with no away line for the day: ${s.clashes.map((clash) => `${clash.date} "${clash.event}" in ${clash.at} (he was to be at ${clash.planned})`).join("; ")}. Keep him to it, or write the away line when he goes.` : "",
    `These are his days: on each he is where it says, and does what it says. The game records every one itself, so write no event for a routine day; write of one only where something happens there worth telling. When one of his orders, or an event of this period, takes him elsewhere on a scheduled day, write a characterUpdates line for it: away | date: <the day> | until: <the last day, if more> | where: <where> | why: <a few words>.`,
    ...planSection(s, from, to, leader),
  ].filter(Boolean).join("\n");
};
