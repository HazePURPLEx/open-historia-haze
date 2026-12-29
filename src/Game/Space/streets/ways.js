/*! Open Historia — how cars get about in the streets of a real town © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. The map's roads as a net: where they meet, and which way one may go on from there. A car keeps to its side, holds its distance,
// slows down for a bend, goes over a crossing only when nobody from another road is on it, and stops for whoever stands in its way.
// Places are metres on the map, from the corner of a piece it is told; `y` is how high the ground is there.
import { hash } from "../ground/land.js";

const key = (x, z) => `${Math.round(x)}/${Math.round(z)}`;
/** The roads of several pieces as one net. `lines`: [{ half, one, big, points: [x, z, y, …] }]. Each road is cut where another meets it: { edges: [{ half, one, big, points, long, ends: [node, node] }], nodes: Map of [[edge, end], …] }. */
export const netOf = (lines) => {
  const seen = new Map(), edges = [], nodes = new Map(); for (const { points } of lines) for (let n = 0; n < points.length; n += 3) { const k = key(points[n], points[n + 1]); seen.set(k, (seen.get(k) || 0) + (n === 0 || n === points.length - 3 ? 1 : 2)); }
  for (const { half, one, big, points } of lines) { let part = [points[0], points[1], points[2]]; for (let n = 3; n < points.length; n += 3) { part.push(points[n], points[n + 1], points[n + 2]); const last = n === points.length - 3; if (!last && seen.get(key(points[n], points[n + 1])) < 3) continue; let long = 0; for (let m = 3; m < part.length; m += 3) long += Math.hypot(part[m] - part[m - 3], part[m + 1] - part[m - 2]); if (long > 1.5) { const ends = [key(part[0], part[1]), key(part[part.length - 3], part[part.length - 2])], id = edges.length; edges.push({ half, one, big, points: Float32Array.from(part), long, ends }); ends.forEach((k, end) => { if (!nodes.has(k)) nodes.set(k, []); nodes.get(k).push([id, end]); }); } part = [points[n], points[n + 1], points[n + 2]]; } }
  return { edges, nodes };
};
/** How far to the side of a road's middle a car drives: to its left if they do so there. */
const laneOf = ({ half, one }, luck, left) => { const s = left ? 1 : -1, out = half - 1.75; if (one) { const many = Math.max(1, Math.floor((half * 2 - 0.8) / 3.1)); return many < 2 ? 0 : s * (out - Math.min(many - 1, Math.floor(luck * many)) * ((out * 2) / (many - 1))); } return s * (half > 6 && luck > 0.55 ? out - 3.1 : Math.max(half * 0.45, out)); };
/** The line a car follows along a road, `on` 1 or -1 the way it is drawn, kept back `r0` and `r1` from its ends: [x, z, y, …]. */
const along = (edge, on, side, r0, r1) => {
  const { points, long } = edge, many = points.length / 3, out = [], at = (n) => (on > 0 ? n : many - 1 - n) * 3; let gone = 0; if (long < r0 + r1 + 0.5) { r0 = r1 = Math.max(0, long / 2 - 0.3); }
  const put = (a, b, t) => { const dx = points[b] - points[a], dz = points[b + 1] - points[a + 1], l = Math.hypot(dx, dz) || 1; out.push(points[a] + dx * t + (dz / l) * side, points[a + 1] + dz * t - (dx / l) * side, points[a + 2] + (points[b + 2] - points[a + 2]) * t); };
  for (let n = 1; n < many; n += 1) { const a = at(n - 1), b = at(n), l = Math.hypot(points[b] - points[a], points[b + 1] - points[a + 1]); if (l < 0.01) continue; const from = Math.max(0, (r0 - gone) / l), till = Math.min(1, (long - r1 - gone) / l); if (till > from) { const soft = Math.min(0.5, 1.5 / l); put(a, b, Math.max(from, Math.min(till, n === 1 ? from : soft))); put(a, b, Math.min(till, Math.max(from, n === many - 1 ? till : 1 - soft))); } gone += l; } return out;
};
const wayAt = (line, end) => { const n = line.length, [a, b] = end ? [n - 6, n - 3] : [0, 3], x = line[b] - line[a], z = line[b + 1] - line[a + 1], l = Math.hypot(x, z) || 1; return [x / l, z / l]; };

export const createWays = (net, { left = false, seed = 1 } = {}) => {
  const { edges, nodes } = net, cars = [], held = new Map(); let turn = seed, round = null;
  const about = (x, z, far) => { if (!round || Math.hypot(round.x - x, round.z - z) > 40) round = { x, z, list: edges.flatMap(({ points, long }, id) => { let least = Infinity; for (let n = 0; n < points.length; n += 3) least = Math.min(least, Math.hypot(points[n] - x, points[n + 1] - z)); return least < far && long > 6 ? [id] : []; }) }; return round.list; };
  const luck = () => hash((turn = (turn * 16807 + 11) % 2147483647) % 100003, turn % 9973, 91);
  const back = (k) => { const its = nodes.get(k); return its.length < 3 ? 0.4 : Math.max(...its.map(([id]) => edges[id].half)) + 1.2; };
  const track = (id, on, lane) => { const edge = edges[id], [a, b] = on > 0 ? edge.ends : [edge.ends[1], edge.ends[0]]; return along(edge, on, lane, back(a), back(b)); };
  /** Where one may go on to from the end of a road: [road, which way], or null. */
  const next = (id, on) => { const edge = edges[id], k = edge.ends[on > 0 ? 1 : 0], [vx, vz] = wayAt(track(id, on, 0), 1), all = []; let sum = 0; for (const [other, end] of nodes.get(k)) { const go = end ? -1 : 1; if (other === id && go === -on) continue; if (edges[other].one && go < 0) continue; const [wx, wz] = wayAt(track(other, go, 0), 0), straight = vx * wx + vz * wz; if (straight < -0.75) continue; const much = (edges[other].big ? 3 : 1) * (0.3 + Math.max(0, straight)); sum += much; all.push([other, go, much]); } let r = luck() * sum; for (const [other, go, much] of all) { r -= much; if (r <= 0) return [other, go]; } return all.length ? [all[0][0], all[0][1]] : null; };
  const add = (car, points) => { const { path } = car; for (let n = 0; n < points.length; n += 3) { const m = path.length, d = m ? Math.hypot(points[n] - path[m - 1][0], points[n + 1] - path[m - 1][1]) : 0; if (m && d < 0.05) continue; path.push([points[n], points[n + 1], points[n + 2], m ? path[m - 1][3] + d : 0]); } };
  const letGo = (car, gate) => { const its = held.get(gate.k); its?.delete(car); if (its && !its.size) held.delete(gate.k); };
  /** The road after this one put on the end of its way, with a bend from the one to the other. False: it ends there. */
  const longer = (car) => {
    const to = next(car.road, car.on); if (!to) return false; const k = edges[car.road].ends[car.on > 0 ? 1 : 0], [id, on] = to, line = track(id, on, laneOf(edges[id], car.luck, left)), { path } = car; if (line.length < 6) return false; const n = path.length, p = path[n - 1], q = path[n - 2], l = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1, a = [(p[0] - q[0]) / l, (p[1] - q[1]) / l], b = wayAt(line, 0), far = Math.hypot(line[0] - p[0], line[1] - p[1]);
    if (far > 0.8) { const k = far * 0.4, c = [p[0] + a[0] * k, p[1] + a[1] * k], d = [line[0] - b[0] * k, line[1] - b[1] * k], bend = [], many = Math.max(3, Math.ceil(far / 1.6)); for (let m = 1; m < many; m += 1) { const t = m / many, u = 1 - t, w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; bend.push(w[0] * p[0] + w[1] * c[0] + w[2] * d[0] + w[3] * line[0], w[0] * p[1] + w[1] * c[1] + w[2] * d[1] + w[3] * line[1], p[2] + (line[2] - p[2]) * t); } const sharp = Math.max(0, 1 - (a[0] * b[0] + a[1] * b[1])); car.slow.push([p[3], sharp > 0.08 ? 4.2 : 8]); add(car, bend); car.slow[car.slow.length - 1].push(path[path.length - 1][3]); }
    if (nodes.get(k).length > 2) car.gates.push({ k, from: car.road, at: p[3], till: path[path.length - 1][3] });
    add(car, line); car.road = id; car.on = on; return true;
  };
  const at = (path, s) => { let n = 1; while (n < path.length - 1 && path[n][3] < s) n += 1; const a = path[n - 1], b = path[n], t = (s - a[3]) / (b[3] - a[3] || 1); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
  const place = (car) => { const f = at(car.path, car.s + car.long * 0.3), r = at(car.path, car.s - car.long * 0.3), l = Math.hypot(f[0] - r[0], f[1] - r[1]) || 1; car.x = (f[0] + r[0]) / 2; car.z = (f[1] + r[1]) / 2; car.y = (f[2] + r[2]) / 2; car.dx = (f[0] - r[0]) / l; car.dz = (f[1] - r[1]) / l; car.rise = (f[2] - r[2]) / l; };
  return {
    cars, edges,
    /** A car somewhere between `near` and `far` metres of (x, z), or null where there is no road for it. */
    enter(x, z, near, far, { long, ...its }) {
      const close = about(x, z, far); for (let tries = 0; tries < 40; tries += 1) { const id = close[Math.floor(luck() * close.length)], edge = edges[id]; if (!edge || edge.long < long + 4 || luck() > Math.min(1, edge.long / 130) * (edge.big ? 1 : 0.35)) continue; const on = edge.one || luck() < 0.5 ? 1 : -1, chosen = luck(), line = track(id, on, laneOf(edge, chosen, left)); if (line.length < 6) continue; const car = { ...its, long, luck: chosen, road: id, on, path: [], slow: [], gates: [], v: 6, s: 0, still: 0 }; add(car, line); const whole = car.path[car.path.length - 1][3]; if (whole < long) continue; car.s = long * 0.5 + luck() * (whole - long); place(car); const d = Math.hypot(car.x - x, car.z - z); if (d < near || d > far || cars.some((other) => Math.hypot(other.x - car.x, other.z - car.z) < (other.long + long) * 0.5 + 4)) continue; cars.push(car); return car; } return null;
    },
    leave(car) { for (const gate of car.gates) letGo(car, gate); cars.splice(cars.indexOf(car), 1); },
    /** `dt` seconds on. `him`: { x, z } or null. Those whose road ends are `gone`. */
    step(dt, him) {
      for (const car of cars) {
        const { path } = car; while (path[path.length - 1][3] - car.s < 45) if (!longer(car)) break; const end = path[path.length - 1][3]; if (car.s + car.long * 0.3 > end - 0.5) { car.gone = true; continue; }
        while (path.length > 40 && path[3][3] < car.s - car.long) path.shift(); let want = edges[car.road].big ? 9.5 : 7; for (const [from, v, till] of car.slow) if (car.s < till + 2) want = Math.min(want, car.s > from ? v : Math.sqrt(v * v + 5 * (from - car.s)));
        // (A crossing belongs to those of one road until they are over it. Whoever has waited very long goes all the same.)
        while (car.gates.length && car.s - car.long / 2 > car.gates[0].till) letGo(car, car.gates.shift());
        for (const gate of car.gates) { const left_ = gate.at - car.s - car.long / 2; if (gate.mine || left_ > 16) continue; const its = held.get(gate.k); if (!its || car.still > 14 || [...its.values()].every((from) => from === gate.from)) { gate.mine = true; if (its) its.set(car, gate.from); else held.set(gate.k, new Map([[car, gate.from]])); } else want = Math.min(want, left_ < 0.6 ? 0 : Math.sqrt(5 * (left_ - 0.6))); }
        // (Whoever is ahead on its way, near enough to matter: it keeps back from them. Two that wait for each other: after a while the one goes that was there first.)
        const free = (x, z, room, vx, vz) => { const ox = x - car.x, oz = z - car.z, ahead = ox * car.dx + oz * car.dz, side = Math.abs(ox * car.dz - oz * car.dx); if (ahead <= 0 || ahead > 32) return; const bend = Math.min(0.6, ahead * 0.012); if (side > room + bend) return; const gap = ahead - car.long / 2, same = vx * car.dx + vz * car.dz; want = Math.min(want, Math.max(0, same) + Math.max(0, gap - 2.2) * 0.75 - (gap < 1.6 ? 9 : 0)); };
        for (const other of cars) { if (other === car || Math.abs(other.x - car.x) > 40 || Math.abs(other.z - car.z) > 40) continue; const same = other.dx * car.dx + other.dz * car.dz; if (same < -0.5) continue; if (same < 0.6 && car.still > 5 + (car.luck > other.luck ? 0 : 3)) continue; free(other.x - other.dx * other.long * 0.42, other.z - other.dz * other.long * 0.42, same > 0.6 ? 1.7 : 2.3, other.dx * other.v, other.dz * other.v); if (same < 0.8) free(other.x + other.dx * other.long * 0.3, other.z + other.dz * other.long * 0.3, 2.3, 0, 0); }
        if (him) free(him.x, him.z, 1.75, 0, 0); want = Math.max(0, want); car.v += Math.max(-7 * dt, Math.min(1.9 * dt, want - car.v)); car.still = car.v < 0.3 ? car.still + dt : 0; car.s += car.v * dt; place(car);
      }
    },
  };
};
