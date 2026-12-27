/*! Open Historia — what the further research adds to each of the game's sums © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// gainOf(world, "rent", date): how much more (0.13: 13% more) his homes pay for all he has found of it, and for the steps past the end of a line. Every
// size is in dials.js, each word in techsMore.js GAINS. Whoever does a sum asks here:
//   techAtWork.js     healing training recovery lasting costs growth making workshop parts robots soldiers holding guardsHold learning
//   tree.js           rent             stateContracts.js, by way of grip.js and countrySums.js     food power hospitals homes roads
//   sales.js          sunPower         aloft.js    needed        program.js, fleets.js, colony.js  aloft (what building off the Earth costs)
//   works.js          what the great works that stand add to any of these comes on top of it
//   fleets.js         trade shipKeep   colony.js   come colonyMoney colonyKeep     green.js  green     galaxy.js  galaxy fills     tree.js  tree
// Only good comes of any of it. Asks nothing of the parts, so that it can be asked from anywhere. Pure.
import { RESEARCH, WORK_DIALS } from "./dials.js";
import { MORE } from "./techsMore.js";

const plain = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
const DOES = new Map([...MORE.map((one) => [one.name, one.does]), ...Object.entries(RESEARCH.alsoDoes)].map(([name, does]) => [plain(name), does]));
// The lines whose steps can bring each word: { word: [[line, by]] }.
const STEPS = {}; for (const [line, ways] of Object.entries(RESEARCH.steps)) for (const [key, by] of Object.entries(ways)) (STEPS[key] ||= []).push([line, by]);
// (Once for each list of what he has found: { word: [[on, by]] }.)
const kept = new WeakMap(), NONE = Object.freeze({});
const byWord = (found) => {
  if (!kept.has(found)) { const all = {}, had = new Set(); for (const one of found) { const name = plain(one?.name), does = !had.has(name) && one?.on && DOES.get(name); had.add(name); for (const [key, by] of Object.entries(does || NONE)) (all[key] ||= []).push([one.on, by]); } kept.set(found, all); }
  return kept.get(found);
};
// What the great works that stand add to it (works.js).
const WORKS = Object.entries(WORK_DIALS.gains), byWorks = (works, key, date) => WORKS.reduce((sum, [work, gives]) => sum + (gives[key] && works[work]?.on && (!date || works[work].on <= date) ? gives[key] : 0), 0);
export const gainOf = (world, key, date = "") => {
  const { tree, works } = world?.hisSpace?.age || NONE; let sum = works ? byWorks(works, key, date) : 0; if (!tree) return sum;
  if (Array.isArray(tree.found)) for (const [on, by] of byWord(tree.found)[key] || []) if (!date || on <= date) sum += by;
  // (Of a line's steps only the last is not yet his on a day before it.)
  if (tree.steps) for (const [line, by] of STEPS[key] || []) { const had = tree.steps[line], many = had?.did?.[key] || 0; if (many) sum += by * (many - (date && had.on > date && had.last === key ? 1 : 0)); }
  return sum;
};
// So much more, and so much less, of a sum: 1 where he has found nothing for it. (What a thing costs never falls below half by it.)
export const moreBy = (world, key, date = "") => 1 + gainOf(world, key, date);
export const lessBy = (world, key, date = "") => Math.max(0.5, 1 - gainOf(world, key, date));
