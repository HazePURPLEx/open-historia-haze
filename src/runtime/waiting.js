/*! Open Historia — what waits for his answer © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "At most two things a month wait for your answer" (docs/integration/THE-PLAN.md, "Your first sixty days" and "Shared pieces: the
// count of two"; HazePURPLEx said yes to it, 2026-12-22). One count for every system: a request somebody brings him, a decision
// in office, a contract or a loan offered, a crisis. Each is a function in SOURCES, (world, { date }) => [{ id, what }], which
// says what of its own counts this month: what is open, and what it has already brought him in the last thirty days. Before a
// system brings him another it asks roomToAsk; one over is told as news that wants nothing of him. Never a limit on what HE does.
//
// Pure.
import { PART_NAMES, isHome } from "./countryTold.js";
import { crisesOf } from "./countrySums.js";
import { diffGameDays } from "./gameDates.js";
import { spaceWaiting } from "./space/age/programmes.js";
import { choicesWaiting } from "./space/age/waits.js";
import { ruleNumber } from "./rules/numbers.js";
import { askedLately } from "./wants.js";

// (A crisis and all it brings are one thing, however many parts of a country are in it.)
const crisis = (world) => (Array.isArray(world?.countrySums) ? world.countrySums : []).filter(({ country }) => isHome(world, country)).flatMap(({ country }) => {
  const parts = crisesOf(world, country);
  return parts.length ? [{ id: `crisis:${country}`, what: `${country}: ${parts.map((part) => PART_NAMES[part]).join(", ")}` }] : [];
});
// Somebody in his life who came to him for help with what they want (wants.js).
const people = (world, { date }) => askedLately(world?.circle?.people, date).map((person) => ({ id: `person:${person.id}`, what: `${person.name}: ${person.wants || "wants your help"}` }));
// Whom one of his web would introduce him to (webWorks.js): each for its month, as somebody's want is, met or not.
const brought = (world, { date }) => (Array.isArray(world?.web?.brought) ? world.web.brought : []).filter((one) => { const gone = one?.date && date ? diffGameDays(one.date, date) : null; return gone !== null && gone >= 0 && gone < 30; }).map((one) => ({ id: `web:${one.id}`, what: "Somebody a woman of yours would introduce you to" }));
// (And what a country asks of him in space, and what he is to decide up there: space/age/programmes.js and waits.js.)
const space = (world, at) => [...spaceWaiting(world, at), ...choicesWaiting(world, at)];
const SOURCES = [crisis, people, brought, space];

export const waitingFor = (world, { date = "" } = {}) => {
  const seen = new Set();
  return SOURCES.flatMap((source) => source(world, { date })).filter((one) => one?.id && !seen.has(one.id) && seen.add(one.id));
};
export const roomToAsk = (world, { date = "" } = {}) => Math.max(0, ruleNumber(world, "n-asks") - waitingFor(world, { date }).length);
// The same over a whole skip: two for each month in it, less what already waits as it begins.
export const roomIn = (world, { from = "", to = "" } = {}) => Math.max(0, ruleNumber(world, "n-asks") * Math.max(1, Math.round((diffGameDays(from, to) || 0) / 30)) - waitingFor(world, { date: from }).length);
