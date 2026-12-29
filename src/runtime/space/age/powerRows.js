/*! Open Historia — the great peoples as powers: who holds what as it begins, and what a region gives © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A power lives by itself, whether or not anybody of the Earth has met it (powers.js). Here is what each begins with and what it is good at: one row each. Whoever
// is added here makes, trades, votes and fights like the others, and nothing else has to know its name.
//
//   parts    whose warships and regions are counted apart: the houses of the Hurn, and one part for whoever has no houses. [{ id, regions }], the first with their home
//   good     how much more or less they make of each of the goods than a people that is good at nothing
//   keeps    how many warships each region of theirs keeps when it wants for nothing
//   most     how many regions they spread to by themselves
//   way      how they decide (rule.js): "council" votes on it, "oaths" leaves it to whoever has the throne
//   warns    what they must think of somebody, at the most, before they go to war with them
//   begins   whether they ever go to war for something they never had; where not, only for what was taken from them
//
// The regions are those nearest their home, given out one after the other in the order below, so the map is the same in every game. Nothing is told to the AI. Pure.
import { besideRegion, REGIONS } from "./galaxyShape.js";
import { GREAT_HOMES, homeOf } from "./homes.js";
import { regionOfStar, starOf } from "./stars.js";
import { throwOf } from "./rule.js";

export const FAR_GOODS = Object.freeze(["people", "building", "ships"]);
export const GOOD_NAMES = Object.freeze({ people: "Food", building: "Metal", ships: "Fuel" });
const power = (row) => Object.freeze({ ...row, good: Object.freeze(row.good), parts: Object.freeze(row.parts.map(Object.freeze)) });
export const POWER_ROWS = Object.freeze({
  hurn: power({ name: "The Hurn", in: "the Hurn", way: "oaths", warns: 30, begins: true, keeps: 7, most: 20, good: { people: 0.86, building: 1.35, ships: 1.1 }, starts: { liss: 44 },
    parts: [{ id: "dhorn", regions: 4 }, { id: "varr", regions: 4 }, { id: "ovrane", regions: 2 }, { id: "keld", regions: 2 }, { id: "durrow", regions: 2 }] }),
  liss: power({ name: "The Liss", in: "the Liss", way: "council", warns: 30, begins: false, keeps: 10, most: 16, good: { people: 1.35, building: 0.88, ships: 1.1 }, starts: { hurn: 48 },
    parts: [{ id: "liss", regions: 10 }] }),
});
export const POWER_IDS = Object.freeze(Object.keys(POWER_ROWS));

const at = (n) => REGIONS[n - 1];
/** How many regions apart two are: 1 for those side by side. */
export const regionsApart = (a, b) => { const p = at(a), q = at(b), x = p.column - q.column, y = p.row - q.row; return (Math.abs(x) + Math.abs(y) + Math.abs(x + y)) / 2; };
export const besides = (n) => besideRegion(at(n)).map((one) => one.n);
export const homeRegion = (id) => regionOfStar(starOf(homeOf(id)));
// Nobody spreads into the Sun's own region, or one with the home of a great people. (Worked out when it is first asked for: homes.js may still be on its way in while this file is read.)
let closed = null;
export const closedRegions = () => (closed ||= Object.freeze(new Set([REGIONS.find(({ column, row }) => column === 0 && row === 0).n, ...Object.keys(GREAT_HOMES).map((place) => regionOfStar(starOf(place)))])));

/** How much a region gives of each of the goods, 1 as the middling one: every region is rich in one of them, fair at one, and poor in one. Always the same. */
const RICH = [1.7, 1, 0.5], given = new Map();
export const richesOf = (n) => {
  if (!given.has(n)) { const first = Math.floor(throwOf("region", n, "rich") * 3), turn = throwOf("region", n, "poor") < 0.5 ? 1 : 2, order = [first, (first + turn) % 3, (first + 2 * turn) % 3]; given.set(n, Object.freeze(Object.fromEntries(order.map((good, place) => [FAR_GOODS[good], RICH[place]])))); }
  return given.get(n);
};
export const richIn = (n) => FAR_GOODS.find((good) => richesOf(n)[good] === RICH[0]);

let opening = null;
/** Who holds what as it begins: { hurn: { dhorn: [regions], … }, … }. */
export const beginsWith = () => {
  if (opening) return opening; const taken = new Set(closedRegions()), all = {};
  for (const [id, { parts }] of Object.entries(POWER_ROWS)) {
    const home = homeRegion(id), near = REGIONS.map(({ n }) => n).filter((n) => n === home || !taken.has(n)).sort((a, b) => regionsApart(home, a) - regionsApart(home, b) || a - b); all[id] = {};
    // (Each part takes the nearest that is left, and then what lies nearest to that: so a house is one piece of the map.)
    for (const part of parts) { const its = []; while (its.length < part.regions) { const next = !its.length ? near.find((n) => !its.includes(n) && !Object.values(all[id]).flat().includes(n)) : near.filter((n) => !its.includes(n) && !Object.values(all[id]).flat().includes(n)).sort((a, b) => regionsApart(its[0], a) - regionsApart(its[0], b) || regionsApart(home, a) - regionsApart(home, b) || a - b)[0]; its.push(next); taken.add(next); } all[id][part.id] = Object.freeze(its); }
    Object.freeze(all[id]);
  }
  return (opening = Object.freeze(all));
};
