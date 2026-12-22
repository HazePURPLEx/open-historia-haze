/*! Open Historia — a skip's days, one at a time © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The one loop of the rise to power (docs/integration/THE-PLAN.md; HazePURPLEx said yes to it, 2026-12-22): what the game works
// out in a skip by itself, a day at a time and in this order, so each thing reads the others as they stand that day and the
// same time cut into other skips comes to the same:
//
//   business on the 1st (B-49, to join) · wars (to join) · the country's numbers (countrySums.js) · votes due (votes.js)
//
// `given`: what the skip's answer and his Actions did, each on its own day: { pushes, stats, told }. `told`: results the AI was
// already given as facts, which stay as they were told unless a line of his Action names that very vote. One before the first
// day counts from it, and one with no day, or past the last, on the last.
//
// It is run once before the story is asked for, to have the facts, and again with what the story did. Pure, and no chance in it:
// the finish of a skip and its saving both run it and get the same.
//
// A system joins with a step of its own, from its own file: (state, { date, from, to, beats, given }) → state, where state is
// { world, events, settled, notes } and `given` is that day's.
import { addGameDays, compareGameDates, diffGameDays, isGameDate } from "./gameDates.js";
import { statsDay } from "./countrySums.js";
import { votesBegun, votesDay } from "./votes.js";

const STEPS = [statsDay, votesDay];
const BY_DAY = ["pushes", "stats"];
const list = (value) => (Array.isArray(value) ? value : []);

export const runDays = (world, { from = "", to = "", beats = [], given = {} } = {}) => {
  let state = { world, events: [], settled: [], notes: [] };
  const days = isGameDate(from) && isGameDate(to) ? diffGameDays(from, to) : null;
  if (days === null || days < 0) return state;
  state = votesBegun(state, { from, beats });
  const dayOf = (row) => (!isGameDate(row?.date) || compareGameDates(row.date, to) > 0 ? to : compareGameDates(row.date, from) < 0 ? from : row.date);
  const due = new Map();
  for (const part of BY_DAY) for (const row of list(given[part])) {
    const date = dayOf(row);
    if (!due.has(date)) due.set(date, { pushes: [], stats: [] });
    due.get(date)[part].push({ ...row, date });
  }
  for (let n = 0; n <= days; n += 1) {
    const date = n ? addGameDays(from, n) : from;
    const today = { date, from, to, beats, given: { pushes: [], stats: [], ...due.get(date), told: list(given.told), named: list(given.pushes) } };
    for (const step of STEPS) state = step(state, today);
  }
  return state;
};
