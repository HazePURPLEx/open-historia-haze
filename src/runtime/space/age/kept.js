/*! Open Historia — sums of the space age that are kept while what they go by stays the same © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Over ten years a ship lands on most days, and a day on which only a ship moved changes nothing of what sixty colonies earn or a district costs. So those sums are
// kept, one of each, till something they go by is another: the parts of the record are never changed in place (record.js), so the same part is the same thing.
// What a sum goes by has to be named in full: kept.test.js works each out afresh beside it, on every day of some years with everything in them. Pure.
import { normalizeSpace } from "../atWork.js";
import { ageOf } from "./record.js";
import { worksSaid } from "./workDone.js";

// For the test alone: `checkKept(told)` and each time one that was kept is used, told(name, it, fresh) is asked, `fresh()` working it out anew; until it is called again with nothing.
let told = null;
export const checkKept = (ask = null) => { told = ask; };
export const asKept = (name, of, fresh) => { told?.(name, of, fresh); return of; };

// `by(world, date)`: a list of all it goes by, whose same members are the same things.
export const keptBy = (name, by, make) => {
  let had = null, of = null;
  return (world, date) => {
    const now = by(world, date), same = now === had || (had && now.length === had.length && now.every((one, n) => one === had[n]));
    had = now; if (same) return asKept(name, of, () => make(world, date));
    return (of = make(world, date));
  };
};

// The days on which something that was begun or found before counts from: sorted, each once. How many of them have come says whether a day is another to a sum.
const list = (value) => (Array.isArray(value) ? value : []), object = (value) => value || {};
const daysOf = (make) => { const kept = new WeakMap(); return (part) => { if (!part || typeof part !== "object") return []; if (!kept.has(part)) kept.set(part, [...new Set(make(part).filter(Boolean))].sort()); return kept.get(part); }; };
const come = (days, date) => { let low = 0, high = days.length; while (low < high) { const mid = (low + high) >> 1; if (days[mid] <= date) low = mid + 1; else high = mid; } return low; };
// (A colony at a time: on most days only one of them is another.)
const colonyDays = daysOf((one) => [one.since, ...list(one.plots).map(({ on }) => on), ...list(one.lands).map(({ on }) => on)]), comeOf = (colonies, date) => colonies.reduce((sum, one) => sum + come(colonyDays(one), date), 0), gateDays = daysOf((stars) => Object.values(stars).map((one) => one?.gate));
const rowDays = daysOf((rows) => rows.flatMap((one) => [one.on, one.strike])), begunDays = daysOf((regions) => Object.values(regions).map((one) => one?.begun)), stepDays = daysOf((steps) => Object.values(steps).map((one) => one?.on)), dated = daysOf((rows) => rows.map((one) => one?.date));

// What his finds are by a day, and which of the great works stand: gains.js adds up both.
export const byFinds = (world, date) => { const { found, steps } = object(world?.hisSpace?.age?.tree), science = world?.science; return [found, steps, science, come(rowDays(found), date), come(stepDays(steps), date), come(dated(science?.discoveries), date), worksSaid(world, date)]; };
// All that a colony's money, needs and goods go by, but for his ships and how green its world is (economy.js greenSaid: such a world is another every day). (Asked for each fleet of a day: the same list for the same world and day.)
let last = { world: null, date: "", of: null };
export const byColonies = (world, date) => { if (last.world !== world || last.date !== date) last = { world, date, of: colonyThings(world, date) }; return last.of; };
const colonyThings = (world, date) => {
  const age = ageOf(world), { bases } = normalizeSpace(world?.hisSpace);
  return [age.colonies, age.goods, age.posts, age.factions, age.stars, age.regions, age.routes, age.vault, world?.circle, world?.builtInRules, bases, ...byFinds(world, date), date.slice(0, 7),
    comeOf(age.colonies, date), come(gateDays(age.stars), date), come(rowDays(age.factions), date), come(begunDays(age.regions), date), come(rowDays(age.routes), date)];
};
