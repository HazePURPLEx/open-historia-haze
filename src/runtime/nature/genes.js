/*! Open Historia — the five things somebody is born with © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each is two halves from 1 to 10, one from each parent. What shows is the average of the two, rounded down ("just make those traits work in the same
// way", as a number out of ten: HazePURPLEx, 2027-01-01). Every roll comes from the game's own number and the person (expectingRecords.js rollOf), so
// nothing is ever rolled twice. Pure.
import { rollOf } from "../expectingRecords.js";

export const GENES = Object.freeze(["mind", "looks", "body", "health", "reflexes"]);
export const GENE_LABEL = Object.freeze({ mind: "Mind", looks: "Looks", body: "Body", health: "Health", reflexes: "Reflexes" });
// A word only from 7 up, where it begins to help.
const WORDS = Object.freeze({ mind: ["Quick", "Brilliant", "Genius"], looks: ["Handsome", "Beautiful", "Breathtaking"], body: ["Athletic", "Powerful", "Titan"], health: ["Hardy", "Robust", "Ironblood"], reflexes: ["Nimble", "Lightning", "Born pilot"] });
/** How strong a number is: 0 under 7, then 1, 2 and 3 (9 and 10). */
export const stepOf = (n) => (n >= 9 ? 3 : n === 8 ? 2 : n === 7 ? 1 : 0);
export const geneWord = (gene, n, sex = "") => { const step = stepOf(n); return !step ? "" : gene === "looks" && step === 1 && sex === "girl" ? "Pretty" : WORDS[gene][step - 1]; };

// How common each half is, 1 to 10. Of 100 people 82 show 4, 5 or 6, and one in 900 a 9 or 10.
export const WEIGHTS = Object.freeze([1, 3.5, 9, 19, 27, 21, 12, 5, 2, 0.5]);
const ALL = WEIGHTS.reduce((sum, one) => sum + one, 0);
export const halfAt = (roll) => { let left = roll * ALL; for (let at = 0; at < 10; at += 1) { left -= WEIGHTS[at]; if (left < 0) return at + 1; } return 10; };
export const shownOf = (halves) => Math.floor((halves[0] + halves[1]) / 2);
const whole = (value) => { const n = Math.trunc(Number(value)); return n >= 1 && n <= 10 ? n : 0; };
export const halvesOf = (raw) => (Array.isArray(raw) && raw.length === 2 && raw.every(whole) ? raw.map(whole) : null);

/** Somebody whose parents nobody knows. */
export const rolledGenes = (dice) => Object.fromEntries(GENES.map((gene) => [gene, [halfAt(rollOf(dice, `${gene} a`)), halfAt(rollOf(dice, `${gene} b`))]]));
/** Two halves that come to a number, as common among those that do as they are in everybody; `over`: [mother's halves, father's], where known, for the two nearest to what they have. */
export const fittedTo = (dice, gene, n, over = []) => {
  const far = (half, at) => (over[at] ? Math.min(...over[at].map((one) => Math.abs(one - half))) : 0);
  const all = []; for (const sum of [2 * n, 2 * n + 1]) for (let a = Math.max(1, sum - 10); a <= Math.min(10, sum - 1); a += 1) all.push([a, sum - a, WEIGHTS[a - 1] * WEIGHTS[sum - a - 1], far(a, 0) + far(sum - a, 1)]);
  const near = Math.min(...all.map((one) => one[3])), pairs = all.filter((one) => one[3] === near);
  let left = rollOf(dice, `${gene} fitted`) * pairs.reduce((sum, one) => sum + one[2], 0);
  return (pairs.find((one) => (left -= one[2]) < 0) || pairs.at(-1)).slice(0, 2);
};
// One of a parent's two halves. In `changes` of 100 cases one step up or down is tried, and taken as often as keeps the spread what it was.
const passed = (dice, what, halves, changes) => {
  const half = halves[rollOf(dice, `${what} which`) < 0.5 ? 0 : 1]; if (!(rollOf(dice, `${what} changes`) * 100 < changes)) return half;
  const next = half + (rollOf(dice, `${what} way`) < 0.5 ? -1 : 1); return next >= 1 && next <= 10 && rollOf(dice, `${what} taken`) < Math.min(1, WEIGHTS[next - 1] / WEIGHTS[half - 1]) ? next : half;
};
/** A child: one half of each from each parent, the mother first; from one who isn't known, as common as in everybody. */
export const genesOfChild = (dice, [mother = null, father = null] = [], changes = 15) => Object.fromEntries(GENES.map((gene) => [gene, [mother, father].map((parent, at) => (parent ? passed(dice, `${gene} from ${at}`, parent[gene], changes) : halfAt(rollOf(dice, `${gene} ${at ? "b" : "a"}`))))]));
