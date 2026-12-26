/*! Open Historia — what his systems do, day by day © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The one place in a skip where control, siphon and chaos take effect. Each system has a file of its own, and is listed in WORKS with what it does by
// the day, all of it optional. A row is what runs: { country, system, use, at }, `country` by its present name and `at` the names it is pointed at.
//
//   pays(world, row)      what it brings him a day, in whole pounds. `paysFor(countries)`: its line in "Money in and out", one for all of them
//   lowers(world, row)    what it takes off the country's numbers while it runs: { "<part>": points }. Left out, it is numbers.js LOWERS
//
// The money is paid by settleUses, right after settleNet (gameplay.js). The numbers are the country's own (countrySums.js): what he does there is
// asked for each day it is counted, as a contract with its government is, so nothing is added up skip by skip and it ends the day he ends it.
//
// In a skip nothing of his begins, and only what a country takes back ends. Nothing here is told to the AI. Pure.
import { withMoneyIn } from "../character.js";
import { countryNow } from "../countryNow.js";
import { diffGameDays, isGameDate } from "../gameDates.js";
import { banks } from "./banks.js";
import { fold, normalizeNet } from "./kept.js";
import { news } from "./news.js";
import { LOWERS } from "./numbers.js";
import { netOn } from "./program.js";

const WORKS = {
  banks,
  news,
};

// What runs, by the record as it stands.
export const running = (world) => normalizeNet(world?.net).countries.flatMap((one) => {
  const used = Object.entries(one.held).filter(([, use]) => use), country = used.length ? countryNow(world, one.name) : "";
  return country ? used.map(([system, use]) => ({ country, system, use, at: one.at?.[system] || [] })) : [];
});

// The countries where one of its systems is put to a use.
export const usedIn = (world, system, use) => (world?.net ? running(world).filter((row) => row.system === system && row.use === use).map((row) => row.country) : []);

// --- A country's numbers --------------------------------------------------------------------------------------------------------------------
const lowersOf = (world, row) => WORKS[row.system]?.lowers?.(world, row) ?? LOWERS[row.system]?.[row.use] ?? {};
const lowered = (world, country = "") => running(world).filter((row) => !country || fold(row.country) === fold(country)).flatMap((row) => Object.entries(lowersOf(world, row)).filter(([, by]) => by).map(([part, by]) => ({ country: row.country, part, by })));
// Those he does something to, and what: { "<part>": points }, below nothing.
export const netCountries = (world) => (world?.net ? [...new Set(lowered(world).map((one) => one.country))] : []);
export const netParts = (world, country) => (world?.net ? lowered(world, country).reduce((parts, { part, by }) => ({ ...parts, [part]: (parts[part] || 0) - by }), {}) : {});

// The record on each day of a skip, for what goes through them one at a time (countryDays.js): `world` as the skip found it. null where nothing runs.
export const netDays = (world, from, to) => {
  if (!world?.net || !running(world).length || !isGameDate(from) || !isGameDate(to)) return null;
  const { net } = netOn(world, from), taken = netOn({ ...world, net }, to, { unseen: true }).happened.filter((row) => row.what === "taken"), steps = [{ date: from, net }];
  for (const { date, country, system } of taken) {
    const last = steps.at(-1).net, countries = last.countries.map((one) => (fold(countryNow(world, one.name)) === fold(country) ? { ...one, held: Object.fromEntries(Object.entries(one.held).filter(([key]) => key !== system)) } : one));
    steps.push({ date, net: { ...last, countries } });
  }
  return (date) => steps.findLast((step) => diffGameDays(step.date, date) >= 0)?.net || net;
};

// --- What it brings him ---------------------------------------------------------------------------------------------------------------------
// A skip's: { world, paid: [{ system, amount, text }] }. `before`: the world as the skip found it, and `happened` what settleNet says happened in it.
// (A system they took back on a day still paid for that day, as its Notice was counted.)
export const settleUses = (world, player, from, to, { before = world, happened = [] } = {}) => {
  if (!before?.net || !isGameDate(from) || !isGameDate(to) || !(diffGameDays(from, to) > 0)) return { world, paid: [] };
  const rows = running({ ...before, net: netOn(before, from).net }), paid = [];
  for (const [system, { pays, paysFor }] of Object.entries(WORKS)) {
    const sources = rows.filter((row) => pays && row.system === system).map((row) => {
      const end = happened.find((one) => one.what === "taken" && one.system === system && fold(one.country) === fold(row.country))?.date || to;
      return { country: row.country, amount: pays(before, row) * diffGameDays(from, end) };
    }).filter((one) => one.amount > 0);
    if (sources.length) paid.push({ system, amount: sources.reduce((sum, one) => sum + one.amount, 0), text: paysFor(sources.map((one) => one.country)) });
  }
  return { world: paid.reduce((next, { amount, text }) => withMoneyIn(next, player, { amount, text, date: to }).world, world), paid };
};
