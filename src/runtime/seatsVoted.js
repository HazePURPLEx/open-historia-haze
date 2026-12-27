/*! Open Historia — an election of history's, counted once for everything that tells of it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The seats of an election that has a row of its own in seats.js: the real ones, by how far each party's share moved. The night's count went region by
// region by itself and came to other figures than the House (303 for 317 in June 2017, with nothing changed: BUGS.md B-545), so the regions are now fitted
// to the row. Voted as it really went, both are the real seats. Pure.
import { SEATS } from "./seats.js";

export const OTHERS = "others";
// Parts to whole seats that add up to `of`, the largest remainders first.
export const whole = (parts, of) => {
  const all = Object.values(parts).reduce((sum, n) => sum + n, 0), exact = Object.entries(parts).map(([key, n]) => [key, all ? (n * of) / all : 0]), out = Object.fromEntries(exact.map(([key, n]) => [key, Math.floor(n)]));
  let left = all ? of - Object.values(out).reduce((sum, n) => sum + n, 0) : 0;
  for (const [key] of exact.sort((a, b) => (b[1] % 1) - (a[1] % 1) || a[0].localeCompare(b[0]))) if (left > 0) { out[key] += 1; left -= 1; }
  return out;
};
// The real seats, each party's by how far it has moved from the share it really had (`moved`: a party's id → 1 where it stands as it did).
export const seatsMoved = (row, moved) => Object.fromEntries(Object.entries(row.seats).map(([id, n]) => [id, n * (moved(id) ?? 1)]));
// The row of the one house a vote filled; null where it has none, or filled two.
const ROWS = new Map(Object.values(SEATS).filter((one) => Object.keys(one.houses || {}).length === 1).flatMap((one) => Object.values(one.houses)[0].filter((row) => row.vote).map((row) => [row.vote, row])));
export const rowOf = (voteId) => ROWS.get(voteId) || null;

// Regions counted by themselves (`each`: Map(id → { "<side>": how many }), `claims`: Map(id → { "<side>": what its votes would make, unrounded })) brought
// to `totals`: { "<side>": how many }, the same number in all. A seat goes from a side with too many, where its claim to it is weakest, to one short of
// them that stands closest there, straight or by way of a third: Labour's in the Midlands to the Conservatives, and theirs in Northern Ireland to the
// parties there. Every region keeps its own number. The same count, the same answer.
export const fitted = (each, claims, totals) => {
  const next = new Map([...each].map(([id, row]) => [id, { ...row }])), sides = Object.keys(totals), over = Object.fromEntries(sides.map((side) => [side, -totals[side]]));
  for (const row of next.values()) for (const [side, n] of Object.entries(row)) over[side] += n;
  // Where one side's seat goes to another most readily.
  const readiest = (from, to) => {
    let best = null;
    for (const [id, row] of next) {
      const claim = claims.get(id), by = row[from] > 0 && claim[to] > 0 ? (claim[to] / ((row[to] || 0) + 1)) * (row[from] / Math.max(claim[from], 1e-6)) : 0;
      if (by > (best?.by || 0)) best = { id, from, to, by };
    }
    return best;
  };
  const move = ({ id, from, to }) => { const row = next.get(id); row[from] -= 1; if (!row[from]) delete row[from]; row[to] = (row[to] || 0) + 1; };
  for (;;) {
    let best = null;
    const ways = Object.fromEntries(sides.map((from) => [from, Object.fromEntries(sides.filter((to) => to !== from).map((to) => [to, readiest(from, to)]))]));
    const consider = (by, steps) => { if (steps.every(Boolean) && by > (best?.by || 0)) best = { by, steps }; };
    for (const from of sides) if (over[from] > 0) for (const to of sides) if (over[to] < 0) {
      consider(ways[from][to]?.by, [ways[from][to]]);
      for (const by of sides) if (by !== from && by !== to) consider((ways[from][by]?.by || 0) * (ways[by][to]?.by || 0), [ways[from][by], ways[by][to]]);
    }
    if (!best) return next;
    best.steps.forEach(move); over[best.steps[0].from] -= 1; over[best.steps.at(-1).to] += 1;
  }
};
