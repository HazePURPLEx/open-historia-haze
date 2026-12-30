/*! Open Historia — what is in the ship somebody flies themselves © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `age.pilot.hold`: [{ key, many, paid, from, job, hot }]
//   key    a line of lines.js, a rare good, or something of the black market by its id        many   loads
//   paid   pounds given for all of it        credits   the same in credits, from a market        from   the place it came aboard        job   the job it is carried for        hot   whose it was, when stolen
//
// How much goes in is a number of the Rules & AI page (`n-hold`); deleted, there is no most. Beaten in a fight, or caught with what is banned, this is all that is
// lost: never the ship. Jobs fill it now, and trade can later. Nothing here is told to the AI. Pure.
import { ruleHolds, ruleNumber } from "../../rules/numbers.js";
import { ageOf, withAge } from "./record.js";

const NONE = Object.freeze([]);
export const holdOf = (world) => { const all = ageOf(world).pilot?.hold; return Array.isArray(all) ? all.filter((one) => one?.key && one.many > 0) : NONE; };
export const holdUsed = (world) => holdOf(world).reduce((sum, { many }) => sum + many, 0);
export const holdRoom = (world) => (ruleHolds(world, "n-hold") ? Math.max(0, ruleNumber(world, "n-hold") - holdUsed(world)) : Infinity);
const put = (world, hold) => withAge(world, ({ pilot }) => { const { hold: _was, ...rest } = pilot || {}; return { pilot: hold.length ? { ...rest, hold } : Object.keys(rest).length ? rest : null }; });
const alike = (a, b) => ["key", "from", "job", "hot"].every((part) => (a[part] || "") === (b[part] || ""));

/** Loads come aboard: { world } or { world, problem }. */
export const withLoaded = (world, row) => {
  const many = Math.max(0, Number(row.many) || 0), room = holdRoom(world); if (!many) return { world };
  if (many > room) return { world, problem: `Your ship has room for ${room} more loads, and this is ${many}.` };
  const all = holdOf(world), had = all.find((one) => alike(one, row));
  return { world: put(world, had ? all.map((one) => (one === had ? { ...one, many: one.many + many, ...(one.paid || row.paid ? { paid: (one.paid || 0) + (row.paid || 0) } : {}), ...(one.credits || row.credits ? { credits: (one.credits || 0) + (row.credits || 0) } : {}) } : one)) : [...all, { ...row, many }]) };
};
/** Loads that match go: { world, many }, how many went. `most`: no more than that. */
export const withUnloaded = (world, fits, most = Infinity) => {
  let left = most; const hold = holdOf(world).flatMap((one) => { if (!fits(one) || left <= 0) return [one]; const goes = Math.min(one.many, left); left -= goes; return one.many > goes ? [{ ...one, many: one.many - goes, ...(one.paid ? { paid: Math.round((one.paid * (one.many - goes)) / one.many) } : {}), ...(one.credits ? { credits: Math.round((one.credits * (one.many - goes)) / one.many) } : {}) }] : []; });
  const many = holdUsed(world) - hold.reduce((sum, one) => sum + one.many, 0); return { world: many ? put(world, hold) : world, many };
};
/** All of it is lost: beaten in a fight. */
export const withHoldLost = (world) => withUnloaded(world, () => true).world;
/** The player throws a row of loads out: { world } or { world, problem }. What is carried for a job goes by giving the job back (jobs.js withJobLeft). */
export const withThrownOut = (world, row) => { const { world: next, many } = withUnloaded(world, (one) => !one.job && !row.job && alike(one, row)); return many ? { world: next } : { world, problem: "You have none of it with you." }; };
