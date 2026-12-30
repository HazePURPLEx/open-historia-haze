/*! Open Historia — "Your week": what a time skip did to his own life © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "add the your week recap" (HazePURPLEx, 2026-12-13): after a time skip, his own period on one card, as the game
// worked it out: where he was and for how long, his plans and how each went, what his routines kept up, how his own
// stats moved, the money in and out, the people whose lives touched his, and his nights. Nothing is asked of the AI:
// it is read off the world before the skip and after it, by exact records (his schedule's diary and plans, his stats,
// his ledger, his circle, his household's log). Kept with his schedule (schedule.js recaps), the last RECAPS_KEPT, and
// shown at the top of the period's events (GameUI/YourWeek.jsx).
//
// Pure, and runs in bare node.
import { streetsRecap } from "./turf/trade.js";
import { normalizeCharacter } from "./character.js";
import { businessRecap } from "./recapBusiness.js";
import { neverMet, normalizeCircle } from "./circle.js";
import { addGameDays, compareGameDates, diffGameDays, formatGameDateReadable, isGameDate } from "./gameDates.js";
import { normalizeHousehold } from "./household.js";
import { normalizePerson } from "./person.js";
import { RECAPS_KEPT, normalizeRecap, normalizeSchedule } from "./schedule.js";
import { creditsOf } from "./space/age/credits.js";
import { stoppedOf } from "./space/age/stopped.js";
import { whereOn } from "./tidyLife.js";
import { votesRecap } from "./votes.js";
import { barsMoved, hasYourStats, isYourBar } from "./yourStats.js";

const list = (value) => (Array.isArray(value) ? value : []);
const oneLine = (value, most = 160) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const inPeriod = (date, from, to, { first = false } = {}) => isGameDate(date) && diffGameDays(from, date) >= (first ? 0 : 1) && diffGameDays(date, to) >= 0;
// What is in `after` and was not in `before`, one for one: what a period added to a list that only grows (and is
// trimmed at its front).
const added = (before, after) => {
  const had = new Map();
  for (const row of list(before)) { const key = JSON.stringify(row); had.set(key, (had.get(key) || 0) + 1); }
  return list(after).filter((row) => {
    const key = JSON.stringify(row);
    const left = had.get(key) || 0;
    if (left) { had.set(key, left - 1); return false; }
    return true;
  });
};
const byCount = (names) => {
  const tally = new Map();
  for (const name of names) if (name) tally.set(name, (tally.get(name) || 0) + 1);
  return [...tally.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
};

// What the lines of a ledger moved in his own money: [{ text, amount, date }]. (Not what went into the wallet of one of his
// identities, which is that man's: the game writes his name before it, `others`.)
const moneyIn = (ledger, others) => ledger
  .filter((line) => !others.some((name) => line.text.startsWith(name)))
  // (Cash too: what his streets and cash businesses pay never goes through the bank. Money drawn out or paid in moves both ways and is nothing.)
  .map((line) => ({ text: line.text, amount: Math.round(((Number(line.amount) || 0) + (Number(line.cash) || 0)) * 100) / 100, date: line.date }))
  .filter((line) => line.amount)
  // (One thing paid partly from his bank and partly in cash is one line here.)
  .reduce((rows, line) => { const same = rows.find((row) => row.text === line.text && row.date === line.date); if (same) same.amount = Math.round((same.amount + line.amount) * 100) / 100; else rows.push(line); return rows; }, []);
// The six largest, and what the others come to. (What is paid by the month, a great work's building among it, is one row however many months went by, with how many: `times`.)
const largestOf = (each) => {
  const lines = [...each.reduce((rows, line) => { const key = `${Math.sign(line.amount)} ${line.text}`, had = rows.get(key); return rows.set(key, had ? { ...line, amount: Math.round((had.amount + line.amount) * 100) / 100, times: (had.times || 1) + 1 } : line); }, new Map()).values()];
  const largest = [...lines].sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount)), rest = largest.slice(6);
  return { lines: largest.slice(0, 6), ...(rest.length ? { more: { count: rest.length, amount: Math.round(rest.reduce((sum, line) => sum + line.amount, 0) * 100) / 100 } } : {}) };
};
// What he sold, bought or was paid after the last skip had landed and before this one began: a firm sold for £180,000 was in no
// summary at all, only the tax on it (B-553). The last recap knows how many lines of its last day it had seen (`seen`).
const betweenSkips = (before, ledger, others) => {
  const last = normalizeSchedule(before?.schedule).recaps.at(-1);
  if (!last || !Number.isFinite(last.seen)) return [];
  let seen = last.seen;
  return moneyIn(ledger.filter((line) => { const day = isGameDate(line.date) ? compareGameDates(line.date, last.to) : -1; return day > 0 || (day === 0 && (seen -= 1) < 0); }), others);
};

// Home from an Earth that stood still: what he held as he stopped it, or null. (`home`: the skip that brings him home. The Earth is set going once that is written, so by the record it still stands still here.) All of those days are this period's, though only the last of them were counted now.
const heldThen = (before, after, home) => { const then = stoppedOf(before); return then && (home || !stoppedOf(after)) && Number.isFinite(then.had) ? then : null; };
// The money of those days. (His account keeps only its newest lines, so what the older ones came to is one line of its own: together they are what his fortune moved by.)
const moneyAway = (then, holds, ledger, others) => {
  const since = ledger.filter((line) => isGameDate(line.date) && compareGameDates(line.date, then.since) > 0), rest = Math.round((holds - then.had - since.reduce((sum, line) => sum + (Number(line.amount) || 0), 0)) * 100) / 100, first = since[0]?.date;
  return [...moneyIn(since, others), ...(Math.abs(rest) >= 1 ? [{ text: first ? `Everything before ${formatGameDateReadable(first)}` : "Everything in those days", amount: rest, date: then.since }] : [])];
};

const barsSaid = (before, after) => barsMoved(before, after).map(({ key, label, from, to, by, why, level }) => ({ stat: label, from, to, change: by, bar: key, why, ...(level ? { level } : {}) }));
// A recap whose bars moved again as the period's days were gone through (a war won, a seat): the same one, with what they came to in all.
export const withBarsAgain = (schedule, before, after, { from = "", to = "" } = {}) => {
  const recap = hasYourStats(after) ? recapFor(schedule, from, to) : null;
  return recap ? withRecap(schedule, { ...recap, stats: [...recap.stats.filter((row) => !row.bar), ...barsSaid(before, after)] }) : schedule;
};
// The same with the votes counted in it that he stood in or did something for, won or lost (votes.js): they are counted as the period's
// days are gone through, after the recap is written. One of its own where nothing else of his was there to tell.
export const withVotesTold = (world, before, { from = "", to = "" } = {}) => {
  const votes = votesRecap(before, world);
  if (!votes.length || !isGameDate(from) || !isGameDate(to) || !(diffGameDays(from, to) > 0)) return world;
  return { ...world, schedule: withRecap(world.schedule, { ...(recapFor(world.schedule, from, to) || { from, to, days: diffGameDays(from, to) }), votes }) };
};
// The recap of the period from `from` (the day the skip started on) to `to`, from the world before it and after it;
// null where no day passed or nothing of his own life is there to tell.
export const buildRecap = ({ before = {}, after = {}, ventureTotals, unpaid = 0, research = 0, home = false, from = "", to = "" } = {}) => {
  if (!isGameDate(from) || !isGameDate(to)) return null;
  const days = diffGameDays(from, to);
  if (!(days > 0)) return null;
  const s = normalizeSchedule(after?.schedule);

  // Where he was: each day of the period in his diary, by place, the days away apart.
  const where = new Map(), started = list(before?.schedule?.diary).filter((row) => !row.month && isGameDate(row.date) && row.date.slice(0, 7) === from.slice(0, 7) && !inPeriod(row.date, from, to));
  for (const row of s.diary.filter((row) => inPeriod(row.date, from, to))) {
    // (A month of long ago is one row by now, with the days he spent at each place: tidyLife.js.)
    for (const { where: place, away, days: spent } of row.spent || [{ ...whereOn(row), days: 1 }]) {
      const key = `${away ? 1 : 0}|${place}`;
      // (The month the period began in may be such a row by now: the days of it that were over before are no part of this.)
      const over = row.spent && row.date.slice(0, 7) === from.slice(0, 7) ? started.filter((day) => { const at = whereOn(day); return at.where === place && at.away === away; }).length : 0;
      if (spent > over) where.set(key, { where: place, days: (where.get(key)?.days || 0) + spent - over, away });
    }
  }
  const places = [...where.values()].sort((a, b) => b.days - a.days);

  // His plans whose day the period reached (the day it started on included: schedule.js planSection), as they went.
  const plans = s.plans
    .filter((plan) => plan.status !== "planned" && inPeriod(plan.date, from, to, { first: true }))
    .map((plan) => ({ date: plan.date, part: plan.part, what: plan.what, with: plan.with, status: plan.status, outcome: plan.outcome }));

  // What his routines kept up (the last skip's count: this one's).
  const routines = s.kept.filter((row) => row.of > 0).map((row) => ({ what: row.what, sessions: row.sessions, of: row.of }));

  // His own stats, as they stood before and after.
  const was = normalizePerson(before?.person);
  const now = normalizePerson(after?.person);
  const purse = normalizeCharacter(after?.character).settings.fortuneStat, held = heldThen(before, after, home), away = held && Number.isFinite(Number(now.values[purse])) ? held : null;
  // (The new bars with the reasons and any new level: yourStats.js barsMoved.)
  const stats = now.stats
    .filter((stat) => !hasYourStats(after) || !isYourBar(stat.key))
    .map((stat) => {
      const a = away && stat.key === purse ? away.had : Number(was.values[stat.key]);
      const b = Number(now.values[stat.key]);
      if (!Number.isFinite(b)) return null;
      const change = Math.round(((Number.isFinite(a) ? b - a : 0)) * 100) / 100;
      return change ? { stat: oneLine(stat.label || stat.name || stat.key, 60), from: Number.isFinite(a) ? a : null, to: b, change } : null;
    })
    .filter(Boolean)
    .concat(barsSaid(before, after));

  // Money: the lines his ledger gained in the period.
  // (Not what went into the wallet of one of his identities, which is that man's: the game writes his name before it.)
  const had = normalizeCharacter(before?.character).ledger, sheet = normalizeCharacter(after?.character), others = sheet.identities.map((identity) => `${identity.name}: `), gained = added(had, sheet.ledger);
  // (What each of them took in is a line of its own, in none of his sums: "Your month" said nothing of £11,825 The Emperor had from his streets, B-402.)
  const ofOne = (identity, key) => Math.round(gained.filter((line) => line.of === identity.id).reduce((sum, line) => sum + (Number(line[key]) || 0), 0) * 100) / 100;
  const theirs = sheet.identities.map((identity) => ({ name: identity.name, amount: ofOne(identity, "theirs"), out: ofOne(identity, "gave") })).filter((row) => row.amount > 0 || row.out > 0);
  const lines = away ? moneyAway(away, Number(now.values[purse]), sheet.ledger, others) : moneyIn(gained, others), earlier = betweenSkips(before, away ? had.filter((line) => isGameDate(line.date) && compareGameDates(line.date, away.since) <= 0) : had, others);
  // (`unpaid`: the bills he had nothing left to pay with; `research`: what his space research took meanwhile, told beside them.)
  const short = Math.max(0, Math.round((Number(unpaid) || 0) * 100) / 100);
  const money = lines.length || short || earlier.length
    ? {
      in: Math.round(lines.filter((line) => line.amount > 0).reduce((sum, line) => sum + line.amount, 0) * 100) / 100,
      out: Math.round(lines.filter((line) => line.amount < 0).reduce((sum, line) => sum - line.amount, 0) * 100) / 100,
      ...largestOf(lines),
      // (In none of the two sums: it is no part of these days.)
      ...(earlier.length ? { earlier: largestOf(earlier) } : {}),
      ...(short ? { unpaid: short, ...(Number(research) > 0 ? { research: Math.round(Number(research) * 100) / 100 } : {}) } : {}),
    }
    : null;
  const seen = sheet.ledger.filter((line) => line.date === to).length;

  // How many credits, the money of space, he has more or less than when it began.
  const credits = creditsOf(after) - creditsOf(before);

  // The people whose lives touched his: those of his circle whose record changed, and those he made plans with.
  // (Not one he has never met who only got on with her own life: the Mirrors' weeks, mirrors.js, stood in every skip of a new game.)
  const record = (person) => JSON.stringify(person.group === "people" && neverMet(person) ? { ...person, deeds: null, lastSeen: "" } : person);
  const circleBefore = new Map(normalizeCircle(before?.circle).people.map((person) => [person.name, person]));
  const touched = normalizeCircle(after?.circle).people.filter((person) => { const had = circleBefore.get(person.name); return !had || (JSON.stringify(had) !== JSON.stringify(person) && record(had) !== record(person)); }).map((person) => person.name);
  const withPlans = plans.filter((plan) => plan.status === "done").flatMap((plan) => plan.with.split(/\s*(?:,|&|\band\b)\s*/i)).map((name) => oneLine(name, 80));
  const people = [...new Set([...touched, ...withPlans].filter(Boolean))].slice(0, 12);

  // His nights: those the household's log gained in the period, by her name.
  const nights = byCount(added(normalizeHousehold(before?.household).log.nights, normalizeHousehold(after?.household).log.nights).map((night) => oneLine(night.name, 80))).slice(0, 8);

  // His ventures, companies, press, deals and offers (recapBusiness.js).
  const business = businessRecap(before, after, { from, to, totals: ventureTotals });

  // His streets (turf/trade.js).
  const streets = streetsRecap(before, after);

  if (!streets && !places.length && !plans.length && !routines.length && !stats.length && !money && !credits && !theirs.length && !people.length && !nights.length && !business) return null;
  return normalizeRecap({ from, to, days, places, plans, routines, stats, money, people, nights, business, seen, ...(credits ? { credits } : {}), ...(theirs.length ? { theirs } : {}), ...(streets ? { streets } : {}) });
};

// His schedule with `recap` kept (one of the same period replaced), the newest RECAPS_KEPT.
export const withRecap = (schedule, recap) => {
  const s = normalizeSchedule(schedule);
  const kept = normalizeRecap(recap);
  if (!kept) return s;
  const recaps = [...s.recaps.filter((row) => !(row.from === kept.from && row.to === kept.to)), kept]
    .sort((a, b) => compareGameDates(a.to, b.to))
    .slice(-RECAPS_KEPT);
  return { ...s, recaps };
};

// The recap of the period from `from` to `to`, else null.
export const recapFor = (schedule, from, to) => normalizeSchedule(schedule).recaps.find((row) => row.from === from && row.to === to) || null;

// The card's title: "Your day", "Your week", "Your fortnight", "Your month", "Your year", else "Your N days".
export const recapTitle = (days) => (days <= 1 ? "Your day" : days < 6 ? `Your ${days} days` : days <= 8 ? "Your week" : days <= 16 ? "Your fortnight" : days <= 35 ? "Your month" : days >= 364 && days <= 367 ? "Your year" : `Your ${days.toLocaleString("en-GB")} days`);

// How his Fortune moved over the 30 days to `date`, by the ledger; or since a longer skip that ended in them began, whose lines all stand on
// its last day: a year's money stood there as "this month" (BUGS.md B-578). { moved, since: the day, or "" for a month }
export const monthMove = (ledger, date, skip = null) => {
  const month = addGameDays(date, -30);
  if (!month) return { moved: 0, since: "" };
  const since = skip?.from && skip?.to && diffGameDays(month, skip.to) > 0 && diffGameDays(skip.from, skip.to) > 31 ? skip.from : "", from = since || month;
  return { since, moved: ledger.filter((line) => line.date && diffGameDays(from, line.date) > 0 && diffGameDays(line.date, date) >= 0).reduce((sum, line) => sum + (Number(line.amount) || 0), 0) };
};
