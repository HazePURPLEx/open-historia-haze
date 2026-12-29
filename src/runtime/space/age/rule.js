/*! Open Historia — how a people out there is ruled © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One system for every government that isn't of the Earth. It knows ways of deciding and no people by name: who has a voice, what each voice weighs and what moves it is
// data of each people's own (councilLiss.js, throneHurn.js), and any scenario's people can have some.
//
//   council   voices with one vote each. He asks, they answer some days later, and a yes takes so many votes
//   oaths     voices that weigh as much as their warships. A ruler stands while more than so much of all of it stands by them. Where it doesn't, a rival says so ahead,
//             and on that day the two meet; unless enough of them stand by the ruler again by then
//
// Kept in the people's row of the one record (others.js), and only what can't be worked out:
//
//   rule   { who, since, side, marks, ships, settled, claim, fell, asked, no }
//      who, since   the voice whose head rules now, and since when. Left out: whoever ruled when they were met
//      side         whom he backs: "throne", or a voice whose head wants it
//      marks        [{ voice, kind, worth, on, till }]: what moved one voice, as marks do in others.js
//      ships        { <voice>: warships it was given }
//      settled      [year]: the quarrels he ended, by the year in which they began
//      claim        { by, on, due }: who wants the throne, and the day it is fought for
//      fell         [{ who, on, his }]: who had it before. `his`: that he backed the other one
//      asked        { what, on, due }: what a council is thinking about          no   { <what>: the day it said no }
//
// How a voice leans is never kept: it is the sum of its reasons on the day, each shown to him with its number. What moves by itself moves once a year from the first year
// of all (o-young-year), by dice that are the same each time, so a year in one skip and in 365 is the same. Nothing is told to the AI. Pure.
import { sameDice } from "./galaxyShape.js";
import { monthsOn, otherBy, withOther } from "./others.js";

const NONE = Object.freeze([]), NOTHING = Object.freeze({}), list = (value) => (Array.isArray(value) ? value : NONE);
export const THRONE = "throne";
export const ruleOf = (world, id) => otherBy(world, id)?.rule || NOTHING;
/** The world with some of it changed; what is given as undefined is left out. */
export const withRule = (world, id, change) => withOther(world, id, ({ rule }) => ({ rule: Object.fromEntries(Object.entries({ ...rule, ...change(rule || NOTHING) }).filter(([, value]) => value !== undefined)) }));

// --- A voice ---------------------------------------------------------------------------------------------------------------------------------------------------
const counts = (one, date) => one.on <= date && (!one.till || one.till > date);
/** What moved a voice and counts on a day: [{ kind, worth, till }], those of one kind together. */
export const marksOf = (world, id, voice, date) => {
  const sums = new Map(); for (const one of list(ruleOf(world, id).marks)) if (one.voice === voice && counts(one, date)) { const had = sums.get(one.kind); sums.set(one.kind, { kind: one.kind, worth: (had?.worth || 0) + one.worth, till: [had?.till, one.till].filter(Boolean).sort().at(-1) || "" }); }
  return [...sums.values()];
};
export const withVoiceMark = (world, id, voice, kind, worth, date, months) => (worth && months ? withRule(world, id, ({ marks }) => ({ marks: [...list(marks).filter((one) => !one.till || one.till > date), { voice, kind, worth, on: date, till: monthsOn(date, months) }] })) : world);
/** Reasons added up: { lean (0 to 100), reasons }. */
export const leanOf = (all) => { const reasons = all.filter(({ worth }) => worth); return { lean: Math.max(0, Math.min(100, Math.round(reasons.reduce((sum, { worth }) => sum + worth, 0)))), reasons }; };

// --- Years ---------------------------------------------------------------------------------------------------------------------------------------------------------
/** The day `n` years after another, and how many whole years have gone by since one. */
export const yearDay = (from, n) => monthsOn(from, 12 * n);
export const yearsBy = (met, date) => { let n = Math.max(0, Number(date.slice(0, 4)) - Number(met.slice(0, 4)) + 1); while (n > 0 && yearDay(met, n) > date) n -= 1; return n; };
/** 0 to 1, always the same for the same words. */
export const throwOf = (...words) => { let seed = 2166136261; for (const sign of words.join("|")) seed = Math.imul(seed ^ sign.charCodeAt(0), 16777619); return sameDice(seed)(); };

// --- A council ---------------------------------------------------------------------------------------------------------------------------------------------------------
/** How a vote stands: `voices` as [{ …, lean }]. { voices: [{ …, yes }], yes, takes, passes }. */
export const votesOf = (voices, { from, takes }) => { const all = voices.map((one) => ({ ...one, yes: one.lean >= from })), yes = all.filter((one) => one.yes).length; return { voices: all, yes, takes, passes: yes >= takes }; };

// --- Oaths ---------------------------------------------------------------------------------------------------------------------------------------------------------------
/** Whether a throne stands: `voices` as [{ …, lean, weight }], `mine`: his own warships, which count for the side he backs. { voices: [{ …, stands }], by, all, holds }. */
export const throneOf = (voices, { from, half, side = "", mine = 0 }) => {
  const all = voices.map((one) => ({ ...one, stands: one.lean >= from })), lent = side ? mine : 0, by = all.reduce((sum, one) => sum + (one.stands ? one.weight : 0), side === THRONE ? lent : 0), whole = all.reduce((sum, one) => sum + one.weight, lent);
  return { voices: all, by, all: whole, holds: half === null || by * 100 > whole * half };
};
/** Who of those that don't stand by the throne would take it: the one he backs, or whoever is furthest from it. Only one whose head can be seen, and doesn't have it. */
export const rivalOf = ({ voices }, who, side) => { const free = voices.filter((one) => !one.stands && one.head && one.id !== who); return free.find((one) => one.id === side) || [...free].sort((a, b) => a.lean - b.lean)[0] || null; };
