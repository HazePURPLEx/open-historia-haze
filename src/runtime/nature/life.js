/*! Open Historia — what life made of somebody © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Eight plain words, no numbers. The game gives everybody one, and by hand there may be any of them. Pure.
import { rollOf } from "../expectingRecords.js";

export const LIFE = Object.freeze(["ambitious", "loyal", "brave", "ruthless", "greedy", "kind", "suspicious", "hotheaded"]);
export const LIFE_LABEL = Object.freeze({ ambitious: "Ambitious", loyal: "Loyal", brave: "Brave", ruthless: "Ruthless", greedy: "Greedy", kind: "Kind", suspicious: "Suspicious", hotheaded: "Hot-headed" });
/** The one the game gives: by luck, and twice as likely one of a parent's. */
export const rolledLife = (dice, parents = []) => {
  const weights = LIFE.map((key) => 1 + parents.filter((keys) => keys.includes(key)).length); let left = rollOf(dice, "life") * weights.reduce((sum, one) => sum + one, 0);
  return [LIFE.find((_, at) => (left -= weights[at]) < 0) || LIFE.at(-1)];
};
export const lifeKeys = (raw) => (Array.isArray(raw) ? LIFE.filter((key) => raw.includes(key)) : []);
