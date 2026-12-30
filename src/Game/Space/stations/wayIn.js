/*! Open Historia — a free way for a ship through what stands about © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Sums only. `off(place)`: how far a place is from the nearest wall, below 0 within; `r`: how much room the ship needs.
import { Vector3 } from "three";

const CLOSE = 60, spot = new Vector3(), way = new Vector3();
/** Whether one flies straight from `a` to `b` and never comes nearer to a wall than `r`. */
export const isFree = (off, a, b, r) => { const long = a.distanceTo(b); way.copy(b).sub(a).divideScalar(long || 1); for (let t = 0; t <= long;) { const room = off(spot.copy(a).addScaledVector(way, t)) - r; if (room < 0) return false; t += Math.max(room, 1); } return true; };

// The shortest way from cell to cell. Where there is little room a step counts as several, and through a wall as CLOSE of them, so that it goes round; nothing is forbidden, for he may begin with his wing at a wall.
const dear = (room, need) => (room < need * 0.45 ? CLOSE : room < need ? 1 + 10 * (1 - room / need) : 1 + 0.4 * Math.max(0, 2 - room / need));
const round = (off, from, to, r, cell) => {
  const pad = cell * 3, min = from.clone().min(to).subScalar(pad), max = from.clone().max(to).addScalar(pad); const reach = from.distanceTo(to) * 0.5 + cell * 14; min.min(to.clone().subScalar(reach)); max.max(to.clone().addScalar(reach));
  const X = Math.ceil((max.x - min.x) / cell) + 1, Y = Math.ceil((max.y - min.y) / cell) + 1, Z = Math.ceil((max.z - min.z) / cell) + 1, at = (n, v) => v.set(min.x + (n % X) * cell, min.y + (Math.floor(n / X) % Y) * cell, min.z + Math.floor(n / (X * Y)) * cell), cellOf = (v) => Math.round((v.x - min.x) / cell) + X * (Math.round((v.y - min.y) / cell) + Y * Math.round((v.z - min.z) / cell));
  const cost = new Map(), came = new Map(), shut = new Set(), heap = [], less = (a, b) => heap[a][0] < heap[b][0], swap = (a, b) => { [heap[a], heap[b]] = [heap[b], heap[a]]; };
  const put = (one) => { heap.push(one); let n = heap.length - 1; while (n && less(n, (n - 1) >> 1)) { swap(n, (n - 1) >> 1); n = (n - 1) >> 1; } }, take = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let n = 0; for (;;) { let m = n * 2 + 1; if (m >= heap.length) break; if (m + 1 < heap.length && less(m + 1, m)) m += 1; if (!less(m, n)) break; swap(m, n); n = m; } } return top; };
  const start = cellOf(from), end = cellOf(to), goal = at(end, new Vector3()), here = new Vector3(), next = new Vector3(), need = Math.max(r, cell * 0.8); cost.set(start, 0); put([0, start]);
  while (heap.length) {
    const [, n] = take(); if (n === end) break; if (shut.has(n)) continue; shut.add(n); at(n, here); const x = n % X, y = Math.floor(n / X) % Y, z = Math.floor(n / (X * Y)), had = cost.get(n);
    for (let c = -1; c <= 1; c += 1) for (let b = -1; b <= 1; b += 1) for (let a = -1; a <= 1; a += 1) {
      if ((!a && !b && !c) || x + a < 0 || y + b < 0 || z + c < 0 || x + a >= X || y + b >= Y || z + c >= Z) continue; const m = n + a + X * (b + Y * c); if (shut.has(m)) continue;
      const room = off(at(m, next)), much = had + Math.sqrt(a * a + b * b + c * c) * (m === end ? 1 : dear(room, need)); if (much < (cost.get(m) ?? Infinity)) { cost.set(m, much); came.set(m, n); put([much + (next.distanceTo(goal) / cell) * 1.2, m]); }
    }
  }
  const back = [to.clone()]; for (let n = came.get(end); n !== undefined && n !== start; n = came.get(n)) back.push(at(n, new Vector3())); back.push(from.clone()); return back.reverse();
};

/** The way from `from` to `to`: places close to one another, round whatever stands between, without corners. */
export const wayRound = (off, from, to, r, cell = 12) => {
  let list = [from.clone(), to.clone()];
  if (!isFree(off, from, to, r)) {
    // (Every corner that isn't needed is left out.)
    const all = round(off, from, to, r, cell); list = [all[0]]; for (let n = 0; n < all.length - 1;) { let m = all.length - 1; while (m > n + 1 && !isFree(off, all[n], all[m], r)) m -= 1; list.push(all[m]); n = m; }
  }
  const step = Math.max(cell / 3, list.reduce((sum, one, n) => sum + (n ? one.distanceTo(list[n - 1]) : 0), 0) / 160), out = [list[0]]; for (let n = 1; n < list.length; n += 1) { const many = Math.max(1, Math.ceil(list[n].distanceTo(list[n - 1]) / step)); for (let k = 1; k <= many; k += 1) out.push(list[n - 1].clone().lerp(list[n], k / many)); }
  // Round where it had corners, and out of whatever that brought it too near to.
  const lean = new Vector3(); if (list.length > 2) for (let again = 0; again < 60; again += 1) for (let n = 1; n < out.length - 1; n += 1) { const one = out[n]; one.lerp(spot.copy(out[n - 1]).add(out[n + 1]).multiplyScalar(0.5), 0.5); const room = off(one); if (room < r) { for (const k of ["x", "y", "z"]) { spot.copy(one); spot[k] += 1; lean[k] = off(spot); spot[k] -= 2; lean[k] -= off(spot); } if (lean.lengthSq() > 1e-9) one.addScaledVector(lean.normalize(), Math.min(4, r - room)); } }
  return out;
};
