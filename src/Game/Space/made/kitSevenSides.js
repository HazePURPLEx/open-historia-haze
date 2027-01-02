/*! Open Historia — made worlds: what lies along the walls of the hall of the seven: the windows into the sea, and the lit hollows under the rows © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For kitSeven.js, which says where the wall and the rows are. The windows are rooms of water three metres deep: their own corals on the sand, and the animals that swim in the canals outside (wildlife/: the same shapes and dyes, laid here as still
// light, for a kit's shape can't swim). In metres round the middle of the hall.
import { hash, mix } from "./noise.js";
import { leafy } from "./leaves.js";
import { blend, createNet, OF } from "./net.js";
import { FISH } from "./wildlife/kinds.js";
import { fishShape } from "./wildlife/fish.js";

const TURN = Math.PI * 2, less = (many, fine, least = 3) => Math.max(least, Math.round(many * fine)), WHITE = { white: true }, UP = () => [0, 1, 0];
const PEARL = "#eef1ee", GOLD = "#c79a4a", SOFT = "#ffe2b0", GLOW = "#19d6d0", SHELL = "#fffaf2", DEEP = "#173f49", LEAF = blend([[0, "#0c2a2b", 0.8], [0.45, "#1c5350"], [0.8, "#4d837a"], [1, "#a3bfb2"]]);
const put = (b, r, y) => [Math.sin(b) * r, y, Math.cos(b) * r], arch = (t, w, spring) => [-Math.cos(t * Math.PI) * w, spring + Math.sin(t * Math.PI) * w];
const dyed = (hex, k = 1) => blend([[0, hex, k], [1, hex, k]])(0), over = (a, b, t) => a.map((v, i) => mix(v, b[i], Math.max(0, Math.min(1, t))));
/** Up one side of an arched opening, over it and down the other: t from 0 to 1. */
const round = (w, y0, spring) => (t) => (t < 0.2 ? [-w, mix(y0, spring, t / 0.2)] : t > 0.8 ? [w, mix(spring, y0, (t - 0.8) / 0.2)] : arch((t - 0.2) / 0.6, w, spring));
/** A round frame along it. */
const frame = (n, fine, at, edge, spring, w, out, thick, more) => n.sheet((u, v) => { const [x, y] = edge(v), c = u * TURN, q = 1 + (Math.cos(c) * thick) / w; return at(x * q, y > spring ? spring + (y - spring) * q : y, out + Math.sin(c) * thick * 1.1); }, less(8, fine, 4), less(40, fine, 10), GOLD, OF.metal, more);

// —— The sea behind the glass ——
/** One of their fish, as long as `long`; `at(x, y, o)`: a point of the window; `way`: which way it looks, `turn`: how far towards the glass, `curl`: how it bends. */
const fish = (n, at, kind, [x, y, o], long, way, turn, curl, fine, bright) => {
  const { dyes } = FISH[kind], g = fishShape(FISH[kind], fine), p = g.attributes.position, on = g.attributes.on, P = [], F = [], H = [], [back, side, belly, line, skin, edge, glow] = ["back", "side", "belly", "line", "skin", "edge", "glow"].map((k) => dyed(dyes[k]));
  for (let i = 0; i < p.count; i += 1) {
    const s = p.getZ(i), bend = curl * (s + 0.5) ** 2, wave = on.getZ(i) ? 0.035 * on.getY(i) * Math.sin(on.getX(i) * 17 + x) : 0, a = p.getX(i) + bend, along = -s * Math.cos(turn) - a * Math.sin(turn), out = -s * Math.sin(turn) + a * Math.cos(turn); P.push(at(x + way * along * long, y + (p.getY(i) + wave) * long, o + out * long)); F.push([0, 0.3, 1]);
    if (on.getZ(i)) { const v = on.getY(i); H.push(over(over(skin, glow, 0.35), edge, v ** 2).map((c) => c * bright * (0.55 + 0.6 * v))); } else { const h = Math.sin(on.getY(i) * TURN), bar = dyes.bars ? 0.5 + 0.5 * Math.sin(on.getX(i) * dyes.bars * TURN) : 0; H.push(over(over(over(belly, side, (h + 0.7) * 1.4), back, (h - 0.35) * 2.4 + bar * 0.5 * (h > -0.4 ? 1 : 0)), line, Math.abs(h - 0.3) < 0.2 ? 0.75 : 0).map((c) => c * bright * (0.62 + 0.45 * Math.max(0, h)))); }
  }
  n.mesh(P, F, H, [...g.index.array]); g.dispose();
};
/** A lantern bell (wildlife/bells.js) in the middle of its beat. */
const bell = (n, at, [x, y, o], size, lot, fine) => {
  const skin = dyed("#cfeae6", 0.20), rib = dyed("#f6fbf6", 0.50), glow = dyed(lot % 2 ? "#ffbf74" : "#3fe6e0", 0.46), heart = dyed(lot % 2 ? "#5cf0a8" : "#6fd8ff", 0.62), band = dyed("#f3c3a6", 0.42), to = (a, b, c) => at(x + (a * Math.cos(0.3) + b * Math.sin(0.3)) * size, y + (b * Math.cos(0.3) - a * Math.sin(0.3)) * size, o + c * size);
  const dome = (u, v) => { const a = u * TURN, lobe = Math.cos(a * 8), w = v * (1 + 0.09 * lobe * v ** 4), q = w * 1.52, r = Math.sin(q) * (1 - 0.12 * v) * (1 - 0.05 * lobe * v * v) + 0.05 * Math.max(0, v - 0.75), h = Math.cos(q) * 0.72 - 0.10 * Math.max(0, v - 0.7) * 2; return [Math.cos(a) * r * 0.5, h * 0.5, Math.sin(a) * r * 0.5]; };
  n.sheet((u, v) => to(...dome(u, v)), less(48, fine, 16), less(8, fine, 4), (u, v) => over(over(skin, glow, 0.25 * v), rib, Math.max(0, Math.cos(u * TURN * 8)) ** 6 * 0.7 * v + (v > 0.93 ? 0.8 : 0)), OF.light, WHITE);
  n.sheet((u, v) => { const a = u * TURN, c = v * TURN, r = 0.20 + 0.075 * Math.cos(a * 4), t = 0.045; return to(Math.cos(a) * (r + t * Math.cos(c)), -0.02 + t * Math.sin(c), Math.sin(a) * (r + t * Math.cos(c))); }, less(28, fine, 10), 4, heart, OF.light, WHITE);
  for (let k = 0; k < 6; k += 1) n.sheet((u, v) => { const a = (k / 6) * TURN + v * 1.3, w = (u - 0.5) * 2 * (0.06 + 0.03 * Math.sin(v * 9 + k)) * (1 - v) ** 0.5, r = 0.06 + 0.12 * v; return to(Math.cos(a) * r - Math.sin(a) * w + 0.14 * v * Math.sin(v * 3.6 + lot), 0.05 - v * (1.5 + 0.4 * hash(k, lot, 7)), Math.sin(a) * r + Math.cos(a) * w + 0.05 * Math.sin(v * 24 + k) * Math.abs(u - 0.5)); }, 2, less(12, fine, 5), (u, v) => over(band, glow, 0.35 + 0.4 * v).map((c) => c * (1 - 0.75 * v)), OF.light, WHITE);
  if (fine > 0.3) for (let k = 0; k < less(16, fine, 6); k += 1) { const a = (k / less(16, fine, 6)) * TURN; n.sheet((u, v) => { const r = 0.47 + 0.07 * v; return to(Math.cos(a) * r + (u - 0.5) * 0.012 + 0.16 * v * v * Math.sin(v * 3 + lot + k * 0.2), -0.02 - v * (1.7 + 0.7 * hash(k, lot, 8)), Math.sin(a) * r); }, 1, less(9, fine, 4), (_, v) => glow.map((c) => c * (0.8 - 0.7 * v)), OF.light, WHITE); }
};
/** A coral that forks and forks again: dead at the foot, alive at the tips. */
const coral = (n, at, x, o, tall, lot, fine, [foot, mid, tip]) => {
  const hue = blend([[0, foot, 0.22], [0.5, mid, 0.34], [1, tip, 0.52]]), grow = (a, way, long, r, deep, t) => { const b = a.map((v, i) => v + way[i] * long), t2 = Math.min(1, t + 0.30); n.sheet((u, v) => { const c = u * TURN, w = mix(r, deep ? r * 0.72 : r * 0.45, v); return at(mix(a[0], b[0], v) + Math.cos(c) * w, mix(a[1], b[1], v), mix(a[2], b[2], v) + Math.sin(c) * w); }, less(6, fine, 3), 1, (_, v) => hue(mix(t, t2, v)), OF.light, { ...WHITE, flip: true }); if (!deep) return; const many = hash(lot, deep, a[0] * 9 | 0, 3) > 0.45 ? 3 : 2; for (let k = 0; k < many; k += 1) { const c = (k / many) * TURN + hash(lot, deep, k) * 3, s = 0.55 + 0.25 * hash(lot, k, deep, 5), w = [way[0] * 0.55 + Math.cos(c) * s, way[1] * 0.75 + 0.35, way[2] * 0.55 + Math.sin(c) * s * 0.5], l = Math.hypot(...w); grow(b, w.map((v) => v / l), long * 0.76, r * 0.70, deep - 1, t2); } };
  grow([x, 1.0, o], [0.06, 1, 0], tall * 0.34, tall * 0.055, fine > 0.6 ? 4 : fine > 0.3 ? 3 : 2, 0);
};
const REDS = [["#54403a", "#c96a62", "#ffd9c4"], ["#5e4c40", "#d8a48c", "#fff4e4"], ["#23474a", "#2f9a94", "#c8fff0"]];
/** A room of water behind the wall: `at(x, y, o)`, o < 0 behind it. */
export const tank = (n, fine, at, k, w, y0, spring) => {
  const rich = fine > 0.3, D = 3.3, edge = round(w, y0, spring), S = less(30, fine, 8), sea = blend([[0, "#06404c", 0.42], [0.30, "#0b7a88", 0.50], [0.70, "#25b4ba", 0.62], [1, "#a4f6ee", 0.90]]), light = (x, y) => { const t = (y - y0) / (spring + w - y0), ray = Math.max(0, Math.sin(x * 1.7 + y * 0.42 + k)) ** 5 * 0.55 + Math.max(0, Math.sin(x * 3.1 + y * 0.42 + k * 2)) ** 8 * 0.35; return sea(t).map((c) => c * (0.72 + 0.8 * ray * t)); };
  n.sheet((u, v) => { const [x, y] = arch(u, w, spring); return at(x, mix(y0, y, v), -D * (0.72 + 0.28 * Math.sin(u * Math.PI))); }, less(44, fine, 8), less(12, fine, 3), (u, v) => { const [x, y] = arch(u, w, spring); return light(x, mix(y0, y, v)); }, OF.light, { ...WHITE, flip: true });
  n.sheet((u, v) => { const [x, y] = edge(u); return at(x, y, -v * D * 0.76); }, S, 2, (u, v) => { const [x, y] = edge(u); return light(x, y).map((c) => c * mix(0.35, 0.95, v)); }, OF.light, WHITE);
  const bed = (x, o) => y0 + 0.10 + 0.26 * Math.sin(x * 0.9 + k) ** 2 + 0.28 * (-o / D); n.sheet((u, v) => { const x = (u - 0.5) * 2 * w, o = -v * D; return at(x, bed(x, o), o); }, less(16, fine, 4), less(5, fine, 2), (u, v) => over(dyed("#d9c79a", 0.30), dyed("#2fa3a2", 0.32), v * 0.9).map((c) => c * (0.85 + 0.3 * Math.sin(u * 40 + v * 9))), OF.light, { ...WHITE, face: UP });
  if (fine < 0.15) return; const spot = (x, y, o) => at(x, y, o);
  coral(n, spot, k % 4 === 1 ? -2.2 : 2.3, -1.9, 4.2 + hash(k, 4), k, fine, REDS[(k >> 1) % 3]); coral(n, spot, k % 4 === 1 ? 2.9 : -3.0, -1.2, 2.1, k + 50, fine * 0.7, REDS[((k >> 1) + 1) % 3]);
  if (rich) { for (let j = 0; j < less(9, fine, 4); j += 1) { const x = (hash(j, k, 1) * 2 - 1) * w * 0.85, o = -0.7 - 2.0 * hash(j, k, 6), h = 1.0 + 2.6 * hash(j, k, 2), q = 0.14 + 0.10 * hash(j, k, 3), a = hash(j, k, 9) * 3; n.sheet((u, v) => { const s = (u - 0.5) * 2, r = q * Math.sin(Math.PI * Math.min(1, 0.12 + v * 0.88)) ** 0.7; return spot(x + s * r * Math.cos(a) + 0.30 * Math.sin(v * 3.4 + j) * v, y0 + 0.15 + v * h, o + s * r * Math.sin(a) + 0.10 * s * Math.sin(v * 21 + j)); }, 2, less(12, fine, 4), (u, v) => over(over(dyed("#0b4a44", 0.34), dyed("#2fae92", 0.36), v), dyed("#f3e3a8", 0.44), Math.abs(u - 0.5) > 0.4 ? 0.55 : 0), OF.light, WHITE); }
    const s = k % 4 === 1 ? 1 : -1, big = (k >> 1) % 2; for (let j = 0; j < (fine > 0.6 ? 9 : 5); j += 1) { const a = j * 2.4, r = 0.55 * Math.sqrt(j); fish(n, spot, "runner", [s * (0.6 - r * 1.25 * Math.cos(a)), 5.0 + 0.62 * r * Math.sin(a) + 0.8 * hash(k, 21), -1.2 - 0.55 * hash(j, k, 22)], 0.78 + 0.2 * hash(j, k, 23), s, 0.25 * Math.sin(j * 3), 0.10 * Math.sin(j * 5 + k), 0.4, 0.46); }
    if (big) fish(n, spot, "veil", [-s * 1.4, 3.2 + hash(k, 24), -1.0], 1.7, -s, 0.35, 0.22, fine > 0.6 ? 0.8 : 0.4, 0.52); else { bell(n, spot, [-s * 1.7, 6.9, -1.5], 1.35, k, fine); if (fine > 0.6) bell(n, spot, [s * 2.4, 4.0, -2.2], 0.75, k + 1, 0.5); } }
};

// —— Under the rows ——
/** The backs of the rows of seats: an arcade of hollows of lit shell, each with a bench to sit on. `rows`: { b0, b1, r, top } where they end, and how high they are there; `many`: how many hollows a side. */
export const ARCADE = { many: 12, w: 2.1, spring: 1.38, deep: 2.5 };
export const arcade = (n, fine, { b0, b1, r, top }) => {
  const rich = fine > 0.3, { many, w, spring, deep } = ARCADE, step = (b1 - b0) / many, half = (step * r) / 2, S = less(20, fine, 6);
  for (const s of [-1, 1]) {
    const bent = (rows, dye, kind, more = {}) => n.sheet((u, v) => { const [q, y] = rows[Math.round(v * (rows.length - 1))]; return put(s * mix(b0, b1, u), q, y); }, less(72, fine, 14), rows.length - 1, dye, kind, { flip: s < 0, ...more });
    bent([[r + 0.28, 4.12], [r + 0.42, 4.2], [r + 0.42, 4.34], [r + 0.10, 4.44]], PEARL, OF.shell); bent([[r, 4.12], [r + 0.28, 4.12]], PEARL, OF.shell, { face: () => [0, -1, 0] }); if (rich) { bent([[r + 0.43, 4.22], [r + 0.47, 4.27], [r + 0.43, 4.32]], GOLD, OF.metal); bent([[r + 0.05, 4.09], [r + 0.13, 4.09]], SOFT, OF.light, { face: () => [0, -1, 0] }); } bent([[r - 0.02, top + 0.95], [r + 0.10, top + 1.08], [r - 0.36, top + 1.10]], GOLD, OF.metal);
    for (let k = 0; k < many; k += 1) {
      const b = b0 + (k + 0.5) * step, at = (x, y, o) => put(s * (b + x / r), r + o, y), flip = s < 0, edge = round(w, 0.06, spring), face = (xa, xb, ya, yb) => n.sheet((u, v) => at(mix(xa, xb, u), mix(ya, yb, v), 0), 1, 1, PEARL, OF.shell, { flip });
      for (const e of [-1, 1]) { const foot = [[0.02, 0.34], [0.12, 0.28], [0.14, 0.05]]; n.sheet((u, v) => { const [o, y] = foot[Math.round(v * 2)]; return at(mix(e < 0 ? -half : w + 0.09, e < 0 ? -w - 0.09 : half, u), y, o); }, 1, 2, DEEP, OF.shell, { flip: !flip }); }
      face(-half, -w, 0, top); face(w, half, 0, top); n.sheet((u, v) => { const [x, y] = arch(u, w, spring); return at(x, mix(y, top, v), 0); }, S, 1, PEARL, OF.shell, { flip }); if (top > 4) n.sheet((u, v) => at(mix(-half, half, u), mix(top, top + 1, v), 0), 1, 1, PEARL, OF.shell, { flip });
      const F = 14; n.sheet((u, v) => { const [x, y] = edge(u), c = Math.cos((v * Math.PI) / 2), q = Math.sin((v * Math.PI) / 2), f = 0.07 * Math.sin(u * F * Math.PI) ** 2 * Math.sin(v * Math.PI); return at(x * c * (1 - f), y > spring ? spring + (y - spring) * c * (1 - f) : y, -deep * q); }, rich ? F * 4 : S, less(8, fine, 3), SHELL, OF.litshell, { flip: !flip, skin: (u, v) => [2 + mix(0.42, 0.92, v), u * F] });
      n.sheet((u, v) => { const a = u * Math.PI, q = v; return at(-Math.cos(a) * w * q, 0.055, -Math.sin(a) * deep * q); }, less(16, fine, 6), 1, "#e9dfc9", OF.plain, { face: UP });
      if (rich) frame(n, fine, at, edge, spring, w, 0.04, 0.085, { flip: !flip });
      // The bench round its back, a lamp over it; in every third a plant.
      const seat = (rows, dye, kind) => n.sheet((u, v) => { const a = mix(0.02, 0.98, u) * Math.PI, [q, y] = rows[Math.round(v * (rows.length - 1))]; return at(-Math.cos(a) * w * q, y, -Math.sin(a) * deep * q); }, less(20, fine, 7), rows.length - 1, dye, kind, { flip: !flip }), cloth = k % 2 ? "#2f7f86" : "#e9e2d2"; seat([[0.62, 0.06], [0.62, 0.34]], PEARL, OF.shell); seat([[0.60, 0.34], [0.59, 0.42], [0.64, 0.48], [0.86, 0.47], [0.88, 0.62], [0.93, 0.88], [0.98, 0.84]], cloth, OF.cloth); if (rich) seat([[0.615, 0.10], [0.612, 0.14]], GLOW, OF.light);
      const [x, , z] = at(0, 0, -0.75), o = { x, z, flip: true }, L = less(14, fine, 6); if (rich) n.bar([x, 3.3, z], [x, 2.62, z], 0.015, 0.015, 3, GOLD, OF.metal); n.lathe([[2.66, 0.02], [2.60, 0.14], [2.50, 0.20]], L, GOLD, OF.metal, o); n.lathe([[2.50, 0.19], [2.38, 0.24], [2.24, 0.20], [2.14, 0.08], [2.12, 0]], L, k % 4 === 1 ? "#9ff0e6" : SOFT, OF.light, o);
      if (k % 3 === 1) { n.lathe([[0.06, 0.30], [0.12, 0.34], [0.42, 0.24], [0.56, 0.30], [0.60, 0.26], [0.54, 0]], L, DEEP, OF.shell, o); leafy(n, OF, [x, 1.05, z], 0.52, { many: less(18, fine, 6), size: 0.52 / Math.sqrt(Math.max(0.35, fine)), flat: 1.1, seed: k + (s > 0 ? 40 : 0), hue: (v) => LEAF(0.25 + v * 0.75), low: -0.4, name: "frond" }); }
      // Between two hollows a stem of gold that opens into a lily under the ledge.
      if (rich && k) { const j = -half; n.sheet((u, v) => { const c = u * Math.PI, q = mix(0.40, 0.30, v); return at(j - Math.cos(c) * q, mix(0.3, 3.2, v), Math.sin(c) * 0.26); }, less(12, fine, 4), 1, PEARL, OF.shell, { flip: !flip }); for (const y of [0.42, 3.12]) n.sheet((u, v) => { const c = u * Math.PI, q = 0.36 + 0.07 * Math.sin(v * Math.PI) + (y < 1 ? 0.06 : 0); return at(j - Math.cos(c) * q, y + v * 0.14, Math.sin(c) * (q - 0.10)); }, less(12, fine, 4), 3, GOLD, OF.metal, { flip: !flip }); n.sheet((u, v) => { const c = u * Math.PI, q = mix(0.30, 1.05, v ** 1.8), f = 1 - 0.10 * Math.cos(u * 7 * TURN) * v; return at(j - Math.cos(c) * q * f, mix(3.26, 4.1, v), Math.sin(c) * mix(0.24, 0.40, v)); }, less(42, fine, 10), less(5, fine, 2), SHELL, OF.litshell, { flip: !flip, skin: (u, v) => [2 + mix(0.95, 0.55, v), u * 7] }); }
    }
  }
};
/** The ends of the rows, beside the way in and before the seven: a wall as thick as an arm is long that climbs with them, with four hollows in it where water falls before turquoise light. */
export const ENDS = { thick: 1.1, at: [38.9, 42.2, 45.5, 48.7], w: 1.18 };
export const ends = (n, fine, { turns, from, to, top }) => {
  const rich = fine > 0.3, { thick, at: middles, w } = ENDS, deep = 0.8, y0 = 0.42, high = (q) => mix(0.80, top + 1.05, Math.min(1, Math.max(0, (q - from) / (to - from))) ** 1.12), S = less(18, fine, 6), pool = blend([[0, "#0a5c68", 0.40], [0.6, "#1fb3b2", 0.62], [1, "#b8fff4", 0.95]]);
  for (const s of [-1, 1]) for (const [e, b0] of [[-1, turns[0]], [1, turns[1]]]) {
    const B = s * b0, k = s * e, at = (q, y, o) => [Math.sin(B) * q + Math.cos(B) * k * o, y, Math.cos(B) * q - Math.sin(B) * k * o], flip = k > 0, front = (qa, qb, low, up, many = 1) => n.sheet((u, v) => { const q = qa + (qb - qa) * (many > 1 ? 0.5 - 0.5 * Math.cos(u * Math.PI) : u); return at(q, mix(low(q), up(q), v), thick); }, many, 1, PEARL, OF.shell, { flip });
    let last = from; for (const [j, m] of middles.entries()) {
      const spring = Math.max(y0 + 0.1, high(m - w) - 0.45 - w * 0.8), hood = (q) => spring + Math.sqrt(Math.max(0, 1 - ((q - m) / w) ** 2)) * w * 0.8, edge = (t) => (t < 0.2 ? [-w, mix(y0, spring, t / 0.2)] : t > 0.8 ? [w, mix(spring, y0, (t - 0.8) / 0.2)] : [-Math.cos(((t - 0.2) / 0.6) * Math.PI) * w, spring + Math.sin(((t - 0.2) / 0.6) * Math.PI) * w * 0.8]);
      front(last, m - w, () => 0, high, 2); front(m - w, m + w, () => 0, () => y0); front(m - w, m + w, hood, high, S); last = m + w;
      n.sheet((u, v) => { const q = m + (0.5 - 0.5 * Math.cos(u * Math.PI) - 0.5) * 2 * w; return at(q, mix(y0, hood(q), v), thick - deep); }, S, less(6, fine, 2), (u, v) => pool(1 - v).map((c) => c * (0.75 + 0.25 * Math.sin(u * 23 + j))), OF.light, { ...WHITE, flip });
      n.sheet((u, v) => { const [x, y] = edge(u); return at(m + x, y, thick - v * deep); }, less(24, fine, 8), 1, SHELL, OF.litshell, { flip, skin: () => [2.62, 0.5] }); n.sheet((u, v) => at(m + (u - 0.5) * 2 * w, y0 + 0.06, thick - 0.06 - v * (deep - 0.06)), 1, 1, "#1c8f98", OF.glass, { face: UP, skin: () => [0, 9] });
      n.sheet((u, v) => { const q = m + (u - 0.5) * 2 * w * 0.98; return at(q, mix(y0 + 0.05, hood(q) - 0.02, v), thick - 0.36 - 0.10 * (1 - v) ** 2); }, S, 2, "#dffcf8", OF.glass, { flip, skin: (u) => [u * 2.4 + j * 3.1, 12] });
      if (rich) { n.sheet((u, v) => { const [x, y] = edge(v), c = u * TURN, q = 1 + (Math.cos(c) * 0.07) / w; return at(m + x * q, y > spring ? spring + (y - spring) * q : y, thick + 0.02 + Math.sin(c) * 0.075); }, less(8, fine, 4), less(36, fine, 10), GOLD, OF.metal, { flip: !flip }); n.sheet((u, v) => { const c = v * TURN; return at(m + (u - 0.5) * 2 * (w + 0.1), y0 + Math.cos(c) * 0.07, thick + 0.02 + Math.sin(c) * 0.075); }, 2, less(8, fine, 4), GOLD, OF.metal, { flip: !flip }); }
    }
    front(last, to, () => 0, high, 2);
    n.sheet((u, v) => { const q = mix(from, to, u); return at(q, high(q), v * thick); }, less(20, fine, 5), 1, PEARL, OF.shell, { face: UP }); for (const q of [from, to]) n.sheet((u, v) => at(q, v * high(q), u * thick), 1, 1, PEARL, OF.shell, { flip: (q === from) === flip });
    n.sheet((u, v) => { const c = v * TURN, q = mix(from - 0.05, to + 0.05, u); return at(q, high(q) + 0.06 + Math.sin(c) * 0.08, thick - 0.05 + Math.cos(c) * 0.10); }, less(28, fine, 6), less(8, fine, 4), GOLD, OF.metal, { flip }); if (rich) n.sheet((u, v) => { const q = mix(from + 0.1, to - 0.1, u); return at(q, high(q) - 0.20 + (v - 0.5) * 0.05, thick + 0.012); }, less(28, fine, 6), 1, GLOW, OF.light);
  }
};
export const sea = (fine, windows) => { const n = createNet(); for (const { at, k, w, y0, spring } of windows) tank(n, fine, at, k, w, y0, spring); return n.done(); };
export const sides = (fine, rows) => { const n = createNet(); arcade(n, fine, rows); ends(n, fine, rows); return n.done(); };
