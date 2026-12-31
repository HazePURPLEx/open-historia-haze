/*! Open Historia — made worlds: the way on foot from here to there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. Works on whatever says where one can walk, so that every city has it without a list of streets: a net of points so many metres apart, searched from the goal, then pulled straight.
//   off(x, z)   how far outside of what can be walked on (under 0: on it), as land.js `besides`
//   clear       (x, z, r): where somebody so wide ends up who wants to stand there, as made/stops.js `clear`: what is solid stands in no way
//   solids      [[x, z, r]]: what else stands in the way, though one could walk there
export const createWays = ({ off, clear: solid = null, solids = [], box, every = 3 }) => {
  const [x0, x1, z0, z1] = box, w = Math.ceil((x1 - x0) / every) + 1, d = Math.ceil((z1 - z0) / every) + 1, room = new Float32Array(w * d), CELL = 12, near = new Map();
  for (const one of solids) { const r = one[2] + 2; for (let i = Math.floor((one[0] - r) / CELL); i <= Math.floor((one[0] + r) / CELL); i += 1) for (let j = Math.floor((one[1] - r) / CELL); j <= Math.floor((one[1] + r) / CELL); j += 1) { const k = `${i},${j}`; if (!near.has(k)) near.set(k, []); near.get(k).push(one); } }
  /** How much room there is about a point; under 0.4 nobody goes there. */
  const roomAt = (x, z) => { let least = -off(x, z); if (least < 0.4) return least; for (const [a, b, r] of near.get(`${Math.floor(x / CELL)},${Math.floor(z / CELL)}`) || []) least = Math.min(least, Math.hypot(x - a, z - b) - r); if (solid && least >= 0.4) for (const r of [0.6, 1.6]) { const to = solid(x, z, r); if (Math.abs(to.x - x) + Math.abs(to.z - z) > 1e-3) return Math.min(least, r === 0.6 ? 0.39 : 1.2); } return least; };
  for (let j = 0; j < d; j += 1) for (let i = 0; i < w; i += 1) room[j * w + i] = roomAt(x0 + i * every, z0 + j * every);
  const clear = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / 0.4); for (let k = 1; k < n; k += 1) if (roomAt(a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n) < 0.6) return false; return true; };
  const nodeBy = (x, z) => { let best = -1, least = 1e9; const i0 = Math.round((x - x0) / every), j0 = Math.round((z - z0) / every); for (let j = Math.max(0, j0 - 5); j <= Math.min(d - 1, j0 + 5); j += 1) for (let i = Math.max(0, i0 - 5); i <= Math.min(w - 1, i0 + 5); i += 1) { if (room[j * w + i] < 0.6) continue; const px = x0 + i * every, pz = z0 + j * every, far = Math.hypot(px - x, pz - z) + (clear([x, z], [px, pz]) ? 0 : 50); if (far < least) { least = far; best = j * w + i; } } return best; };
  // (Whether one gets from a point to the next one beside it. Asked where something stands near, and once for each: 1 yes, 2 no.)
  const got = new Uint8Array(w * d * 9), between = (n, m, p, q) => { if (room[n] > 3 && room[m] > 3) return true; const k = n * 9 + (q + 1) * 3 + p + 1; if (!got[k]) got[k] = clear([x0 + (n % w) * every, z0 + Math.floor(n / w) * every], [x0 + (m % w) * every, z0 + Math.floor(m / w) * every]) ? 1 : 2; return got[k] === 1; };
  const cost = new Float32Array(w * d), from = new Int32Array(w * d);
  return {
    roomAt,
    /** [[x, z], …] from one point to another, or null where no way leads; `long`: in metres, as a property of the list. */
    find(a, b) {
      const start = nodeBy(...a), goal = nodeBy(...b); if (start < 0 || goal < 0) return null; cost.fill(Infinity); from.fill(-1); cost[start] = 0;
      const gi = goal % w, gj = Math.floor(goal / w), heap = [[0, start]], less = (n) => Math.hypot((n % w) - gi, Math.floor(n / w) - gj) * every;
      const push = (one) => { let k = heap.push(one) - 1; while (k) { const up = (k - 1) >> 1; if (heap[up][0] <= one[0]) break; heap[k] = heap[up]; k = up; } heap[k] = one; }, pop = () => { const top = heap[0], one = heap.pop(); if (heap.length) { let k = 0; for (;;) { let c = 2 * k + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c += 1; if (heap[c][0] >= one[0]) break; heap[k] = heap[c]; k = c; } heap[k] = one; } return top; };
      while (heap.length) { const [f, n] = pop(); if (n === goal) break; if (f > cost[n] + less(n) + 1e-3) continue; const i = n % w, j = (n - i) / w; for (let q = -1; q <= 1; q += 1) for (let p = -1; p <= 1; p += 1) { if (!p && !q) continue; const u = i + p, v = j + q; if (u < 0 || v < 0 || u >= w || v >= d) continue; const m = v * w + u, r = room[m]; if (r < 0.6 || !between(n, m, p, q)) continue; const c = cost[n] + every * (p && q ? Math.SQRT2 : 1) * (r < 1.6 ? 1.6 : 1); if (c < cost[m]) { cost[m] = c; from[m] = n; push([c + less(m), m]); } } }
      if (!Number.isFinite(cost[goal])) return null; const raw = [b]; for (let n = goal; n >= 0; n = from[n]) raw.push([x0 + (n % w) * every, z0 + Math.floor(n / w) * every]); raw.push(a); raw.reverse();
      const out = [raw[0]]; for (let k = 0; k < raw.length - 1;) { let to = k + 1; for (let far = Math.min(raw.length - 1, k + 60); far > to; far -= 1) if (clear(raw[k], raw[far])) { to = far; break; } out.push(raw[to]); k = to; }
      out.long = out.reduce((sum, p, n) => (n ? sum + Math.hypot(p[0] - out[n - 1][0], p[1] - out[n - 1][1]) : 0), 0); return out;
    },
  };
};
/** `off` for open land without streets: one walks where the ground isn't under `least` and not so steep that nobody gets up (`ground`: how high at (x, z)). Asked once for each half metre of `box`. */
export const footing = ({ ground, least, box: [x0, x1, z0, z1], steep = 1.0 }) => {
  const w = Math.ceil((x1 - x0) * 2) + 1, d = Math.ceil((z1 - z0) * 2) + 1, known = new Uint8Array(w * d), O = 0.6;
  return (x, z) => { const i = Math.round((x - x0) * 2), j = Math.round((z - z0) * 2); if (i < 0 || j < 0 || i >= w || j >= d) return 1; const k = j * w + i; if (!known[k]) { const px = x0 + i / 2, pz = z0 + j / 2; known[k] = ground(px, pz) < least || Math.hypot(ground(px + O, pz) - ground(px - O, pz), ground(px, pz + O) - ground(px, pz - O)) > steep * 2 * O ? 1 : 2; } return known[k] === 1 ? 1 : -2; };
};
/** What of a way is still before him: from the point on it nearest to him. */
export const wayLeft = (way, x, z) => {
  if (!way || way.length < 2) return way; let best = 1, least = 1e9, at = way[0]; for (let n = 1; n < way.length; n += 1) { const [ax, az] = way[n - 1], dx = way[n][0] - ax, dz = way[n][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), p = [ax + dx * t, az + dz * t], far = Math.hypot(p[0] - x, p[1] - z); if (far <= least) { least = far; best = n; at = p; } }
  const out = [at, ...way.slice(best)]; out.off = least; out.long = out.reduce((sum, p, n) => (n ? sum + Math.hypot(p[0] - out[n - 1][0], p[1] - out[n - 1][1]) : 0), 0); return out;
};
