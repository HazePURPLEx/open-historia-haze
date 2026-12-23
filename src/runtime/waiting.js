/*! Open Historia — what waits for his answer © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "At most two things a month wait for your answer" (docs/integration/THE-PLAN.md, "Your first sixty days" and "Shared pieces: the
// count of two"; HazePURPLEx said yes to it, 2026-12-22). One count for every system: a request somebody brings him, a decision
// in office, a contract or a loan offered, a crisis. Each is a function in SOURCES, (world, { date }) => [{ id, what }], which
// says what of its own counts this month: what is open, and what it has already brought him in the last thirty days. Before a
// system brings him another it asks roomToAsk; one over is told as news that wants nothing of him. Never a limit on what HE does.
//
// Pure.
import { PART_NAMES } from "./countryTold.js";
import { crisesOf } from "./countrySums.js";

export const ASKS_A_MONTH = 2;
// (A crisis and all it brings are one thing, however many parts of a country are in it.)
const crisis = (world) => (Array.isArray(world?.countrySums) ? world.countrySums : []).flatMap(({ country }) => {
  const parts = crisesOf(world, country);
  return parts.length ? [{ id: `crisis:${country}`, what: `${country}: ${parts.map((part) => PART_NAMES[part]).join(", ")}` }] : [];
});
const SOURCES = [crisis];

export const waitingFor = (world, { date = "" } = {}) => {
  const seen = new Set();
  return SOURCES.flatMap((source) => source(world, { date })).filter((one) => one?.id && !seen.has(one.id) && seen.add(one.id));
};
export const roomToAsk = (world, { date = "" } = {}) => Math.max(0, ASKS_A_MONTH - waitingFor(world, { date }).length);
