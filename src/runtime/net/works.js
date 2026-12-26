/*! Open Historia — what his systems do, day by day © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The one place in a skip where control, siphon and chaos take effect. Each system has a file of its own, and is listed in WORKS with what it does by
// the day, all of it optional. A row is what runs, as running.js has it: { country, system, use, at }.
//
//   pays(world, row)      what it brings him a day, in whole pounds. `paysFor(countries)`: its line in "Money in and out", one for all of them
//   lowers(world, row)    what it takes off the country's numbers while it runs: { "<part>": points }. Left out, it is numbers.js LOWERS
//
// The money is paid by settleUses, right after settleNet (gameplay.js). The numbers are the country's own (countrySums.js): what he does there is
// asked for each day it is counted, as a contract with its government is, so nothing is added up skip by skip and it ends the day he ends it.
//
// What it does in a war, for his research and for his companies' costs is asked for where those are worked out: military.js, power.js.
//
// In a skip nothing of his begins but what an Action of his does (kept.js withNetOrders), and what a country takes back ends. Pure.
import { withMoneyIn } from "../character.js";
import { diffGameDays, isGameDate } from "../gameDates.js";
import { banks } from "./banks.js";
import { fold, normalizeNet } from "./kept.js";
import { news } from "./news.js";
import { LOWERS } from "./numbers.js";
import { power } from "./power.js";
import { netOn } from "./program.js";
import { running } from "./running.js";
export { running };

const WORKS = { banks, news, power };

// --- A country's numbers --------------------------------------------------------------------------------------------------------------------
const lowersOf = (world, row) => WORKS[row.system]?.lowers?.(world, row) ?? LOWERS[row.system]?.[row.use] ?? {};
const lowered = (world, country = "") => running(world).filter((row) => !country || fold(row.country) === fold(country)).flatMap((row) => Object.entries(lowersOf(world, row)).filter(([, by]) => by).map(([part, by]) => ({ country: row.country, part, by })));
// Those he does something to, and what: { "<part>": points }, below nothing.
export const netCountries = (world) => (world?.net ? [...new Set(lowered(world).map((one) => one.country))] : []);
export const netParts = (world, country) => (world?.net ? lowered(world, country).reduce((parts, { part, by }) => ({ ...parts, [part]: (parts[part] || 0) - by }), {}) : {});

// The record as it is from each day of a skip that something of his stops on, the skip's first before them: [{ date, net }]. `world` as the skip found it.
// null where nothing runs.
export const netSteps = (world, from, to) => {
  if (!world?.net || !(running(world).length || normalizeNet(world.net).orders) || !isGameDate(from) || !isGameDate(to)) return null;
  const { net } = netOn(world, from), { orders: _orders, ...first } = net, steps = [{ date: from, net: first }];
  netOn({ ...world, net }, to, { unseen: true, step: (next, date) => steps.push({ date, net: next }) });
  return steps;
};
// The same for any day of it, for what goes through them one at a time (countryDays.js, businessDays.js).
export const netDays = (world, from, to) => { const steps = netSteps(world, from, to); return steps && ((date) => (steps.findLast((step) => diffGameDays(step.date, date) >= 0) || steps[0]).net); };

// --- What it brings him ---------------------------------------------------------------------------------------------------------------------
// A skip's: { world, paid: [{ system, amount, text }] }. `before`: the world as the skip found it, with his Actions in it (kept.js withNetOrders).
// (A system they took back on a day still paid for that day, as its Notice was counted.)
export const settleUses = (world, player, from, to, { before = world } = {}) => {
  if (!before?.net || !isGameDate(from) || !isGameDate(to) || !(diffGameDays(from, to) > 0)) return { world, paid: [] };
  const steps = (netSteps(before, from, to) || []).map(({ date, net }, at, all) => ({ rows: running({ ...before, net }), days: diffGameDays(date, all[at + 1]?.date || to) })), paid = [];
  for (const [system, { pays, paysFor }] of Object.entries(WORKS)) {
    if (!pays) continue;
    const brought = new Map();
    for (const { rows, days } of steps) for (const row of rows) if (row.system === system) brought.set(row.country, (brought.get(row.country) || 0) + pays(before, row) * days);
    const sources = [...brought].filter(([, amount]) => amount > 0);
    if (sources.length) paid.push({ system, amount: sources.reduce((sum, [, amount]) => sum + amount, 0), text: paysFor(sources.map(([country]) => country)) });
  }
  return { world: paid.reduce((next, { amount, text }) => withMoneyIn(next, player, { amount, text, date: to }).world, world), paid };
};
