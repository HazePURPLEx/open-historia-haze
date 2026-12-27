/*! Open Historia — what a country's card on the Net says © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Read from the very sums a press then goes by (runtime/net/program.js), so what a button says is what it does. Pure.
import { BUSY, SYSTEMS, USES } from "../../runtime/net/numbers.js";
import { daysFor, defenceOf, leadsIt, netOn, noticeFor, seesFromAbove, serversOf, siphonsAdd } from "../../runtime/net/program.js";
import { netView } from "../../runtime/net/view.js";
import { intelligenceBand } from "../AI/standingContext.js";

const DEFENCES = { weak: "Weak defences", ordinary: "Ordinary defences", capable: "Strong defences", formidable: "Formidable defences" };
const NONE = Object.freeze({ held: {}, at: {}, coming: [], notice: 0, caught: null });
// (Something small is never said to be nothing.)
const whole = (value) => (value > 0 ? Math.max(1, Math.round(value)) : 0);

// What there is to say where a country has caught him: { country, system, on, how, his, free, missing }, or null. `how`: "" till he answers, "hold" or "quiet";
// `his`: that system is his already, and not one he is breaking into; `missing`: the servers he is short of to hold it.
const caughtIn = (now, country, there) => {
  if (!there.caught) return null;
  const { free } = serversOf(now);
  return { country, ...there.caught, his: Object.hasOwn(there.held, there.caught.system), missing: Math.max(0, BUSY.holding - free) };
};
// Every country that is after him, whichever takes something back first at the top: for the first card.
export const caughtSaid = (world, date) => {
  const now = { ...world, net: netOn(world, date).net };
  return [...netView(world, date).countries].map(([country, there]) => caughtIn(now, country, there)).filter(Boolean).sort((a, b) => Boolean(a.how) - Boolean(b.how) || (a.on < b.on ? -1 : a.on > b.on ? 1 : 0));
};

// { caught, leads, defences, notice, allHis, days, above, would, rows: [{ system, his, use, coming: null or { done, share }, at, adds }], one, rest, whole }
//   leads  he leads it, so it never catches him
//   days   to break into one of its systems, or into several at once; null with none of his AIs on the Net
//   above  a satellite of his is up, and halves them; `would`, the days they would be with one, null where they are that already
//   one    what the next system alone takes, and `rest` all he hasn't got there: { systems, servers, notice, missing }, `missing` the servers he is short of
//   use    what one that is his is put to, "" for nothing; `at`, the names it is pointed at, and `adds`, the Notice each other use of it would add: { control, siphon, chaos }, a siphon's by the month
//   whole  the same for all six at once, null for a use all of them are put to already; and null altogether till all six are his
export const countrySaid = (world, date, { country, neighbours = [], player = "" }) => {
  const now = { ...world, net: netOn(world, date).net }, there = netView(world, date).countries.get(country) || NONE, { free } = serversOf(now);
  const rows = SYSTEMS.map((system) => ({ system, his: Object.hasOwn(there.held, system), use: there.held[system] || "", coming: there.coming.find((each) => each.system === system) || null }));
  // (Only what isn't put to it already adds anything: program.js withUse.)
  const adds = (systems) => Object.fromEntries(USES.map((use) => { const moved = systems.filter((system) => there.held[system] !== use); return [use, moved.length ? whole(use === "siphon" ? siphonsAdd(now, country, moved) : noticeFor(now, country, use, moved.length)) : null]; }));
  const allHis = rows.every((row) => row.his);
  const left = rows.filter((row) => !row.his && !row.coming).map((row) => row.system);
  const into = (systems) => { const servers = systems.length * BUSY.coming; return { systems, servers, notice: whole(noticeFor(now, country, "breakIn", systems.length)), missing: Math.max(0, servers - free) }; };
  const above = seesFromAbove(now), days = daysFor(now, country, neighbours);
  return { caught: caughtIn(now, country, there), leads: leadsIt(now, player, country), defences: DEFENCES[intelligenceBand(defenceOf(now, country))], notice: Math.floor(there.notice), allHis, days, above, would: above || days === null ? null : daysFor(now, country, neighbours, true), rows: rows.map((row) => (row.his ? { ...row, at: there.at[row.system] || [], adds: adds([row.system]) } : row)), whole: allHis ? adds(SYSTEMS) : null, one: into(left.slice(0, 1)), rest: into(left) };
};
