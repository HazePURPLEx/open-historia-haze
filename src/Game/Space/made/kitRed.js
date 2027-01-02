/*! Open Historia — made worlds: what a small colony builds of the earth it stands on: round houses, vaults, rings, and what stands beside them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For kit.js (`kit: "red"`). Walls laid down layer by layer by a machine, thick and rounded, a pale brow over every band of windows, sand blown against their feet. Drawn like all else there, in the sun and air of whatever world they stand on.
// `dyes` of the description: `earth` (the walls), `brow` (pale rims), `sand` (what lies against them), so that the same house is red on a red world and grey on a grey one. Metres; the middle at 0, 0, the door at -z. They want level ground: `flat` with them in `finds`. The larger buildings: kitRedWorks.js.
import { leafy } from "./leaves.js";
import { clamp, hash, mix, rgb, step } from "./noise.js";
import { createNet, OF } from "./net.js";
import { worksShapes } from "./kitRedWorks.js";

export const TURN = Math.PI * 2, PALE = "#aaa59b", STEEL = "#565a5e", IRON = "#3a3d42", INK = "#23262c", OCHRE = "#a07c42", RUST = "#84452f", BLUE = "#4a5868", SEA = "#3f5a68", CREAM = "#c4b9a3", PLATE = "#8f8a7f", FRAME = "#b5afa4", TAN = "#a98a72", WARM = "#ffc88c", DARK = "#15171a";
const known = new Map(), LAYER = 0.085; export const tone = (hex, k = 1) => { if (!known.has(hex)) known.set(hex, rgb(hex)); return known.get(hex).map((v) => v * k); };
/** Which way something looks that stands at that angle round a middle: its own -z outwards. */
export const outAt = (a) => Math.atan2(Math.cos(a), -Math.sin(a));

/** What the shapes are put together with, each in a frame of its own that can be put anywhere (`at`). `d`: the dyes; `fine`: 1 near by, then less. */
export const yard = (n, d, fine, seed, move = (p) => p) => {
  const near = fine > 0.7, mid = fine > 0.3, some = (many, least = 3) => Math.max(least, Math.round(many * fine)), sides = (r) => some(clamp((r * TURN) / 0.38, 14, 88), r > 2 ? 12 : 6), dye = (hue, k) => (typeof hue === "string" ? tone(hue, k) : hue);
  const it = {
    n, d, fine, near, mid, seed, some, sides, move,
    /** The same, standing there: its front turned by `turn`. */
    at(x, z, turn = 0, y = 0) { const c = Math.cos(turn), s = Math.sin(turn); return yard(n, d, fine, seed, ([a, b, e]) => move([x + c * a - s * e, y + b, z + s * a + c * e])); },
    luck: (k, j = 0) => hash(k, j, seed),
    sheet(tell, nu, nv, hue, kind = OF.plain, more = {}) { n.sheet((u, v) => move(tell(u, v)), nu, nv, hue, kind, more); return it; },
    /** Something round whose width goes with its height, [[y, r], …], each edge of it sharp if `hard`. */
    lathe(rows, hue, kind = OF.plain, { x = 0, z = 0, many = 0, hard = false, ...more } = {}) {
      const go = (list) => { const m = list.length - 1, tell = (v) => { const t = clamp(v) * m, k = Math.min(m - 1, Math.floor(t)); return [mix(list[k][0], list[k + 1][0], t - k), mix(list[k][1], list[k + 1][1], t - k)]; }; it.sheet((u, v) => { const [y, r] = tell(v), a = -u * TURN; return [x + Math.cos(a) * r, y, z + Math.sin(a) * r]; }, many || sides(Math.max(...list.map((one) => one[1]))), m, hue, kind, more); };
      if (hard) for (let k = 1; k < rows.length; k += 1) go([rows[k - 1], rows[k]]); else go(rows); return it;
    },
    /** A bar through points, round, as thick as `r` (or thinner to its end, `r2`). */
    bar(points, r, hue, { kind = OF.plain, r2 = r, many = 7, shut = false } = {}) {
      const all = points.map(move), m = all.length - 1, way = (k) => { const a = all[shut ? (k + m) % m : Math.max(0, k - 1)], b = all[shut ? (k + 1) % m : Math.min(m, k + 1)], w = b.map((v, i) => v - a[i]), l = Math.hypot(...w) || 1; return w.map((v) => v / l); }, frames = []; let side = null;
      for (let k = 0; k <= m; k += 1) { const w = way(k), from = side || (Math.abs(w[1]) < 0.9 ? [w[2], 0, -w[0]] : [1, 0, 0]), dot = from.reduce((sum, v, i) => sum + v * w[i], 0), s = from.map((v, i) => v - w[i] * dot), l = Math.hypot(...s) || 1; side = s.map((v) => v / l); frames.push([side, [w[1] * side[2] - w[2] * side[1], w[2] * side[0] - w[0] * side[2], w[0] * side[1] - w[1] * side[0]]]); }
      const round = Math.max(3, Math.round(many * Math.sqrt(fine))); n.sheet((u, v) => { const t = clamp(v) * m, k = Math.min(m - 1, Math.floor(t)), f = t - k, a = u * TURN, q = mix(r, r2, clamp(v)), p = (j) => all[j].map((c, i) => c + (frames[j][0][i] * Math.cos(a) + frames[j][1][i] * Math.sin(a)) * q), p0 = p(k), p1 = p(k + 1); return p0.map((c, i) => mix(c, p1[i], f)); }, round, m, hue, kind, kind === OF.lamp ? { skin: () => [0, 0] } : {}); return it;
    },
    /** A hewn or pressed block round its middle, its edges worn by so much. */
    block([x, y, z], [w, h, l], worn, hue, kind = OF.plain, turn = 0) { const c = Math.cos(turn), s = Math.sin(turn), flat = dye(hue); n.block((a, b, e) => { const p = (a - 0.5) * w, q = (e - 0.5) * l; return move([x + c * p - s * q, y + (b - 0.5) * h, z + s * p + c * q]); }, [w, h, l], worn, () => flat, kind); return it; },
    ball([x, y, z], r, hue, kind = OF.plain, flat = 1) { const m = some(10, 5); return it.sheet((u, v) => { const a = u * TURN, b = (v - 0.5) * Math.PI; return [x + Math.cos(a) * Math.cos(b) * r, y + Math.sin(b) * r * flat, z + Math.sin(a) * Math.cos(b) * r]; }, m + 2, Math.max(3, Math.round(m * 0.6)), hue, kind); },
    /** A ring of a bar, upright and looking to -z, or lying (`lies`). */
    hoop([x, y, z], r, thick, hue, { lies = false, many = 24, kind = OF.plain } = {}) { const m = some(many, 8); return it.bar(Array.from({ length: m + 1 }, (_, k) => { const a = (k / m) * TURN; return lies ? [x + Math.cos(a) * r, y, z + Math.sin(a) * r] : [x + Math.cos(a) * r, y + Math.sin(a) * r, z]; }), thick, hue, { many: 5, shut: true, kind }); },
    /** A flat round plate, lying or looking to -z. */
    disc([x, y, z], r, hue, kind = OF.plain, { lies = false, r0 = 0, skin = null } = {}) { return it.sheet((u, v) => { const a = u * TURN, q = mix(r0, r, v); return lies ? [x + Math.cos(a) * q, y, z + Math.sin(a) * q] : [x + Math.cos(a) * q, y + Math.sin(a) * q, z]; }, sides(r), r > 3 && near ? 5 : 1, hue, kind, skin ? { skin } : {}); },
  };
  return it;
};

// ---- Walls ----
/** How a wall of earth looks: each layer a little otherwise, darker where something has run down, and sand thrown up against it `dusty` metres high. `where(u, v)`: [metres along it, metres up it, how high that is]. */
export const earthen = (s, where, { k = 1, runs = 0.3, dusty = 0, top = 9 } = {}) => {
  const a = tone(s.d.earth, k), b = a.map((v, i) => v * [1.18, 1.26, 1.32][i]), dust = tone(s.d.sand, 1.02), w = s.luck(91) * 9;
  return { hue: (u, v) => { const [x, , y] = where(u, v), t = step(-0.3, 0.9, Math.sin(y * 1.9 + 0.5 * Math.sin(x * 0.4 + w))), run = step(0.45, 0.95, 0.6 * Math.sin(x * 3.1 + Math.sin(y * 2 + w)) + 0.5 * Math.sin(x * 1.3 + w)) * step(0, top * 0.6, y) * runs, d = dusty ? 0.85 * step(1, 0.05, y / dusty + 0.35 * Math.sin(x * 1.7 + w) * Math.sin(x * 0.8)) : 0; return a.map((v, i) => mix(mix(v, b[i], t * 0.45) * (1 - run), dust[i], d)); }, skin: (u, v) => [where(u, v)[1] / LAYER, 8.119] };
};
const along = (rows) => { const sum = [0]; for (let k = 1; k < rows.length; k += 1) sum.push(sum[k - 1] + Math.hypot(rows[k][0] - rows[k - 1][0], rows[k][1] - rows[k - 1][1])); return sum; };
const tellOf = (rows, v) => { const t = clamp(v) * (rows.length - 1), k = Math.min(rows.length - 2, Math.floor(t)); return rows[k].map((a, i) => mix(a, rows[k + 1][i], t - k)); };
/** Rows of [height, width] with others between them, so that colour has points to lie on. */
const closer = (rows, by) => rows.slice(0, -1).flatMap((a, k) => { const b = rows[k + 1], m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / by)); return Array.from({ length: m }, (_, j) => [mix(a[0], b[0], j / m), mix(a[1], b[1], j / m)]); }).concat([rows.at(-1)]);
/** A round wall laid down by a machine, along rows of [height, radius] from below. */
export const cast = (s, rows, { sand = false, ...as } = {}) => {
  const all = s.near ? closer(rows, 0.45) : rows, sum = along(all), far = all.map((one, k) => [...one, sum[k]]), wide = Math.max(...rows.map((one) => one[1])), at = (u, v) => { const [y, , l] = tellOf(far, v); return [u * TURN * wide, l, y]; }, { hue, skin } = earthen(s, at, { top: rows.at(-1)[0], ...as });
  const bumps = s.near ? 0.02 : 0, w = s.luck(92) * 9, tell = (u, v) => { const [y, r] = tellOf(all, v), q = r + bumps * Math.sin(u * TURN * 5 + v * 4 + w) * Math.sin(v * 7 + w), a = -u * TURN; return [Math.cos(a) * q, y, Math.sin(a) * q]; };
  if (sand) { s.n.as("sand"); s.sheet(tell, s.sides(wide), all.length - 1, tone(s.d.sand, 0.95)); s.n.as(null); } else s.sheet(tell, s.sides(wide), all.length - 1, hue, OF.plain, { skin }); return s;
};
/** The pale brow over a band of windows: it keeps falling sand and the high sun off. */
export const lip = (s, r, y, out = 0.14, high = 0.24) => { s.n.as("plaster"); s.lathe([[y, r - 0.46], [y, r + out], [y + high, r + out + 0.02], [y + high + 0.05, r - 0.04]], tone(s.d.brow), OF.plain, { hard: true, many: s.sides(r) }); s.n.as(null); return s; };
const pane = (s, tell, nu, nv, k, { hang = 0.5, dark = false } = {}) => s.sheet(tell, nu, nv, dark ? tone("#2c343c") : (u, v) => tone(WARM, k * (0.5 + 0.6 * v) * (Math.abs(u - 0.5) > hang ? 0.45 + 0.16 * Math.sin(u * 95) : 1)), dark ? OF.shell : OF.lamp, dark ? {} : { skin: () => [0, 0] });
/** Windows right round a house, set back under its brow. `free`: so far to both sides of the door there are none. */
export const bands = (s, r, y, { high = 1, free = 0, piers = 3, lively = 0.62 } = {}) => {
  const many = Math.max(piers, Math.round((TURN * r) / 1.35 / piers)) * piers, inner = r - 0.42, one = TURN / many, a0 = -Math.PI / 2 + one / 2, off = (a) => Math.abs((((a + Math.PI / 2 + Math.PI) % TURN) + TURN) % TURN - Math.PI) * r;
  s.disc([0, y, 0], r + 0.05, tone(s.d.brow, 0.85), OF.plain, { lies: true, r0: inner - 0.05 }); if (!s.mid) { s.lathe([[y, inner], [y + high, inner]], tone(WARM, 0.5), OF.lamp, { skin: () => [0, 0] }); }
  if (free) { const d = free / r + one * 1.1, where = (u, v) => [u * 2 * d * r, v * high + y, v * high + y], { hue, skin } = earthen(s, where, { k: 0.95, runs: 0 }); s.sheet((u, v) => { const a = -Math.PI / 2 + mix(d, -d, u); return [Math.cos(a) * (r - 0.03), y + high * v, Math.sin(a) * (r - 0.03)]; }, s.some(14, 5), s.some(4, 1), hue, OF.plain, { skin }); }
  for (let k = 0; k < many; k += 1) {
    const a = a0 + k * one, b = a + one, big = k % piers === 0; if (off(a) >= free) { const p = s.at(Math.cos(a) * r, Math.sin(a) * r, outAt(a), y); if (big) p.block([0, high / 2, 0.16], [0.46, high + 0.06, 0.72], 0.07, tone(s.d.earth, 0.84 + 0.2 * s.luck(k, 3))); else if (s.near) p.block([0, high / 2, 0.3], [0.07, high, 0.16], 0.012, STEEL); }
    if (off(b) < free || !s.mid) continue; const live = s.luck(k, Math.round(y * 9)) < lively, h = (j) => s.luck(k * 7 + j, Math.round(y * 9) + 5), arc = (u, q = inner) => { const e = mix(a, b, u); return [Math.cos(e) * q, Math.sin(e) * q]; };
    pane(s, (u, v) => { const [p, q] = arc(u); return [p, y + v * high, q]; }, s.near ? 16 : 2, s.near ? 4 : 1, 0.45 + 0.7 * h(1), { hang: s.near ? [0.22, 0.3, 0.36, 0.6][Math.floor(h(2) * 4)] : 0.6, dark: !live }); if (s.near && live && h(3) > 0.5) { const down = h(4) > 0.5 ? 0.25 : 0.45; s.sheet((u, v) => { const [p, q] = arc(u, inner + 0.05); return [p, y + high * (1 - v * down), q]; }, 3, 1, tone("#8a8378", 0.9)); }
  } return s;
};
/** A door's or window's outline: straight up to `spring`, then half a round. `t` from 0 to 1: [x, y]. */
export const arch = (w, spring) => (t) => { if (t < 0.22) return [-w / 2, (spring * t) / 0.22]; if (t > 0.78) return [w / 2, (spring * (1 - t)) / 0.22]; const a = Math.PI * (1 - (t - 0.22) / 0.56); return [Math.cos(a) * (w / 2), spring + Math.sin(a) * (w / 2)]; };
/** The lock of a house, a short vault that sticks out, its door set back under a pale rim: its face lies at 0, `deep` behind it the wall. */
export const porch = (s, hue = STEEL, deep = 2.4) => {
  const w = 1.28, h = 1.32, over = arch(2 * w, h), way = arch(1.2, 1.35), rim = arch(2 * w + 0.18, h), low = (p) => [p[0], p[1] < 0.01 ? -0.4 : p[1]], where = (u, v) => [v * deep, u * 5.6, over(u)[1]], { hue: own, skin } = earthen(s, where, { runs: 0, dusty: 0.9 });
  const m = s.some(30, 9); s.sheet((u, v) => { const [x, y] = low(over(u)); return [x, y, v * deep]; }, m, s.near ? 6 : 1, own, OF.plain, { skin }); s.n.as("plaster"); const brow = tone(s.d.brow), face = (a, b, z0, z1, k = 1) => s.sheet((u, v) => { const p = low(a(u)), q = low(b(u)); return [mix(p[0], q[0], v), mix(p[1], q[1], v), mix(z0, z1, v)]; }, m, 1, tone(s.d.brow, k));
  face(rim, way, -0.14, -0.14); face(rim, rim, -0.14, 0.12); void brow; s.n.as(null);
  s.sheet((u, v) => { const [x, y] = low(way(u)); return [x, y, mix(-0.14, 0.18, v)]; }, m, 1, STEEL); s.sheet((u, v) => { const [x, y] = way(u); return [x * v, mix(0.9, y, v), 0.16]; }, m, 1, hue); if (!s.mid) return s;
  s.disc([0, 1.42, 0.13], 0.19, tone(WARM, 1.1), OF.lamp, { skin: () => [0, 0] }); s.block([0, 0.03, -0.55], [2, 0.2, 1.1], 0.04, TAN); if (!s.near) return s;
  s.hoop([0, 1.42, 0.13], 0.2, 0.03, IRON, { many: 20 }).hoop([0.4, 1, 0.09], 0.08, 0.014, IRON, { many: 12 }); s.bar([[0, 2.72, 0], [0, 2.8, -0.42], [0, 2.7, -0.5]], 0.022, IRON, { many: 5 }); return light(s, 0, 2.62, -0.5);
};
/** A small lamp that hangs. */
export const light = (s, x, y, z, r = 0.1) => { s.lathe([[y - 0.02, 0.01], [y - 0.01, r * 1.35], [y + 0.05, r * 1.35], [y + 0.1, 0.01]], IRON, OF.plain, { x, z, many: 10 }); return s.ball([x, y - 0.04, z], r, "#ffd9a8", OF.lamp, 0.7); };
/** Sand blown up against a round foot; none before the door, which lies `free` metres to both sides of -z. */
export const drifts = (s, r, { free = 1.5, high = 0.42, wide = 1.3 } = {}) => {
  if (!s.mid) return s; const gap = free / r, w = s.luck(93) * 9, a = (u) => -Math.PI / 2 + mix(gap, TURN - gap, u); s.n.as("sand"); s.sheet((u, v) => { const e = a(1 - u), ends = free > 0.05 ? Math.min(1, Math.min(u, 1 - u) * r * 2.6) : 1, h = (high + 0.16 * Math.sin(e * 3 + w) + 0.05 * Math.sin(e * 11)) * (0.25 + 0.75 * ends), q = r - 0.15 + (wide + 0.35 * Math.sin(e * 2 + w)) * v; return [Math.cos(e) * q, (h + 0.14) * (1 - v) ** 1.9 - 0.14, Math.sin(e) * q]; }, s.some(r * 9, 18), s.near ? 7 : 3, tone(s.d.sand)); s.n.as(null); return s;
};
/** The same along a straight foot, from a to b, blown up on the side to the left of that way. */
export const banked = (s, [ax, az], [bx, bz], high = 0.4, wide = 1.2) => { if (!s.mid) return s; const l = Math.hypot(bx - ax, bz - az), px = (bz - az) / l, pz = -(bx - ax) / l, w = s.luck(94, Math.round(ax + az)) * 9; s.n.as("sand"); s.sheet((u, v) => { const ends = Math.min(1, Math.min(u, 1 - u) * l * 0.6), h = (high + 0.12 * Math.sin(u * l * 1.1 + w)) * ends, q = -0.15 + (wide + 0.3 * Math.sin(u * l * 0.7 + w)) * (0.3 + 0.7 * ends) * v; return [mix(ax, bx, u) + px * q, (h + 0.14) * (1 - v) ** 1.9 - 0.14, mix(az, bz, u) + pz * q]; }, s.some(l * 1.6, 6), s.near ? 6 : 3, tone(s.d.sand)); s.n.as(null); return s; };

// ---- What stands on and beside them ----
export const vent = (s, x, y, z, r = 0.15, high = 0.8) => (s.mid ? s.lathe([[y - 0.2, r], [y + high, r]], STEEL, OF.plain, { x, z, many: s.near ? 12 : 6 }).lathe([[y + high - 0.06, r * 1.5], [y + high + 0.02, r * 1.6], [y + high + r, r * 0.3], [y + high + r, 0.01]], IRON, OF.plain, { x, z, many: s.near ? 12 : 6 }) : s);
export const redLamp = (s, x, y, z, r = 0.08) => s.ball([x, y, z], r, "#ff4a2a", OF.lamp);
export const aerial = (s, x, y, z, high) => { if (s.mid) s.bar([[x, y, z], [x, y + high, z]], 0.03, FRAME, { many: 5 }); return redLamp(s, x, y + high + 0.05, z); };
export const barrel = (s, x, z, hue = BLUE) => { if (!s.mid) return s; const rows = [[-0.02, 0.29], [0.02, 0.31], [0.3, 0.3], [0.32, 0.325], [0.36, 0.3], [0.6, 0.3], [0.62, 0.325], [0.66, 0.3], [0.9, 0.31], [0.93, 0.29], [0.88, 0.27], [0.88, 0.01]]; s.n.as("plaster", true); s.lathe(rows, tone(hue), OF.plain, { x, z, many: s.some(20, 8) }); s.n.as(null); return s; };
export const tank = (s, x, z, r = 0.52, high = 1.62) => { s.lathe([[-0.1, r * 0.96], [0.12, r], [high - 0.27, r], [high - 0.07, r * 0.7], [high, 0.01]], PALE, OF.metal, { x, z, many: s.sides(r) + 4 }); if (s.near) s.lathe([[high * 0.55, r + 0.012], [high * 0.55 + 0.12, r + 0.012]], OCHRE, OF.plain, { x, z, many: 24 }); return s; };
export const crate = (s, x, y, z, [w, h, l] = [1, 0.8, 0.7], turn = 0, hue = PALE) => { s.n.as("plaster", true); s.block([x, y + h / 2, z], [w, h, l], 0.035, hue, OF.plain, turn); s.n.as(null); return s; };
/** Two pipes up the side of a house and over its first brow. */
export const climbs = (s, r, y, a) => { if (s.mid) for (const [k, hue] of [PALE, SEA].entries()) { const e = a + (k * 0.22) / r, c = Math.cos(e), z = Math.sin(e), up = y - 0.3 * k; s.bar([[c * (r + 0.3), -0.3, z * (r + 0.3)], [c * (r + 0.3), up - 0.15, z * (r + 0.3)], [c * (r + 0.18), up, z * (r + 0.18)], [c * (r - 0.5), up + 0.35, z * (r - 0.5)]], 0.055 - 0.01 * k, hue, { kind: OF.metal }); } return s; };
/** What stands against its wall, one beside the other: "tank", "drum", "box". */
export const chest = (s, r, a, ...what) => { for (const [k, one] of what.entries()) { const b = a + (k * 1.25) / r, x = Math.cos(b) * (r + 0.95), z = Math.sin(b) * (r + 0.95); if (one === "tank") tank(s, x, z); if (one === "drum") barrel(s, x, z, [BLUE, OCHRE, RUST][Math.floor(s.luck(k, 95) * 3)]); if (one === "box") crate(s, x, 0, z, [1, 0.8, 0.7], outAt(b)); } return s; };
/** A tree of the gardens. */
export const tree = (s, x, y, z, high, r, hue = s.d.crown, seed = 1) => { const top = y + high - r, dark = tone(hue, 0.55), pale = tone(hue, 1.05); s.bar([[x, y - 0.2, z], [x + 0.1 * r, mix(y, top, 0.5), z], [x - 0.05, top, z + 0.06 * r]], 0.05 + 0.035 * r, "#5b4636", { r2: 0.05, many: 6 }); if (s.near) for (let k = 0; k < 4; k += 1) { const a = k * 1.7 + seed; s.bar([[x, mix(y, top, 0.72), z], [x + Math.cos(a) * r * 0.55, top + 0.15 * r, z + Math.sin(a) * r * 0.55]], 0.03, "#5b4636", { many: 4, r2: 0.012 }); } leafy(s.n, OF, s.move([x, top, z]), r * 0.9, { many: s.some(64, 9), size: (0.5 + 0.28 * r) / Math.sqrt(Math.max(0.25, s.fine)), seed, hue: (t) => dark.map((v, i) => mix(v, pale[i], t)), low: -0.5 }); return s; };
/** Low green heaps on a bed: [x, z, how large] each. */
export const greens = (s, y, spots) => { if (!s.mid) return s; const a = tone("#35502a", 0.7), b = tone("#7f9a4c"); for (const [k, [x, z, r]] of spots.entries()) leafy(s.n, OF, s.move([x, y + r * 0.3, z]), r * 0.8, { many: s.near ? 11 : 5, size: r * (s.near ? 1 : 1.5), seed: k * 3 + 2, name: k % 3 ? "twig" : "fern", hue: (t) => a.map((v, i) => mix(v, b[i], t)), low: -0.1 }); return s; };
export const GLASS = "#9db7b8", clear = { skin: () => [0, 9] };
/** A dome of glass in a frame: `ribs` up and rings round, its foot at y. */
export const glazed = (s, r, high, y, { ribs = 12, rings = [0.02, 0.42, 0.85], thick = 0.05 } = {}) => {
  const on = (a, e, k = 1) => [Math.cos(a) * Math.cos(e) * r * k, y + Math.sin(e) * high * k, Math.sin(a) * Math.cos(e) * r * k]; for (let k = 0; k < ribs; k += 1) { const a = (k / ribs) * TURN, m = s.some(9, 4); s.bar(Array.from({ length: m + 1 }, (_, j) => on(a, (j / m) * (Math.PI / 2))), thick, FRAME, { many: 5 }); }
  if (s.mid) for (const e of rings) s.hoop([0, y + Math.sin(e) * high, 0], r * Math.cos(e), thick * 0.8, FRAME, { lies: true, many: 40 }); s.ball([0, y + high, 0], 0.18, IRON); s.sheet((u, v) => on(-u * TURN, v * (Math.PI / 2), 0.995), s.sides(r), s.some(9, 4), GLASS, OF.glass, clear); return s;
};

// ---- The houses ----
/** A round house, each storey a smaller stone on the one below. Gives how wide each storey is and how high its roof begins. */
export const pebble = (s, r, floors, { h = 2.85, door = true, hue = BLUE, k = 1 } = {}) => {
  const wide = (j) => r * Math.sqrt(Math.max(0.05, 1 - (j / (floors + 0.8)) ** 2)); cast(s, [[-0.6, r * 1.07], [0.1, r * 1.045], [0.55, r * 1.02], [0.85, r]], { dusty: 1.3, k, runs: 0 }); drifts(s, r * 1.03, { free: door ? 1.5 : 0 });
  for (let j = 0; j < floors; j += 1) { const y = 0.85 + j * h, w = wide(j), up = Math.min(w * 0.93, wide(j + 1)), m = s.near ? 8 : s.mid ? 5 : 3; bands(s, w, y, { free: door && !j ? 1.45 : 0 }); lip(s, w, y + 1); cast(s, Array.from({ length: m + 1 }, (_, q) => { const t = q / m, e = (t * Math.PI) / 2; return [y + 1.27 + (h - 1.27) * Math.sin(e) ** 0.9, mix(w + 0.03, up, 1 - Math.cos(e))]; }), { k: k * (1 + 0.03 * (j % 2)) }); }
  const y = 0.85 + floors * h, w = Math.min(wide(floors - 1) * 0.93, wide(floors)), q = w * 0.55, b = y + w * 0.24 + 0.12; cast(s, [[y, w], [y + w * 0.16, w * 0.84], [y + w * 0.25, w * 0.58]], { k, runs: 0 });
  s.n.as("plaster"); s.lathe([[y + w * 0.2, w * 0.66], [y + w * 0.24, w * 0.68], [y + w * 0.24 + 0.22, w * 0.66], [y + w * 0.24 + 0.24, w * 0.52]], tone(s.d.brow), OF.plain, { hard: true, many: s.sides(w * 0.7) }); s.n.as(null); s.sheet((u, v) => { const a = -u * TURN, e = (v * Math.PI) / 2; return [Math.cos(a) * q * Math.cos(e), b + q * 0.5 * Math.sin(e), Math.sin(a) * q * Math.cos(e)]; }, s.sides(q), s.some(6, 3), tone(WARM, 0.62), OF.lamp, { skin: () => [0, 0] });
  if (s.near) { for (let j = 0; j < 8; j += 1) { const a = (j / 8) * TURN; s.bar(Array.from({ length: 6 }, (_, t) => { const e = (t / 5) * (Math.PI / 2); return [Math.cos(a) * (q + 0.03) * Math.cos(e), b + (q * 0.5 + 0.03) * Math.sin(e), Math.sin(a) * (q + 0.03) * Math.cos(e)]; }), 0.035, FRAME, { many: 4 }); } s.hoop([0, b + q * 0.36, 0], q * 0.72, 0.03, FRAME, { lies: true }); }
  if (door) porch(s.at(0, -r - 1.25), hue); return { wide, y };
};
const small = (s) => { pebble(s, 3.3, 1, { hue: OCHRE }); climbs(s, 3.3, 2.1, 0.5); chest(s, 3.4, 2.5, "tank"); vent(s, 1.5, 3.6, 1.1, 0.14); };
const round = (s) => { const { y } = pebble(s, 4.5, 2, { hue: BLUE }); climbs(s, 4.5, 2.1, 2.7); chest(s, 4.6, 0.35, "drum", "box"); vent(s, -1.3, y, 2, 0.16); aerial(s, 1.7, y - 0.1, 1.6, 2.4); };
const tall = (s) => { const { y } = pebble(s, 5.4, 4, { hue: SEA }); climbs(s, 5.4, 2.1, 0.2); chest(s, 5.5, 2.9, "tank", "tank"); vent(s, -1, y + 0.1, 1.6, 0.16, 0.7); aerial(s, 1.3, y - 0.1, 1.3, 3.1); };
/** One long vault of earth, glass along its ridge, its ends under pale rims, a wall of light in each; `front` false: the end at z0 is left open. */
export const vaulted = (s, x, half, z0, z1, h, { ribs = 5, front = true, k = 1, power = 0.76, slit = 0.1, sill = 1.05 } = {}) => {
  const f = (t, o = 0) => [x - Math.cos(t * Math.PI) * (half + o), Math.max(0, Math.sin(t * Math.PI)) ** power * (h + o)], long = z1 - z0, girth = (half + h) * 1.5;
  for (const [a, b] of [[0, 0.5 - slit], [0.5 + slit, 1]]) { const where = (u, v) => [v * long, mix(a, b, u) * girth, f(mix(a, b, u))[1]], { hue, skin } = earthen(s, where, { k, dusty: 1.3, top: h }); s.sheet((u, v) => { const t = mix(a, b, u), [p, y] = f(t); return [p, t === 0 || t === 1 ? -0.5 : y - 0.02, mix(z0, z1, v)]; }, s.some(18, 5), s.near ? Math.round(long / 0.7) : s.mid ? 6 : 1, hue, OF.plain, { skin }); }
  s.sheet((u, v) => { const [p, y] = f(mix(0.5 - slit, 0.5 + slit, u)); return [p, y - 0.08, mix(z0, z1, v)]; }, 6, s.near ? 16 : 1, (_, v) => tone(WARM, 0.62 + 0.12 * Math.sin(v * 31)), OF.lamp, { skin: () => [0, 0] });
  if (s.mid) for (const t of [0.5 - slit, 0.5 + slit]) { const [p, y] = f(t); s.block([p, y + 0.02, (z0 + z1) / 2], [0.2, 0.15, long], 0.03, STEEL); } if (s.near) for (let j = 1; j < 9; j += 1) s.bar(Array.from({ length: 5 }, (_, t) => [...f(mix(0.5 - slit, 0.5 + slit, t / 4)), mix(z0, z1, j / 9)]), 0.035, FRAME, { many: 4 });
  for (let j = 0; j < ribs; j += 1) { const rim = j === 0 || j === ribs - 1, m = s.some(26, 9); if (!rim && !s.mid) continue; s.n.as(rim ? "plaster" : null); s.bar(Array.from({ length: m + 1 }, (_, t) => { const [p, y] = f(t / m, 0.05); return [p, t === 0 || t === m ? -0.4 : y, mix(z0, z1, j / (ribs - 1))]; }), rim ? 0.25 : 0.17, tone(rim ? s.d.brow : s.d.earth, rim ? 1 : 0.88 * k), { many: 9 }); s.n.as(null); }
  for (const e of front ? [-1, 1] : [1]) {
    const z = e < 0 ? z0 + 0.72 : z1 - 0.72, bar = (p, q, w, l) => s.block([x + p, q, z + e * 0.05], [w, l, 0.18], 0.015, STEEL); pane(s, (u, v) => { const [p, y] = f(u); return [x + (p - x) * 0.985, mix(sill, Math.max(sill, y), v), z]; }, s.some(28, 9), s.near ? 6 : 1, 0.85); const where = (u, v) => [u * 2 * half, v * sill, v * sill], { hue, skin } = earthen(s, where, { k, dusty: 0.9, runs: 0 }); s.sheet((u, v) => [x + mix(-half, half, u), mix(-0.45, sill, v), z + e * 0.06], s.some(16, 2), s.near ? 4 : 1, hue, OF.plain, { skin });
    if (!s.mid) continue; s.n.as("plaster"); s.block([x, sill + 0.02, z + e * 0.08], [2 * half - 0.3, 0.12, 0.34], 0.03, tone(s.d.brow)); s.n.as(null); for (let j = 0; j < 5; j += 1) { const p = (-0.66 + 0.33 * j) * half, top = h * (1 - (p / half) ** 2) ** (power / 2); bar(p, (sill + top) / 2, 0.11, top - sill); } bar(0, h * 0.61, 2 * half * 0.77, 0.11);
  } return s;
};
/** A window in a sleeve that stands out of the wall, a plate over it that keeps falling sand off. Its foot at 0, the wall behind it at 0. */
export const eye = (s, w, h, { thick = 0.17, out = 0.18, hue = null } = {}) => {
  const c = hue || tone(s.d.brow); pane(s, (u, v) => [(u - 0.5) * w, v * h, -0.05], 2, 2, 0.95); if (!s.mid) return s; if (!hue) s.n.as("plaster"); for (const e of [-1, 1]) { s.block([e * (w / 2 + thick / 2), h / 2, -out / 2 + 0.05], [thick, h + 2 * thick, out + 0.3], 0.02, c); s.block([0, h / 2 + e * (h / 2 + thick / 2), -out / 2 + 0.05], [w + 0.02, thick, out + 0.3], 0.02, c); } s.n.as(null);
  if (s.near) { s.block([0, h / 2, -0.08], [0.05, h, 0.04], 0.006, INK); s.block([0, h / 2, -0.08], [w, 0.05, 0.04], 0.006, INK); } return s;
};
const long = (s) => {
  const half = 3.9, L = 7; vaulted(s, 0, half, -L, L, 4.5, { ribs: 6, power: 0.8, slit: 0.08 }); for (const e of [-1, 1]) { for (const z of [-3.9, 0, 3.9]) eye(s.at(e * (half * 0.985 + 0.06), z + 0.7, (e * Math.PI) / 2, 1), 1.15, 0.75, { out: 0.3, hue: tone(STEEL) }); banked(s, e < 0 ? [-half, -L + 0.2] : [half, L - 0.2], e < 0 ? [-half, L - 0.2] : [half, -L + 0.2]); }
  porch(s.at(0, -L - 0.7), OCHRE, 1.6); vent(s, 1.9, 3.7, 3.6, 0.17, 1.1); tank(s, -half - 1, 5.2);
};
/** Homes dug into their own bank of earth like a small crater, and in its lee a garden under glass. */
const ring = (s) => {
  const R = 6, r = R - 1.3, y = 3.98; cast(s, [[-0.5, R + 2.75], [0.1, R + 2.15], [0.75, R + 1.1], [1.25, R + 0.12]], { sand: true }); bands(s, R, 1.25, { free: 1.5 }); lip(s, R, 2.25); cast(s, [[2.52, R + 0.03], [2.95, R - 0.05], [3.5, R - 0.5], [3.95, R - 1.15]]); s.n.as("plaster"); s.lathe([[y - 0.06, r + 0.18], [y + 0.2, r + 0.18], [y + 0.22, r - 0.12], [1.6, r - 0.12]], tone(s.d.brow), OF.plain, { hard: true }); s.n.as("grass"); s.disc([0, 2.6, 0], r - 0.1, tone("#5f7a34"), OF.plain, { lies: true }); s.n.as(null);
  glazed(s, r, 2.5, y + 0.2); for (const [k, [x, z, h, q]] of [[-1.6, 1.4, 3, 1.15], [1.9, 0.9, 2.8, 1.05], [0.1, -1.9, 2.6, 1]].entries()) tree(s, x, 2.6, z, h, q, s.d.crown, k + 3); greens(s, 2.6, Array.from({ length: 14 }, (_, k) => { const a = k * 2.4, q = Math.sqrt(0.1 + 0.8 * s.luck(k, 96)) * (r - 0.6); return [Math.cos(a) * q, Math.sin(a) * q, 0.3 + 0.25 * s.luck(k, 97)]; })); porch(s.at(0, -R - 2.5), BLUE, 3.6);
};
/** Three round houses grown together and a garden under glass, one door for all. */
const homes = (s) => {
  pebble(s.at(-1.7, 2.5), 4.35, 3, { door: false }); pebble(s.at(3.65, -0.6), 2.95, 2, { door: false, k: 1.07 }); pebble(s.at(0, -3.4), 2.75, 1, { hue: BLUE, k: 0.94 }); const g = s.at(4.15, 4.7), r = 2.35; cast(g, [[-0.5, r + 0.2], [0.3, r + 0.12], [0.75, r + 0.05]], { dusty: 1.2, runs: 0 }); drifts(g, r + 0.15, { free: 0, high: 0.3 }); g.n.as("plaster"); g.lathe([[0.72, r + 0.12], [0.86, r + 0.12], [0.88, r - 0.2], [0.4, r - 0.2]], tone(s.d.brow), OF.plain, { hard: true }); g.n.as(null); g.disc([0, 0.6, 0], r - 0.15, "#3a261c", OF.plain, { lies: true });
  greens(g, 0.6, Array.from({ length: 12 }, (_, k) => { const a = k * 2.4, q = (0.3 + 0.6 * s.luck(k, 98)) * (r - 0.4); return [Math.cos(a) * q, Math.sin(a) * q, 0.3]; })); tree(g, 0, 0.5, 0.2, 2.4, 0.9, s.d.crown, 5); glazed(g, r, 2.5, 0.84, { ribs: 8, thick: 0.04, rings: [0.02, 0.5, 0.95] }); vent(s, -2.9, 9.5, 4.2, 0.16); aerial(s, -0.4, 9.3, 3.6, 3);
};

// ---- Beside the roads (roads.js puts them there) ----
/** A lamp on a low post: its light goes down and to all sides. */
const post = (s) => { s.lathe([[-0.4, 0.2], [0.06, 0.2], [0.1, 0.12], [0.12, 0.05]], TAN, OF.plain, { many: s.some(12, 6) }); s.bar([[0, 0, 0], [0, 2.5, 0]], 0.05, IRON, { r2: 0.035, many: 7 }); s.lathe([[2.42, 0.05], [2.46, 0.24], [2.5, 0.25], [2.6, 0.06], [2.62, 0.01]], IRON, OF.plain, { many: s.some(16, 7) }); s.lathe([[2.28, 0.01], [2.3, 0.1], [2.38, 0.14], [2.45, 0.13]], "#ffd9a8", OF.lamp, { many: s.some(14, 6), skin: () => [0, 0] }); };
/** A broken stone half in the ground, in the colour of the piece: of whatever ground it lies on. */
const kerb = (seed) => (s) => {
  const h = (k) => hash(k, 1, seed), w = 0.21 + 0.07 * h(1), l = 0.30 + 0.12 * h(2), up = 0.20 + 0.06 * h(4), turn = (h(3) - 0.5) * 0.5, c = Math.cos(turn), d = Math.sin(turn), cuts = [[0.08 * (h(5) - 0.5), 1, 0.08 * (h(6) - 0.5), 0.72], ...Array.from({ length: 11 }, (_, k) => { const y = k < 5 ? 0.08 : 0.58, a = ((k < 5 ? k / 5 : (k - 5) / 6) + 0.10 * h(k + 9)) * TURN, r = Math.sqrt(1 - y * y); return [Math.cos(a) * r, y, Math.sin(a) * r, 0.74 + 0.20 * h(k + 22)]; })]; s.n.as("rock");
  // (Its two poles lie at its ends, in the ground, so that nothing gathers on top of it.)
  s.sheet((u, v) => { const a = -u * TURN, e = (v - 0.5) * Math.PI, q = Math.cos(e), x = Math.cos(a) * q, y = Math.sin(a) * q, z = Math.sin(e); let k = 1.2; for (const [p, o, r, far] of cuts) { const t = x * p + y * o + z * r; if (t > 0.05) k = Math.min(k, far / t); } const X = x * k * w, Z = z * k * l; return [X * c + Z * d, Math.max(-0.16, y * k * up * 1.3), Z * c - X * d]; }, s.near ? 20 : s.mid ? 10 : 6, s.near ? 12 : s.mid ? 6 : 4, (u) => { const t = mix(0.6, 1, clamp(Math.sin(-u * TURN) * 1.6)); return [t, t, t]; }, OF.own); s.n.as(null);
};
/** A flat slab to walk on, pressed from the same ground. */
const slab = (seed) => (s) => { const h = (k) => hash(k, 2, seed); s.n.as("stone"); s.block([0.06 * (h(1) - 0.5), -0.05, 0], [1.16 + 0.22 * h(2), 0.17, 0.62 + 0.07 * h(3)], 0.03, [1.05, 1.05, 1.05], OF.own, (h(4) - 0.5) * 0.14); s.n.as(null); };
/** What two wheels have pressed into it: short pieces of each, which overlap and follow the ground; hardly higher than it. */
const wheels = (s) => { for (const e of [-1, 1]) s.sheet((u, v) => [e * 0.78 + (u - 0.5) * 0.36, 0.034 + 0.012 * Math.sin(u * Math.PI), (v - 0.5) * 0.58], s.near ? 4 : 2, 1, (u) => { const k = mix(1.25, 0.95, Math.sin(u * Math.PI)); return [k, k, k]; }, OF.own); };

const DYES = { earth: ["#86412a"], brow: ["#cdbb9c"], sand: ["#b0623a"], crown: ["#e08a2c"] };
/** How a shape of these is made: `tell(s)` with a yard of its own. */
const made = (d, tell, seed) => (fine) => { const n = createNet(); tell(yard(n, d, fine, seed)); return n.done(); };
/** How much level ground each asks for (`flat` of `finds`), and how far its door lies from its middle. */
export const ROOM = Object.freeze({ "red-small": [9, 5.8], "red-round": [10, 6.9], "red-tall": [11, 7.9], "red-long": [12, 8.9], "red-ring": [13, 9.7], "red-homes": [12, 8.6], "red-water": [13, 9], "red-power": [12.5, 9.2], "red-mine": [12.5, 9.2], "red-works": [12.5, 8.2], "red-lab": [13, 9.2], "red-shipyard": [11, 7], "red-port": [13.5, 9.2], "red-garrison": [12, 7.7], "red-park": [14, 11.1], "red-air": [12.5, 9] });
export const redShapes = (dyes = {}) => {
  const d = Object.fromEntries(Object.entries({ ...DYES, ...(dyes.earth || dyes.brow || dyes.sand || dyes.crown ? Object.fromEntries(Object.entries(dyes).filter(([name]) => name in DYES)) : null) }).map(([name, [hex]]) => [name, hex])), house = [60, 190, 900, 5000], large = [75, 240, 1100, 7000], of = (tell, seed) => made(d, tell, seed);
  return {
    "red-small": [of(small, 3), house, true, [[0, 0, 3.5], [0, -4, 1.2]]], "red-round": [of(round, 5), house, true, [[0, 0, 4.7], [0, -5.2, 1.2]]], "red-tall": [of(tall, 7), house, true, [[0, 0, 5.6], [0, -6.1, 1.2]]], "red-long": [of(long, 11), house, true, [{ x: 0, z: 0, w: 3.9, d: 7.7 }]], "red-ring": [of(ring, 13), house, true, [[0, 0, 7.2], [0, -7.6, 1.2]]], "red-homes": [of(homes, 17), house, true, [[-1.7, 2.5, 4.5], [3.65, -0.6, 3.1], [0, -3.4, 2.9], [4.15, 4.7, 2.5], [0, -6.6, 1.2]]],
    ...Object.fromEntries(Object.entries(worksShapes()).map(([name, [tell, solid]], k) => [`red-${name}`, [of(tell, 31 + k * 4), large, true, solid]])),
    "red-lamp": [of(post, 2), [40, 130, 500], true, 0.2], ...Object.fromEntries([0, 1, 2].map((k) => [`red-kerb${k}`, [of(kerb(k + 3), k), [30, 90, 200], true, 0.3]])), ...Object.fromEntries([0, 1, 2].map((k) => [`red-slab${k}`, [of(slab(k + 3), k), [30, 90, 200], false, 0]])), "red-wheels": [of(wheels, 1), [40, 120, 0], false, 0],
  };
};
