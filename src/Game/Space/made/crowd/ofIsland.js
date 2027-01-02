/*! Open Historia — made worlds, crowds: what an island town gives its people © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. An island has no streets that are said anywhere: it has land, stairs, jetties and squares. This finds the ways between its sights (doings/way.js, the same one that leads him there), makes a net of them, and takes what stands about in the town for what people
// do there: a rack with fish is somewhere to work, a bench somewhere to sit, a house has a door. What place.js takes comes out of it. `folk` is a town's own word (doings/liss/folk.js):
//   many   how many live there
//   hubs   [[x, z]]: where people go besides the sights
//   work   { shape: { does, at: [[a, b, look]], most, all } }: beside each such thing, a to its right and b behind it, and which way one looks there, against the thing's own turn. The first of `at` that can be reached counts, or with `all` each; `most`: at so many of these things only
//   rings  { shape: [[a, b]] }: three stand together there and talk
//   spots  [{ does, at: [x, z], turn }]: anything else
import { createTrails } from "../doings/way.js";
import { placed } from "./place.js";

const EACH = 1.4, NEAR = 1.15, STEP = 0.3;
/** `say`: the world; `land`: its land.js; `clear`: made.solid()'s; `goals`: [[x, z]], the sights; `box`: as for the ways. */
function* netting({ say, land: own_, clear, goals, folk, box, sea = own_.sea ?? 0 }) {
  // (How high the land is costs most of all this, and the same spot is asked for again and again: kept for each eighth of a metre.)
  const [X0, X1, Z0, Z1] = box, FINE = 8, W = Math.ceil((X1 - X0) * FINE) + 1, high = new Float32Array(W * (Math.ceil((Z1 - Z0) * FINE) + 1)).fill(NaN), land = { tread: own_.tread, height(x, z) { const i = Math.round((x - X0) * FINE), j = Math.round((z - Z0) * FINE), n = j * W + i; if (i < 0 || i >= W || n < 0 || n >= high.length) return own_.height(x, z); if (Number.isNaN(high[n])) high[n] = own_.height(x, z); return high[n]; } };
  const floor = (x, z, feet = 1e9) => Math.max(land.height(x, z), land.tread(x, z, feet));
  const fits = (x, z, r, y) => { const to = clear(x, z, r, y); return !to.tight && Math.abs(to.x - x) + Math.abs(to.z - z) < 0.06; };
  /** Straight from one point to another: how high it is at the end, or null where something stands or it is too steep. */
  const straight = (ax, az, y, bx, bz) => { const l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(l / STEP)); for (let k = 1; k <= n; k += 1) { const x = ax + ((bx - ax) * k) / n, z = az + ((bz - az) * k) / n, h = floor(x, z, y); if (Math.abs(h - y) > 0.3 || h < sea + 0.05 || !fits(x, z, 0.25, h)) return null; y = h; } return y; };

  const points = [], ways = [], has = new Set(), cells = new Map(), cellOf = (x, z) => Math.floor(x / 4) * 100003 + Math.floor(z / 4);
  const near = (x, z, y, far) => { let best = -1, least = far; const r = Math.ceil(far / 4); for (let i = -r; i <= r; i += 1) for (let j = -r; j <= r; j += 1) for (const n of cells.get(cellOf(x + i * 4, z + j * 4)) || []) { const d = Math.hypot(points[n][0] - x, points[n][2] - z); if (d < least && Math.abs(points[n][1] - y) < 0.3 + d * 0.8) { least = d; best = n; } } return best; };
  const point = (x, y, z) => { const n = points.length, k = cellOf(x, z); points.push([x, y, z, 0]); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(n); return n; };
  /** How wide it is there across a way that goes along (dx, dz). */
  const wideAt = (x, y, z, dx, dz) => { let wide = 1.9; for (const half of [0.8, 1.15, 1.5]) { if ([half, -half].some((o) => { const h = floor(x - dz * o, z + dx * o, y); return Math.abs(h - y) > 0.3 || !fits(x - dz * o, z + dx * o, 0.3, h); })) break; wide = half * 2 + 0.5; } return wide; };
  const join = (a, b) => { const key = Math.min(a, b) * 65536 + Math.max(a, b); if (a === b || has.has(key)) return; has.add(key); const [ax, ay, az] = points[a], [bx, by, bz] = points[b], l = Math.hypot(bx - ax, bz - az) || 1, dx = (bx - ax) / l, dz = (bz - az) / l; ways.push([a, b, Math.min(...[0, 0.5, 1].map((t) => wideAt(ax + (bx - ax) * t, ay + (by - ay) * t, az + (bz - az) * t, dx, dz)))]); };
  /** Puts a way into the net: where it comes close to one that is there already, both are one. */
  const lay = (way) => { let last = near(way[0][0], way[0][1], way[0][2], NEAR); if (last < 0) last = point(way[0][0], way[0][2], way[0][1]); for (let k = 1; k < way.length; k += 1) { const [ax, az, ay] = way[k - 1], [bx, bz, by] = way[k], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / EACH)); for (let q = 1; q <= n; q += 1) { const x = ax + ((bx - ax) * q) / n, z = az + ((bz - az) * q) / n, y = floor(x, z, ay + ((by - ay) * q) / n + 0.35); let to = near(x, z, y, NEAR); if (to < 0) to = point(x, y, z); join(last, to); last = to; } } return last; };

  // From one sight to the next, always to the one that lies nearest to those that are joined already.
  const trails = createTrails({ land: land.height, over: land.tread, least: sea - 0.1, clear, box }), left = [...goals, ...(folk.hubs || [])], inside = [left.shift()], missed = [];
  while (left.length) { let best = null; for (const to of left) for (const from of inside) { const d = Math.hypot(from[0] - to[0], from[1] - to[1]); if (!best || d < best.d) best = { d, from, to }; } left.splice(left.indexOf(best.to), 1); const way = yield* trails.search([...best.from.slice(0, 2)], [...best.to.slice(0, 2)]); if (way) { lay(way); inside.push(best.to); } else missed.push(best.to); }

  // What there is to do: a short way of its own leads to each spot that lies off the net.
  const spots = [], short = (ax, ay, az, x, z, y, d) => { const k = Math.max(0.2, (d - 1.0) / d), ex = ax + (x - ax) * k, ez = az + (z - az) * k; lay([[ax, az, ay], [ex, ez, floor(ex, ez, y + 0.3)]]); };
  function* reach(x, z, y) {
    const n = near(x, z, y, 16); if (n >= 0) { const [ax, ay, az] = points[n], d = Math.hypot(ax - x, az - z), end = straight(ax, az, ay, x, z); if (end !== null && Math.abs(end - y) < 0.35) { if (d > 1.6 || Math.abs(ay - y) > 0.3) short(ax, ay, az, x, z, y, d); return true; } }
    // (Not straight: then by the same ways as he goes.)
    let best = null; for (const [ax, ay, az] of points) { const d = Math.hypot(ax - x, az - z) + Math.abs(ay - y) * 2; if (d < 45 && (!best || d < best.d)) best = { d, ax, ay, az }; } if (!best) return false; const way = yield* trails.search([best.ax, best.az, best.ay], [x, z, y], 110); if (!way || way.long > 90 || Math.abs(way.at(-1)[2] - y) > 0.4) return false;
    const [bx, bz, by] = way.at(-2), d = Math.hypot(bx - x, bz - z); lay(way.slice(0, -1)); if (d > 1.6) short(bx, by, bz, x, z, y, d); return true;
  }
  function* spot(does, x, z, turn, more = {}) { const y = floor(x, z), sits = does === "seat" || does === "cafe", c = does === "cafe" ? -0.95 : sits ? 0.75 : 0, fx = x + Math.sin(turn) * c, fz = z - Math.cos(turn) * c; if (y < sea + 0.05 || (!sits && !fits(x, z, 0.22, y)) || spots.some((it) => Math.hypot(it.x - x, it.z - z) < 0.55) || !(yield* reach(fx, fz, floor(fx, fz)))) return false; spots.push({ x, y, z, turn, does, ...more }); return true; }
  const stands = ({ at: [x, z], turn = 0, size = 1 }, [a, b, look = 0]) => { const t = (turn * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t); return [x + (a * c - b * s) * size, z + (a * s + b * c) * size, t + look]; }; let ring = 0;
  for (const [shape, own] of Object.entries(folk.work || {})) { const all = say.finds.filter((one) => one.shape.replace(/\d+$/, "") === shape || one.shape === shape); let had = 0; for (const one of all) { if (had >= (own.most ?? 1e9)) break; let any = false; for (const at of own.at) { const [x, z, turn] = stands(one, at); yield; if (yield* spot(own.does, x, z, turn)) { any = true; if (!own.all) break; } } if (any) had += 1; } }
  for (const [shape, list] of Object.entries(folk.rings || {})) for (const one of say.finds.filter((it) => it.shape === shape)) for (const at of list) { const [x, z] = stands(one, at); yield; ring += 1; for (let k = 0; k < 3; k += 1) { const a = ring * 1.7 + k * 2.094; yield* spot("talk", x + Math.sin(a) * 0.62, z - Math.cos(a) * 0.62, a + Math.PI, { ring }); } }
  for (const { does, at: [x, z], turn } of folk.spots || []) yield* spot(does, x, z, turn);
  // Short pieces in one line become one: whoever walks looks a few steps ahead. Where ways bend or meet, the ground between them is counted in (a point's fourth number).
  const at = points.map(() => []); ways.forEach((way, n) => { at[way[0]].push(n); at[way[1]].push(n); }); const used = new Set(), long = [], other = (n, from) => (ways[n][0] === from ? ways[n][1] : ways[n][0]);
  const inLine = (chain) => { const [ax, ay, az] = points[chain[0]], [bx, by, bz] = points[chain.at(-1)], dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz; if (l2 > 400) return false; for (const n of chain.slice(1, -1)) { const [x, y, z] = points[n], t = ((x - ax) * dx + (z - az) * dz) / l2; if (t < 0 || t > 1 || Math.hypot(x - ax - dx * t, z - az - dz * t) > 0.3 || Math.abs(y - ay - (by - ay) * t) > 0.12) return false; } return true; };
  const follow = (from, first) => { let chain = [from], wide = 9, n = first; for (;;) { used.add(n); const last = chain.at(-1), next = other(n, last); if (chain.length > 1 && !inLine([...chain, next])) { long.push([chain[0], last, wide]); chain = [last]; wide = 9; } chain.push(next); wide = Math.min(wide, ways[n][2]); const on = at[next].length === 2 ? at[next].find((it) => !used.has(it)) : undefined; if (on === undefined) { long.push([chain[0], next, wide]); return; } n = on; } };
  points.forEach((_, from) => { if (at[from].length !== 2) for (const n of at[from]) if (!used.has(n)) follow(from, n); }); ways.forEach(([a], n) => { if (!used.has(n)) follow(a, n); });
  const kept = new Map(), name = (n) => { if (!kept.has(n)) kept.set(n, kept.size); return kept.get(n); }; const lines = long.filter(([a, b]) => a !== b).map(([a, b, wide]) => { for (const n of [a, b]) points[n][3] = Math.max(points[n][3], Math.min(2, wide / 2 + 0.45)); return [name(a), name(b), wide]; });
  const cm = (v) => Math.round(v * 100) / 100; return { points: [...kept.keys()].map((n) => points[n].map(cm)), ways: lines.map(([a, b, wide]) => [a, b, cm(wide)]), spots: spots.map((one) => ({ ...one, x: cm(one.x), y: cm(one.y), z: cm(one.z), turn: cm(one.turn) })), missed };
}
/** A number for all that the net hangs on. As long as it is the same, a net that was worked out before still fits (scripts/space-age/liss-planet/folk.mjs works them out and keeps them, since it takes seconds). In millimetres: what comes out of a sine or a power isn't the same to the last digit in every browser. */
export const markOf = ({ say, goals, folk, box }) => { let h = 2166136261; for (const c of JSON.stringify([say.land, say.finds, say.treads, say.grows, goals, folk, box], (_, v) => (typeof v === "number" ? Math.round(v * 1000 + 0.0137) : v))) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0).toString(36); };
/** The net alone, in one go. */
export const netOfIsland = (of) => { const work = netting(of); for (;;) { const { done, value } = work.next(); if (done) return value; } };
function* placing({ kept = null, ...of }) {
  const { land, clear } = of, sea = land.sea ?? 0, known = new Map(), ROOMS = [0.08, 0.2, 0.3, 0.45, 0.9], net = kept?.mark === markOf(of) ? kept : yield* netting(of);
  /** How much room there is round about a point, in steps, asked for each quarter of a metre once. */
  const roomAt = (x, z) => { const i = Math.round(x * 4), j = Math.round(z * 4), key = i * 65536 + j; let got = known.get(key); if (got === undefined) { const a = i / 4, b = j / 4, y = Math.max(land.height(a, b), land.tread(a, b, 1e9)); got = 0; if (y > sea + 0.05) for (const r of ROOMS) { const to = clear(a, b, r, y); if (to.tight || Math.abs(to.x - a) + Math.abs(to.z - b) > 0.06) break; got = r; } known.set(key, got); } return got; };
  const place = yield* placed({ ...net, open: (x, z, room) => roomAt(x, z) >= Math.min(0.9, room) }); place.winds = true; return place;
}
export const placeOfIsland = (of) => { const work = placing(of); for (;;) { const { done, value } = work.next(); if (done) return value; } };
/** The same a little at a time, so that no picture has to wait for it. `each`: milliseconds at a time. */
export const placeOfIslandBy = async (of, each = 8) => { const work = placing(of); for (;;) { const till = performance.now() + each; while (performance.now() < till) { const { done, value } = work.next(); if (done) return value; } await new Promise((go) => { setTimeout(go, 0); }); } };
