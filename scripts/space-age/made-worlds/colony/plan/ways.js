/*! Open Historia — roads and paths of a colony: their lines, and the way from a building's door to the nearest of them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A proposal, not part of the game yet. Pure. What he draws is saved with the colony as `ways: [{ kind, points: [[x, z], …] }]`, kind "road" or "path", metres from the middle of the town. The path from a door is worked out anew from what stands there, so nothing is saved for it.
import { away, covers, placed } from "./boxes.js";

/** Half as wide as each is. A road takes the rover, and somebody beside it. */
export const HALF = Object.freeze({ road: 1.9, path: 0.85 });
const STEP = 0.5, ROOM = 1.15, LEAVES = 2, MOST = 90;
/** Points joined by soft bends, one every half metre or so; it goes through every point, and never swings out past them on short pieces. */
export const lineOf = (points) => {
  const own = points.filter(([x, z], n) => !n || Math.hypot(x - points[n - 1][0], z - points[n - 1][1]) > 0.05); if (own.length < 2) return own.map((one) => [...one]);
  const first = own[0], last = own.at(-1), all = [[2 * first[0] - own[1][0], 2 * first[1] - own[1][1]], ...own, [2 * last[0] - own.at(-2)[0], 2 * last[1] - own.at(-2)[1]]], out = [];
  for (let n = 1; n < all.length - 2; n += 1) {
    const four = all.slice(n - 1, n + 3), t = [0]; for (let k = 1; k < 4; k += 1) t.push(t[k - 1] + Math.sqrt(Math.hypot(four[k][0] - four[k - 1][0], four[k][1] - four[k - 1][1]) || 1e-4)); const many = Math.max(1, Math.ceil(Math.hypot(four[2][0] - four[1][0], four[2][1] - four[1][1]) / STEP));
    for (let k = 0; k < many; k += 1) { const s = t[1] + ((t[2] - t[1]) * k) / many, mix = (a, b, i, j) => [0, 1].map((c) => (a[c] * (t[j] - s) + b[c] * (s - t[i])) / (t[j] - t[i])), a = mix(four[0], four[1], 0, 1), b = mix(four[1], four[2], 1, 2), c = mix(four[2], four[3], 2, 3); out.push(mix(mix(a, b, 0, 2), mix(b, c, 1, 3), 1, 2)); }
  } out.push([...last]); return out;
};
export const longOf = (line) => line.reduce((sum, [x, z], n) => (n ? sum + Math.hypot(x - line[n - 1][0], z - line[n - 1][1]) : 0), 0);
/** The nearest spot of a line: { x, z, far }. */
export const nearestOn = (line, x, z) => { let best = { x: 0, z: 0, far: Infinity }; for (let n = 1; n < line.length; n += 1) { const [ax, az] = line[n - 1], dx = line[n][0] - ax, dz = line[n][1] - az, k = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), px = ax + dx * k, pz = az + dz * k, far = Math.hypot(x - px, z - pz); if (far < best.far) best = { x: px, z: pz, far }; } return best; };
/** As it is saved: to ten centimetres. */
export const savedWay = ({ kind, points }) => ({ kind, points: points.map((one) => one.map((v) => Math.round(v * 10) / 10)) });

/** The path from a building's door to the nearest of `goals` ([{ line, half }]), round whatever stands there, as a line; [] when it already opens onto one, null when there is no way. `open(x, z)`: whether somebody can walk there. `sites`: every building, its own too. */
export const pathFrom = (site, { goals, open, sites }) => {
  const door = placed(site, 0, site.long / 2), from = placed(site, 0, site.long / 2 + LEAVES), reached = (x, z) => goals.find(({ line, half }) => nearestOn(line, x, z).far < half); if (reached(door.x, door.z) || reached(from.x, from.z)) return [];
  const walks = (x, z) => open(x, z) && !sites.some((one) => covers(one, x, z, one === site ? 0.6 : ROOM)), x0 = Math.round(from.x), z0 = Math.round(from.z), WIDE = 2 * MOST + 1, key = (i, j) => (i + MOST) * WIDE + j + MOST, cost = new Map([[key(0, 0), 0]]), back = new Map(), done = new Set(), line = [[0, 0, 0]]; let end = null;
  // (The nearest first. Ground right beside something counts as longer, so that it keeps clear of walls where it can.)
  const push = (one) => { let n = line.push(one) - 1; while (n) { const up = (n - 1) >> 1; if (line[up][0] <= one[0]) break; line[n] = line[up]; n = up; } line[n] = one; }, pop = () => { const top = line[0], one = line.pop(); if (line.length) { let n = 0; for (;;) { let k = 2 * n + 1; if (k >= line.length) break; if (k + 1 < line.length && line[k + 1][0] < line[k][0]) k += 1; if (line[k][0] >= one[0]) break; line[n] = line[k]; n = k; } line[n] = one; } return top; };
  while (line.length) {
    const [much, i, j] = pop(), own = key(i, j); if (done.has(own)) continue; done.add(own); if (reached(x0 + i, z0 + j)) { end = [i, j]; break; }
    for (let a = -1; a <= 1; a += 1) for (let b = -1; b <= 1; b += 1) { const p = i + a, q = j + b, next = key(p, q); if ((!a && !b) || Math.abs(p) > MOST || Math.abs(q) > MOST || done.has(next) || !walks(x0 + p, z0 + q)) continue; if (a && b && !(walks(x0 + p, z0 + j) && walks(x0 + i, z0 + q))) continue; const tight = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([c, d]) => !walks(x0 + p + c, z0 + q + d)) ? 1.5 : 0, all = much + Math.hypot(a, b) + tight; if (all < (cost.get(next) ?? Infinity)) { cost.set(next, all); back.set(next, [i, j]); push([all, p, q]); } }
  }
  if (!end) return null; const steps = []; for (let at = end; at; at = back.get(key(...at))) steps.push([x0 + at[0], z0 + at[1]]); steps.reverse(); if (steps.length > 1) steps[0] = [from.x, from.z]; else steps.unshift([from.x, from.z]); /* (So close to a road that the first step is on it.) */
  // (Straight wherever one could walk straight; then soft bends. Its end lies on the middle of what it meets, so that no gap is left.)
  const goal = reached(...steps.at(-1)), to = nearestOn(goal.line, ...steps.at(-1)); steps.push([to.x, to.z]); const clear = ([ax, az], [bx, bz]) => { const many = Math.ceil(Math.hypot(bx - ax, bz - az) * 2); for (let k = 0; k <= many; k += 1) { const x = ax + ((bx - ax) * k) / many, z = az + ((bz - az) * k) / many; if (!walks(x, z) && !reached(x, z)) return false; } return true; };
  const few = [steps[0]]; for (let n = 0; n < steps.length - 1;) { let m = steps.length - 1; while (m > n + 1 && !clear(steps[n], steps[m])) m -= 1; few.push(steps[m]); n = m; }
  return lineOf([[door.x, door.z], ...few]);
};
/** The paths of all doors, one after the other in the order in which they were built: a later one may end at an earlier one. Each { at, line }; what opens onto a road has an empty line, what can't be reached is left out. `all`: whatever stands there, when that is more than `sites`. */
export const pathsOf = (sites, { goals, open, all: others = sites }) => { const all = [...goals], out = []; for (const site of sites) { const line = pathFrom(site, { goals: all, open, sites: others }); if (!line) continue; out.push({ at: site.at, line }); if (line.length) all.push({ line, half: HALF.path }); } return out; };
/** Why a road or path can't run there, or "". `town`: the town's own box; `pad`: { x, z, r }; `free(x, z, r)`: whether nothing large stands there; `round`: how far out the ground goes; `there(x, z)`: whether a road of the town runs there already, so that what stands beside it is not in the way. */
export const whyNotWay = (kind, points, { sites, town, pad, free, round, there = () => false }) => {
  const half = HALF[kind]; for (const [x, z] of lineOf(points)) { if (Math.hypot(x, z) > round - half) return "This is too far from the town."; if (away(town, x, z) < half + 0.4) return "The town stands here."; const on = sites.find((one) => away(one, x, z) < half + 0.3); if (on) return on.town ? "A house stands here." : `Your ${on.name} ${on.stands} here.`; if (Math.hypot(x - pad.x, z - pad.z) < pad.r + half) return "Ships land here."; if (!there(x, z) && !free(x, z, half)) return "Something large stands here."; } return "";
};
