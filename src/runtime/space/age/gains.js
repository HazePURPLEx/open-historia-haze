/*! Open Historia — what the further research adds to each of the game's sums © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// gainOf(world, "rent", date): how much more (0.13: 13% more) his homes pay for all he has found of it, and for the steps past the end of a line. Every
// size is in dials.js, each word in techsMore.js GAINS. Whoever does a sum asks here:
//   techAtWork.js     healing training recovery lasting costs growth making workshop parts robots soldiers holding guardsHold learning
//   tree.js           rent             stateContracts.js, by way of grip.js and countrySums.js     food power hospitals homes roads
//   sales.js          sunPower         aloft.js    needed        program.js, fleets.js, colony.js  aloft (what building off the Earth costs)
//   fleets.js         trade shipKeep   colony.js   come colonyMoney colonyKeep     green.js  green     galaxy.js  galaxy     tree.js  tree
// Only good comes of any of it. Asks nothing of the parts, so that it can be asked from anywhere. Pure.
import { RESEARCH } from "./dials.js";
import { MORE } from "./techsMore.js";

const plain = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
const DOES = new Map(MORE.map((one) => [plain(one.name), one.does]));
const STEPS = Object.entries(RESEARCH.steps);
// So many steps of a line together: the first brings `first`, each after it a little less, and all there can ever be never come to `most`.
export const stepsGain = ({ first, most }, many) => (many > 0 ? (most * many) / (many + most / first - 1) : 0);
// (Once for each list of what he has found: { word: [[on, by]] }.)
const kept = new WeakMap(), NONE = Object.freeze({});
const byWord = (found) => {
  if (!kept.has(found)) { const all = {}, had = new Set(); for (const one of found) { const name = plain(one?.name), does = !had.has(name) && one?.on && DOES.get(name); had.add(name); for (const [key, by] of Object.entries(does || NONE)) (all[key] ||= []).push([one.on, by]); } kept.set(found, all); }
  return kept.get(found);
};
export const gainOf = (world, key, date = "") => {
  const tree = world?.hisSpace?.age?.tree; if (!tree) return 0;
  let sum = 0;
  if (Array.isArray(tree.found)) for (const [on, by] of byWord(tree.found)[key] || []) if (!date || on <= date) sum += by;
  if (tree.steps) for (const [line, how] of STEPS) if (how.does === key && tree.steps[line]?.n > 0) sum += stepsGain(how, tree.steps[line].n - (date && tree.steps[line].on > date ? 1 : 0));
  return sum;
};
// So much more, and so much less, of a sum: 1 where he has found nothing for it. (What a thing costs never falls below half by it.)
export const moreBy = (world, key, date = "") => 1 + gainOf(world, key, date);
export const lessBy = (world, key, date = "") => Math.max(0.5, 1 - gainOf(world, key, date));
