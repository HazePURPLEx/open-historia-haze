/*! Open Historia — what a country's card on the Net says © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Read from the very sums a press then goes by (runtime/net/program.js), so what a button says is what it does. Pure.
import { formatGameDateReadable } from "../../runtime/gameDates.js";
import { BUSY, SYSTEMS } from "../../runtime/net/numbers.js";
import { daysFor, defenceOf, netOn, noticeFor, serversOf } from "../../runtime/net/program.js";
import { netView } from "../../runtime/net/view.js";
import { intelligenceBand } from "../AI/standingContext.js";

const DEFENCES = { weak: "Weak defences", ordinary: "Ordinary defences", capable: "Strong defences", formidable: "Formidable defences" };
const NONE = Object.freeze({ held: {}, coming: [], notice: 0, caught: null });
// (Something small is never said to be nothing.)
const whole = (value) => (value > 0 ? Math.max(1, Math.round(value)) : 0);
// (The year only where it is another one.)
export const daySaid = (day, today) => formatGameDateReadable(day, day.slice(0, 4) === today.slice(0, 4) ? "D MMMM" : "D MMMM YYYY");

// { defences, notice, allHis, days, rows: [{ system, his, coming: null or { done, share } }], one, rest }
//   days   to break into one of its systems, or into several at once; null with none of his AIs on the Net
//   one    what the next system alone takes, and `rest` all he hasn't got there: { systems, servers, notice, missing }, `missing` the servers he is short of
export const countrySaid = (world, date, { country, neighbours = [] }) => {
  const now = { ...world, net: netOn(world, date).net }, there = netView(world, date).countries.get(country) || NONE, { free } = serversOf(now);
  const rows = SYSTEMS.map((system) => ({ system, his: Object.hasOwn(there.held, system), coming: there.coming.find((each) => each.system === system) || null }));
  const left = rows.filter((row) => !row.his && !row.coming).map((row) => row.system);
  const into = (systems) => { const servers = systems.length * BUSY.coming; return { systems, servers, notice: whole(noticeFor(now, country, "breakIn", systems.length)), missing: Math.max(0, servers - free) }; };
  return { defences: DEFENCES[intelligenceBand(defenceOf(now, country))], notice: Math.floor(there.notice), allHis: rows.every((row) => row.his), days: daysFor(now, country, neighbours), rows, one: into(left.slice(0, 1)), rest: into(left) };
};
