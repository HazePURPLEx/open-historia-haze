/*! Open Historia — the great peoples as powers: who holds what as it begins, and what a region gives © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A power lives by itself, whether or not anybody of the Earth has met it (powers.js). Here is what each begins with and what it is good at: one row each. Whoever
// is added here makes, trades, votes and fights like the others, and nothing else has to know its name.
//
//   parts    whose warships and regions are counted apart: the houses of the Hurn, and one part for whoever has no houses. [{ id, regions }], the first with their home
//   good     how much more or less they make of each of the goods than a people that is good at nothing
//   keeps    how many warships each region of theirs keeps when it wants for nothing
//   most     how many regions they spread to by themselves
//   way      how they decide (powerMinds.js answerOf): "council" votes on it, "oaths" leaves it to whoever has the throne, "own" asks their government (governments.js)
//   warns    what they must think of somebody, at the most, before they go to war with them
//   begins   whether they ever go to war for something they never had; where not, only for what was taken from them
//   without  goods they neither make nor need (machines eat nothing)
//   alone    they sell nothing, sign nothing and are asked nothing
//   front    whom they fight without an end: neither gains a region by it (powerWars.js)
//
// The regions are those nearest their home, given out one after the other in the order below, so the map is the same in every game. Nothing is told to the AI. Pure.
import { besideRegion, MIDDLE, REGIONS } from "./galaxyShape.js";
import { GREAT_HOMES, greatHomeOf } from "./greatHomes.js";
import { regionOfStar, starOf } from "./stars.js";
import { throwOf } from "./throws.js";

export const FAR_GOODS = Object.freeze(["people", "building", "ships"]);
export const GOOD_NAMES = Object.freeze({ people: "Food", building: "Metal", ships: "Fuel" });
const power = (row) => Object.freeze({ ...row, good: Object.freeze(row.good), parts: Object.freeze(row.parts.map(Object.freeze)) });
export const POWER_ROWS = Object.freeze({
  hurn: power({ name: "The Hurn", in: "the Hurn", way: "oaths", warns: 30, begins: true, keeps: 7, most: 20, good: { people: 0.86, building: 1.35, ships: 1.1 }, starts: { liss: 44, kessari: 50, green: 40, ordin: 44, velune: 42, naiun: 42 },
    parts: [{ id: "dhorn", regions: 4 }, { id: "varr", regions: 4 }, { id: "ovrane", regions: 2 }, { id: "keld", regions: 2 }, { id: "durrow", regions: 2 }] }),
  liss: power({ name: "The Liss", in: "the Liss", way: "council", warns: 30, begins: false, keeps: 10, most: 16, good: { people: 1.35, building: 0.96, ships: 1.1 }, starts: { hurn: 48, kessari: 54, green: 56, ordin: 50, velune: 58, naiun: 58 },
    parts: [{ id: "liss", regions: 10 }] }),
  kessari: power({ name: "The Kessari", in: "the Kessari", way: "own", warns: 25, begins: false, keeps: 17, most: 7, good: { people: 1.2, building: 1.1, ships: 1.3 }, starts: { hurn: 52, liss: 56, green: 50, ordin: 50, velune: 56, naiun: 52 },
    parts: [{ id: "kessari", regions: 4 }] }),
  green: power({ name: "The green Liss", in: "the green Liss", way: "own", warns: 25, begins: false, keeps: 10, most: 6, good: { people: 1.45, building: 1.05, ships: 1 }, starts: { hurn: 38, liss: 44, kessari: 46, ordin: 40, velune: 50, naiun: 52 },
    parts: [{ id: "green", regions: 4 }] }),
  ordin: power({ name: "The Ordin", in: "the Ordin", way: "own", warns: 20, begins: false, keeps: 12, most: 8, without: ["people"], good: { people: 0, building: 1.5, ships: 1.7 }, starts: { hurn: 45, liss: 50, kessari: 50, green: 50, thrum: 10, velune: 48, naiun: 48 },
    parts: [{ id: "ordin", regions: 8 }] }),
  thrum: power({ name: "The Thrum", in: "the Thrum", way: "own", warns: 0, begins: false, keeps: 22, most: 4, alone: true, front: "ordin", good: { people: 1.4, building: 1.4, ships: 1.7 }, starts: { ordin: 5, hurn: 5, liss: 5, kessari: 5, green: 5, velune: 5, naiun: 5 },
    parts: [{ id: "thrum", regions: 4 }] }),
  velune: power({ name: "The Velune", in: "the Velune", way: "own", warns: 25, begins: false, keeps: 9, most: 6, good: { people: 1.2, building: 1.2, ships: 1.2 }, starts: { hurn: 40, liss: 58, kessari: 56, green: 52, ordin: 48, naiun: 56 },
    parts: [{ id: "velune", regions: 4 }] }),
  naiun: power({ name: "The Naiun", in: "the Naiun", way: "own", warns: 25, begins: false, keeps: 11, most: 6, good: { people: 1.3, building: 1.1, ships: 1.1 }, starts: { hurn: 42, liss: 58, kessari: 50, green: 52, ordin: 46, velune: 54 },
    parts: [{ id: "naiun", regions: 4 }] }),
  ouranth: power({ name: "The Ouranth", in: "the Ouranth", way: "own", warns: 0, begins: false, keeps: 15, most: 1, alone: true, without: ["people"], good: { people: 0, building: 1.5, ships: 2.7 }, starts: {},
    parts: [{ id: "ouranth", regions: 1 }] }),
});
export const POWER_IDS = Object.freeze(Object.keys(POWER_ROWS));

const at = (n) => REGIONS[n - 1];
/** How many regions apart two are: 1 for those side by side. */
export const regionsApart = (a, b) => { const p = at(a), q = at(b), x = p.column - q.column, y = p.row - q.row; return (Math.abs(x) + Math.abs(y) + Math.abs(x + y)) / 2; };
export const besides = (n) => besideRegion(at(n)).map((one) => one.n);
export const homeRegion = (id) => regionOfStar(starOf(greatHomeOf(id)));
// Nobody spreads into the Sun's own region, or one with the home of a great people. (Worked out when it is first asked for: homes.js may still be on its way in while this file is read.)
/** The regions with a home of theirs in it. */
export const homesOf = (id) => Object.keys(GREAT_HOMES).filter((place) => GREAT_HOMES[place].people === id).map((place) => regionOfStar(starOf(place)));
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
  if (opening) return opening; const taken = new Set([...closedRegions(), ...REGIONS.filter(({ n }) => n <= MIDDLE).map(({ n }) => n)]), all = {};
  for (const [id, { parts }] of Object.entries(POWER_ROWS)) {
    const home = homeRegion(id), near = REGIONS.map(({ n }) => n).filter((n) => n === home || !taken.has(n)).sort((a, b) => regionsApart(home, a) - regionsApart(home, b) || a - b); all[id] = {};
    // (Each part takes the nearest that is left, and then what lies nearest to that: so a house is one piece of the map.)
    for (const part of parts) { const its = part === parts[0] ? [...new Set(homesOf(id))] : []; for (const n of its) taken.add(n); while (its.length < part.regions) { const next = !its.length ? near.find((n) => !its.includes(n) && !Object.values(all[id]).flat().includes(n)) : near.filter((n) => !its.includes(n) && !Object.values(all[id]).flat().includes(n)).sort((a, b) => regionsApart(its[0], a) - regionsApart(its[0], b) || regionsApart(home, a) - regionsApart(home, b) || a - b)[0]; its.push(next); taken.add(next); } all[id][part.id] = Object.freeze(its); }
    Object.freeze(all[id]);
  }
  return (opening = Object.freeze(all));
};
