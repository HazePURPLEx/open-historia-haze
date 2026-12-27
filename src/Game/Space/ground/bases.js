/*! Open Historia — the bases of countries on their ground © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What a country's base looks like, for nobody knows more of it than that: homes, Power and a laboratory, with its flag beside them. The first there stands
// in the middle and those after it a little way off, each on plots of its own; beside a colony of his they all keep off the plots he has or may build on. Pure.
import { plotAt } from "../../../runtime/space/age/plots.js";

const WHERE = [[[0, 0], [0, -1], [-1, 0], [1, -1]], [[3, -3], [4, -3], [3, -2], [2, -2]], [[-3, 0], [-4, 1], [-3, 1], [-2, 0]], [[0, 3], [1, 3], [1, 2], [-1, 3]], [[3, 0], [4, -1], [3, 1], [3, -1]]];
const STANDS = WHERE.map((cells) => Object.freeze(cells.map(([q, k]) => plotAt(q, k)))), KINDS = ["homes", "power", "lab"];
/** `flags`: [{ colour, src }], one for each base, the first there first; `his`: the plots he has or may build on. { plots: [{ at, what, theirs }], flags: [{ at, colour, src }] }, with no more of them than there is room for. */
export const basesOf = (flags, his = []) => {
  const kept = new Set(his), free = STANDS.filter((cells) => !cells.some((at) => kept.has(at))), rows = flags.slice(0, free.length).map((flag, n) => ({ flag, cells: free[n] }));
  return { plots: rows.flatMap(({ cells }) => KINDS.map((what, n) => ({ at: cells[n], what, theirs: true }))), flags: rows.map(({ flag, cells }) => ({ ...flag, at: cells[3] })) };
};
