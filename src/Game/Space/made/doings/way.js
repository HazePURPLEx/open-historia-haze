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
/** The same for open land without streets: whoever walks goes as walk/walker.js lets him, up steps, between what stands there, and under floors that lie over one another (a stair round a rock). Nothing is worked out before it is asked for.
 *  `land`: how high the ground itself is at (x, z); `over`: (x, z, feet), the floor on it for somebody whose feet are so high, or -Infinity; `least`: lower than that nobody wades; `clear`: (x, z, r, y) as above; `wide`: how wide somebody is */
export const createTrails = ({ land, over, least, clear, wide = 0.3, box, every = 0.75 }) => {
  // (Points half as far apart as the net's own, so that the middle of each step is one of them too. How high the ground is there is kept.)
  const [x0, x1, z0, z1] = box, HALF = every / 2, w = 2 * Math.ceil((x1 - x0) / every) + 1, d = 2 * Math.ceil((z1 - z0) / every) + 1, UP = 0.31, EASY = 0.27, DOWN = 0.5, MOST = every * 1.15 + 0.1, FLOOR = 0.35, LEVELS = 1024, high = new Float32Array(w * d).fill(NaN);
  const floor = (x, z, feet) => Math.max(land(x, z), over(x, z, feet)), free = (x, z, r, y) => { const to = clear(x, z, r, y); return !to.tight && Math.abs(to.x - x) + Math.abs(to.z - z) < 0.06; };
  const heightAt = (i, j, feet) => { const n = j * w + i, x = x0 + i * HALF, z = z0 + j * HALF; if (Number.isNaN(high[n])) high[n] = land(x, z); return Math.max(high[n], over(x, z, feet)); };
  /** Whether the bare ground is too steep there, whichever way one goes up it. */
  const slopes = (i, j) => Math.hypot(heightAt(i + 1, j, -1e9) - heightAt(i - 1, j, -1e9), heightAt(i, j + 1, -1e9) - heightAt(i, j - 1, -1e9)) > every * 0.92;
  /** Whether a built floor (a stair, a bridge) ends less than r from him, with a drop. */
  const edge = (x, z, r, y) => { if (over(x, z, y) < y - 0.05) return false; for (const [p, q] of [[r, 0], [-r, 0], [0, r], [0, -r]]) if (floor(x + p, z + q, y + 0.3) < y - 1) return true; return false; };
  let hard = false; // (Whether the last `steps` went over something at the very edge of what he can climb.)
  /** Whether one walks straight from a to b with his feet at `was`: how high he is there, or null. (As walk/walker.js has it: what counts is how much higher the floor is a little further on, for the same feet. A floor over him that comes within reach of them takes him up.) */
  const steps = (ax, az, bx, bz, was, middle = false) => { const l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(l / 0.1)); let px = ax, pz = az, r1 = 0, r2 = 0; hard = false; for (let k = 1; k <= n; k += 1) { const x = ax + ((bx - ax) * k) / n, z = az + ((bz - az) * k) / n, y = floor(x, z, was), r = y - floor(px, pz, was); if (y < least || r + r1 + r2 > UP || was - y > DOWN || (k % 2 && !free(x, z, wide, y)) || (middle && k % 2 && edge(x, z, 0.5, y))) return null; if (r + r1 + r2 > EASY || y !== floor(x, z, was - 0.08)) hard = true; r2 = r1; r1 = r; px = x; pz = z; was = y; } return was; };
  const nodeBy = (x, z, y) => { const i0 = 2 * Math.round((x - x0) / every), j0 = 2 * Math.round((z - z0) / every); let best = null, low = 1e9; for (let j = Math.max(0, j0 - 8); j < Math.min(d, j0 + 9); j += 2) for (let i = Math.max(0, i0 - 8); i < Math.min(w, i0 + 9); i += 2) { const px = x0 + i * HALF, pz = z0 + j * HALF, h = heightAt(i, j, y), far = Math.hypot(px - x, pz - z) + 4 * Math.max(0, Math.abs(h - y) - 0.3); if (far < low && h >= least && free(px, pz, wide, h) && !(i && j && i < w - 1 && j < d - 1 && h === high[j * w + i] && slopes(i, j))) { low = far; best = { i, j, y: h }; } } return best; };
  /** Looks for a way, some of it each time it is asked to go on. `a`: [x, z, feet], `b`: [x, z, how high, or left out for the highest floor there]. Returns what `find` returns. */
  function* search(a, b) {
    const ya = a[2] ?? floor(a[0], a[1], Infinity), yb = b[2] ?? floor(b[0], b[1], Infinity), start = nodeBy(a[0], a[1], ya), goal = nodeBy(b[0], b[1], yb); if (!start || !goal) return null;
    // (A place is a point of the net and a storey of it.)
    const idOf = (i, j, y) => (j * w + i) * LEVELS + ((Math.round(y / FLOOR) % LEVELS) + LEVELS) % LEVELS, all = new Map(), heap = [], less = (i, j, y) => (Math.hypot(i - goal.i, j - goal.j) * HALF + Math.abs(y - goal.y) * 0.6) * 1.25;
    const push = (f, one) => { let k = heap.push([f, one]) - 1; const it = heap[k]; while (k) { const up = (k - 1) >> 1; if (heap[up][0] <= f) break; heap[k] = heap[up]; k = up; } heap[k] = it; }, pop = () => { const top = heap[0], one = heap.pop(); if (heap.length) { let k = 0; for (;;) { let c = 2 * k + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c += 1; if (heap[c][0] >= one[0]) break; heap[k] = heap[c]; k = c; } heap[k] = one; } return top[1]; };
    const first = { ...start, cost: 0, from: null, done: false }; all.set(idOf(start.i, start.j, start.y), first); push(0, first); let end = null, turns = 0;
    while (heap.length) {
      const n = pop(); if (n.done) continue; n.done = true; if (n.i === goal.i && n.j === goal.j && Math.abs(n.y - goal.y) < 1) { end = n; break; } turns += 1; if (turns % 24 === 0) yield turns;
      for (let q = -1; q <= 1; q += 1) for (let p = -1; p <= 1; p += 1) {
        if (!p && !q) continue; const i = n.i + 2 * p, j = n.j + 2 * q; if (i < 0 || j < 0 || i >= w || j >= d) continue; const x = x0 + i * HALF, z = z0 + j * HALF, mx = x0 + (n.i + p) * HALF, mz = z0 + (n.j + q) * HALF, mid = heightAt(n.i + p, n.j + q, n.y); let y = heightAt(i, j, mid); if (y < least || mid < least || Math.abs(y - n.y) > MOST || Math.abs(mid - n.y) > MOST) continue;
        // (Where something is built, or it goes up or down, each step of it counts.)
        const near = Math.max(Math.abs(mid - n.y), Math.abs(y - mid)) > 0.2 || over(x, z, y) > -1e9 || over(mx, mz, mid) > -1e9; if (near) { if (all.get(idOf(i, j, y))?.done) continue; y = steps(x0 + n.i * HALF, z0 + n.j * HALF, x, z, n.y); if (y === null) continue; } const tight = near && hard, rise = Math.abs(y - n.y);
        const id = idOf(i, j, y), was = all.get(id); if (was?.done) continue; const cost = n.cost + every * (p && q ? Math.SQRT2 : 1) + rise * 0.5; if (was && was.cost <= cost) continue; if ((i && j && i < w - 1 && j < d - 1 && over(x, z, y) < y - 0.05 && slopes(i, j)) || (!near && !free(mx, mz, wide, mid)) || !free(x, z, wide, y)) continue; const kept = cost + (edge(x, z, 0.7, y) ? every * 1.5 : 0) + (tight ? 8 : 0); if (was && was.cost <= kept) continue; const one = { i, j, y, cost: kept, from: n, done: false }; all.set(id, one); push(kept + less(i, j, y), one);
      }
    }
    if (!end) return null; const raw = [[b[0], b[1], yb]]; for (let n = end; n; n = n.from) raw.push([x0 + n.i * HALF, z0 + n.j * HALF, n.y]); raw.push([a[0], a[1], ya]); raw.reverse();
    const out = [raw[0]]; for (let k = 0; k < raw.length - 1;) { let to = k + 1; for (let far = Math.min(raw.length - 1, k + 28); far > to; far -= far - k > 10 ? 4 : 1) { const y = steps(raw[k][0], raw[k][1], raw[far][0], raw[far][1], raw[k][2], true); if (y !== null && !hard && Math.abs(y - raw[far][2]) < 0.5) { to = far; break; } } out.push(raw[to]); k = to; yield turns; }
    out.long = out.reduce((sum, p, n) => (n ? sum + Math.hypot(p[0] - out[n - 1][0], p[1] - out[n - 1][1]) : 0), 0); return out;
  }
  return { search, /** As `find` above; each point of the way says how high it is too: [x, z, y]. */ find(a, b) { const run = search(a, b); for (;;) { const { value, done } = run.next(); if (done) return value; } } };
};
/** What of a way is still before him: from the point on it nearest to him. (`y`: how high he is, for a way that winds over itself.) */
export const wayLeft = (way, x, z, y = null) => {
  if (!way || way.length < 2) return way; let best = 1, least = 1e9, at = way[0]; for (let n = 1; n < way.length; n += 1) { const [ax, az] = way[n - 1], dx = way[n][0] - ax, dz = way[n][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), p = [ax + dx * t, az + dz * t]; if (way[n].length > 2) p.push(way[n - 1][2] + (way[n][2] - way[n - 1][2]) * t); const far = Math.hypot(p[0] - x, p[1] - z, y === null || p.length < 3 ? 0 : p[2] - y); if (far <= least) { least = far; best = n; at = p; } }
  const out = [at, ...way.slice(best)]; out.off = least; out.long = out.reduce((sum, p, n) => (n ? sum + Math.hypot(p[0] - out[n - 1][0], p[1] - out[n - 1][1]) : 0), 0); return out;
};
