/*! Open Historia — made worlds, crowds: where people can walk and what they can do there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. Any place gives its people this and nothing else:
//   points  [[x, y, z, r]]: where ways meet; r: how wide it is free round about there
//   ways    [[a, b, wide]]: straight from one point to another
//   spots   [{ x, y, z, turn, does, ring }]: somebody stands or sits there and looks to where `turn` points. `does`: what for (a word the people's own description knows: seat, view, counter, stall,
//           door, tram, talk, screen, tend). A door is where one goes in and out of sight. `ring`: those who stand together. Whoever sits is in the seat, not before it.
//   solids  [{ x, z, r } or { x, z, w, d, turn }]: what stands in the way, round or as a turned box (half as wide and half as deep)
//   open    (x, z, room), if there is one: whether nothing solid is nearer than that, for what isn't among the solids
//   trams   [{ round, from, to, doors: [spots with x, y, z, turn] }]: in each round of so many seconds one stands there from `from` to `to`
const CELL = 6, ROOM = 0.27;
const key = (x, z) => Math.floor(x / CELL) * 100003 + Math.floor(z / CELL);
const apart = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - ax - dx * t, z - az - dz * t); };
/** How far a point lies outside of something solid (under 0: in it). */
export const outOf = (one, x, z) => { if (one.r) return Math.hypot(x - one.x, z - one.z) - one.r; const c = Math.cos(one.turn || 0), s = Math.sin(one.turn || 0), dx = x - one.x, dz = z - one.z, a = Math.abs(c * dx + s * dz) - one.w, b = Math.abs(-s * dx + c * dz) - one.d; return a > 0 && b > 0 ? Math.hypot(a, b) : Math.max(a, b); };

/** The work of createPlace, a little at a time. */
export function* placed({ points, ways, spots = [], solids = [], trams = [], open = null }) {
  const many = points.length, ends = points.map(() => []), edges = ways.map(([a, b, wide], n) => { const [ax, ay, az] = points[a], [bx, by, bz] = points[b], long = Math.hypot(bx - ax, bz - az); ends[a].push(n); ends[b].push(n); return { n, a, b, wide, long, ax, ay, az, bx, by, bz, dx: (bx - ax) / long, dz: (bz - az) / long }; });
  const over = new Map(), under = new Map(), note = (map, x0, z0, x1, z1, one) => { for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i += 1) for (let j = Math.floor(z0 / CELL); j <= Math.floor(z1 / CELL); j += 1) { const k = i * 100003 + j; if (!map.has(k)) map.set(k, []); map.get(k).push(one); } };
  for (const e of edges) { const r = e.wide / 2 + 0.5; note(over, Math.min(e.ax, e.bx) - r, Math.min(e.az, e.bz) - r, Math.max(e.ax, e.bx) + r, Math.max(e.az, e.bz) + r, e); } for (const [x, y, z, r = 0] of points) if (r) note(over, x - r, z - r, x + r, z + r, { disc: true, x, y, z, r }); for (const one of solids) { const r = (one.r || Math.hypot(one.w, one.d)) + 0.6; note(under, one.x - r, one.z - r, one.x + r, one.z + r, one); }
  const none = [];
  /** Whether somebody can stand there: on a way or where ways meet. */
  const paved = (x, z, room = ROOM) => { for (const e of over.get(key(x, z)) || none) { if (e.disc) { if (Math.hypot(x - e.x, z - e.z) <= e.r - room) return true; continue; } const s = (x - e.ax) * e.dx + (z - e.az) * e.dz; if (s >= 0 && s <= e.long && Math.abs((x - e.ax) * -e.dz + (z - e.az) * e.dx) <= e.wide / 2 - room) return true; } return false; };
  const free = (x, z, room = ROOM) => { for (const one of under.get(key(x, z)) || none) if (outOf(one, x, z) < room) return false; return !open || open(x, z, room); };
  // To a point from all those round about it: how far, and by which way first. Worked out when somebody first wants to go there, and kept for the next ones.
  const NIGH = 260, KEEP = 700, known = new Map(), leads = (to, all_ = false) => {
    let it = known.get(to); if (it && (it.whole || !all_)) return it; it = { far: new Float32Array(many).fill(1e9), first: new Int16Array(many).fill(-1), whole: all_ }; if (known.size >= KEEP) known.delete(known.keys().next().value); known.set(to, it); const { far, first } = it, queue = [];
    const put = (n, d) => { let k = queue.length; queue.push([d, n]); while (k) { const up = (k - 1) >> 1; if (queue[up][0] <= d) break; [queue[k], queue[up]] = [queue[up], queue[k]]; k = up; } }, take = () => { const top = queue[0], last = queue.pop(); if (queue.length) { queue[0] = last; for (let k = 0; ;) { let a = 2 * k + 1; if (a >= queue.length) break; if (a + 1 < queue.length && queue[a + 1][0] < queue[a][0]) a += 1; if (queue[a][0] >= queue[k][0]) break; [queue[k], queue[a]] = [queue[a], queue[k]]; k = a; } } return top; };
    far[to] = 0; put(to, 0); while (queue.length) { const [d0, n0] = take(); if (d0 > far[n0] + 1e-3) continue; if (!all_ && d0 > NIGH) break; for (const w of ends[n0]) { const e = edges[w], n = e.a === n0 ? e.b : e.a, d = d0 + e.long; if (d < far[n] - 1e-3) { far[n] = d; first[n] = w; put(n, d); } } } return it;
  }, reached = (from, to) => { const it = leads(to); return it.far[from] < 1e9 || it.whole ? it : leads(to, true); };
  // Where one leaves the way for each spot. (Nearest way from which nothing solid lies between; a seat is reached from in front of it.)
  const wrong = [], leg = (ax, az, bx, bz) => { const l = Math.hypot(bx - ax, bz - az), n = Math.ceil(l / 0.2); for (let k = 0; k <= n; k += 1) if (!free(ax + ((bx - ax) * k) / (n || 1), az + ((bz - az) * k) / (n || 1), 0.2)) return false; return true; };
  const asked = [...spots, ...trams.flatMap((tram, t) => tram.doors.map((one) => ({ ...one, does: "aboard", tram: t })))], found = []; for (let n = 0; n < asked.length; n += 1) { const spot = asked[n]; if (n % 4 === 0) yield; found.push(((() => {
    const sits = spot.does === "seat" || spot.does === "cafe", ahead = sits ? [0.62, 0.76, 0.9, 1.05].find((d) => free(spot.x + Math.sin(spot.turn) * d, spot.z - Math.cos(spot.turn) * d, 0.2)) ?? 0.62 : 0, fx = spot.x + Math.sin(spot.turn) * ahead, fz = spot.z - Math.cos(spot.turn) * ahead; let best = null;
    for (const e of edges) { const s = Math.max(0.05, Math.min(e.long - 0.05, (fx - e.ax) * e.dx + (fz - e.az) * e.dz)), side = (fx - e.ax) * -e.dz + (fz - e.az) * e.dx, k = Math.max(-1, Math.min(1, side / Math.max(0.1, e.wide / 2 - 0.45))) * (e.wide / 2 - 0.45), bx = e.ax + e.dx * s - e.dz * k, bz = e.az + e.dz * s + e.dx * k, d = Math.hypot(bx - fx, bz - fz); if (best && d >= best.d) continue; if (d > 13 || !leg(bx, bz, fx, fz)) continue; best = { d, e: e.n, s, k, bx, bz }; }
    if (!best && spot.does === "stall" && free(spot.x, spot.z, 0.2)) return { ...spot, y: spot.y ?? 0, does: "post", post: true, sits: false, edge: -1, who: null }; /* (shut in behind their stall: whoever sells there is there from the first moment and stays) */ if (!best) { wrong.push(`no way leads to ${spot.does} ${n} at ${spot.x.toFixed(1)}, ${spot.z.toFixed(1)}`); return null; } return { ...spot, y: spot.y ?? 0, sits, fx, fz, edge: best.e, s: best.s, k: best.k, bx: best.bx, bz: best.bz, who: null };
  })())); } const all = found.filter(Boolean); all.forEach((one, n) => { one.n = n; });
  const by = {}, rings = {}; for (const one of all) { (by[one.does] ||= []).push(one); if (one.ring !== undefined) (rings[one.ring] ||= []).push(one); }
  return { points, edges, ends, spots: all, by, rings, trams, solids, wrong, paved, free, far: (a, b) => reached(a, b).far[a], first: (a, b) => reached(a, b).first[a],
    /** How high the way is on which somebody stands who was at `y` before. */
    level(x, z, y) { let best = y, off = 1e9; for (const e of over.get(key(x, z)) || none) { let h = e.y; if (!e.disc) { const s = (x - e.ax) * e.dx + (z - e.az) * e.dz; if (s < -0.5 || s > e.long + 0.5 || Math.abs((x - e.ax) * -e.dz + (z - e.az) * e.dx) > e.wide / 2 + 0.3) continue; h = e.ay + (e.by - e.ay) * Math.max(0, Math.min(1, s / e.long)); } else if (Math.hypot(x - e.x, z - e.z) > e.r) continue; const d = Math.abs(h - y); if (d < off) { off = d; best = h; } } return best; },
    height(e, s) { const t = Math.max(0, Math.min(1, s / e.long)); return e.ay + (e.by - e.ay) * t; }, /** (For whoever stands beside the ways, on the leg to a spot.) */ onLeg: (one, x, z) => apart(x, z, one.bx, one.bz, one.fx, one.fz) < 0.45 || (one.sits && apart(x, z, one.x, one.z, one.fx, one.fz) < 0.3) };
}
export const createPlace = (of) => { const work = placed(of); for (;;) { const { done, value } = work.next(); if (done) return value; } };
