/*! Open Historia — the machines that work in a colony, built after the owner's models © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Drawn into a builder of shapes.js, so they are made of what the houses are made of: white and grey plates over a dark frame, orange marks, blue light. No words, numbers or signs on
// any of them. Metres; each stands on 0, looks along +z, and x is its left.
import { builder, KIND } from "./shapes.js";
import { SHIPPED } from "../human/tones.js";

const { panel, metal, paint, tinted, sign } = KIND, { white: WHITE, grey: GREY, dark: DARK, steel: STEEL, orange: ORANGE, blue: BLUE } = SHIPPED, RUBBER = "#1d1c1b", FRAME = "#33383d", LIGHT = "#8fd0f7";
const add = (a, b, k = 1) => a.map((v, n) => v + b[n] * k), less = (a, b) => a.map((v, n) => v - b[n]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], one = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, middle = (rows) => [0, 1, 2].map((k) => rows.reduce((sum, p) => sum + p[k], 0) / rows.length);

/** A builder for machines: shapes.js, and what only they need. */
export const machine = () => {
  const b = builder(), up = {};
  // Four corners that look away from `from`.
  const face = (c, from, kind, hex, on = null) => { const n = cross(less(c[1], c[0]), less(c[3], c[0])), turn = dot(n, less(middle(c), from)) < 0; b.quad(turn ? [...c].reverse() : c, kind, hex, { on: on && turn ? [...on].reverse() : on }); };
  /** A plate of armour on four corners: a gap left round it, its edges taken off. */
  const plate = (c, from, kind = panel, hex = WHITE, { gap = 0.006, high = 0.008, edge = 0.005 } = {}) => {
    const n0 = one(cross(less(c[1], c[0]), less(c[3], c[0]))), n = dot(n0, less(middle(c), from)) < 0 ? n0.map((v) => -v) : n0, draw = (k) => c.map((p, i) => add(add(p, one(less(c[(i + 1) % 4], p)), Math.min(k, 0.45 * Math.hypot(...less(c[(i + 1) % 4], p)))), one(less(c[(i + 3) % 4], p)), Math.min(k, 0.45 * Math.hypot(...less(c[(i + 3) % 4], p)))));
    const low = draw(gap), top = draw(gap + edge).map((p) => add(p, n, high)), deep = add(middle(c), n, -9); face(top, deep, kind, hex); for (let i = 0; i < 4; i += 1) { const j = (i + 1) % 4; face([low[i], low[j], top[j], top[i]], add(middle(c), n, -0.5 * high), kind, hex); }
  };
  /** One skin through `rings`, each as many points in space, and a lid at either end. `skin(ring, side)`: [kind, colour] of the plate there, or null where the frame shows. */
  const hull = (rings, skin = () => [panel, WHITE], frame = [metal, FRAME], how) => {
    const all = rings.map(middle), many = rings[0].length;
    for (let r = 1; r < rings.length; r += 1) for (let s = 0; s < many; s += 1) { const t = (s + 1) % many, c = [rings[r - 1][s], rings[r - 1][t], rings[r][t], rings[r][s]], from = middle([all[r - 1], all[r]]), of = skin(r - 1, s); face(c, from, ...frame); if (of) plate(c, from, of[0], of[1], how); }
    for (const [r, other] of [[0, 1], [rings.length - 1, rings.length - 2]]) for (let s = 0; s < many; s += 1) { const t = (s + 1) % many, m = all[r]; face([rings[r][s], rings[r][t], m.map((v, k) => v + (rings[r][t][k] - v) * 1e-3), m], all[other], ...frame); }
  };
  /** A block by its middle and halves, its edges taken off: [x, y, z] left and right of the middle, `tip` how much narrower its top is. */
  const block = ([x, y, z], [w, h, d], kind = panel, hex = WHITE, { r = 0.012, tip = 0, lean = 0 } = {}) => {
    const k = Math.min(r, w * 0.9, h * 0.9, d * 0.9), ring = (dy, cut) => { const t = 1 - tip * ((dy / h + 1) / 2), W = w * t - cut, D = d * t - cut, q = Math.min(k, W * 0.9, D * 0.9), zz = z + lean * (dy / h); return [[W - q, D], [W, D - q], [W, -D + q], [W - q, -D], [-W + q, -D], [-W, -D + q], [-W, D - q], [-W + q, D]].map(([a, c]) => [x + a, y + dy, zz + c]); };
    const rings = [ring(-h, k), ring(-h + k, 0), ring(h - k, 0), ring(h, k)], all = rings.map(middle); for (let n = 1; n < 4; n += 1) for (let s = 0; s < 8; s += 1) { const t = (s + 1) % 8; face([rings[n - 1][s], rings[n - 1][t], rings[n][t], rings[n][s]], [x, y, (all[n - 1][2] + all[n][2]) / 2], kind, hex); }
    for (const n of [0, 3]) { const p = rings[n]; for (const c of [[p[7], p[0], p[1], p[6]], [p[6], p[1], p[2], p[5]], [p[5], p[2], p[3], p[4]]]) face(c, [x, y, z], kind, hex); }
  };
  /**
   * A flat plate of armour: `poly` [[left, up], …], bulging everywhere, seen from outside, standing `thick` out from `at`, its rim taken off by `edge`. `yaw` turns it round the upright
   * line (0 looks along +z, a quarter of a circle to +x), `pitch` leans its top back.
   */
  const slab = (poly, at, { yaw = 0, pitch = 0, thick = 0.02, edge = 0.006, kind = panel, hex = WHITE } = {}) => {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), P = ([l, h], o) => { const y = h * cp + o * sp, z = o * cp - h * sp; return [at[0] + l * cy + z * sy, at[1] + y, at[2] - l * sy + z * cy]; }, many = poly.length, mid = [0, 1].map((k) => poly.reduce((sum, p) => sum + p[k], 0) / many), deep = P(mid, -9);
    const side = poly.map((p, n) => { const q = poly[(n + 1) % many], d = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(...d) || 1; let i = [-d[1] / l, d[0] / l]; if ((mid[0] - p[0]) * i[0] + (mid[1] - p[1]) * i[1] < 0) i = i.map((v) => -v); return i; });
    const inner = poly.map((p, n) => { const a = side[(n + many - 1) % many], c = side[n], k = Math.min(3, edge / Math.max(0.3, 1 + a[0] * c[0] + a[1] * c[1])); return [p[0] + (a[0] + c[0]) * k, p[1] + (a[1] + c[1]) * k]; }), low = poly.map((p) => P(p, 0)), rim = poly.map((p) => P(p, thick - edge)), top = inner.map((p) => P(p, thick)), heart = P(mid, thick), root = P(mid, 0), place = Math.abs(at[0]) + at[1] + 2 * at[2], belly = P(mid, thick / 2);
    for (let n = 0; n < many; n += 1) { const t = (n + 1) % many; face([low[n], low[t], rim[t], rim[n]], belly, kind, hex); face([rim[n], rim[t], top[t], top[n]], deep, kind, hex); const on = [inner[n], inner[t], mid, mid].map(([x, y]) => [x + place, y + place]); face([top[n], top[t], heart.map((v, k) => v + (top[t][k] - v) * 1e-3), heart], deep, kind, hex, on); face([low[n], low[t], root.map((v, k) => v + (low[t][k] - v) * 1e-3), root], heart, metal, FRAME); }
    return (l, h, o = 0) => P([l, h], thick + o);
  };
  /** Something round about a line along x (or `axis` 1: y, 2: z): `rows` [[along, radius], …] from one side to the other, both ends closed by a radius of 0. */
  const round = ([x, y, z], rows, kind, hex, { axis = 0, sides = 24 } = {}) => {
    const P = (l, r, a) => { const c = Math.cos(a) * r, s = Math.sin(a) * r; return axis === 0 ? [x + l, y + s, z + c] : axis === 1 ? [x + c, y + l, z + s] : [x + s, y + c, z + l]; };
    let way = 0; for (let n = 1; n < rows.length; n += 1) way += (rows[n][0] - rows[n - 1][0]) * (rows[n][1] + rows[n - 1][1]); way = way < 0 ? 1 : -1; // (So that it looks outwards whichever side `rows` begins at.)
    for (let n = 1; n < rows.length; n += 1) { const [l0, r0] = rows[n - 1], [l1, r1] = rows[n]; b.sheet((u, v) => P(l0 + (l1 - l0) * v, Math.max(r0 + (r1 - r0) * v, 1e-4), u * way * Math.PI * 2), sides, 1, kind, hex, { skin: (u, v) => [u * Math.max(r0, r1) * 6.283, l0 + (l1 - l0) * v] }); }
  };
  /** A ring lying flat (or about `axis`), `r` to the middle of what it is made of. */
  const hoop = ([x, y, z], r, thick, high, kind, hex, { sides = 40, from = 0, to = 1 } = {}) => b.sheet((u, v) => { const a = (to - (to - from) * u) * Math.PI * 2, e = v * Math.PI * 2, c = Math.cos(e), s = Math.sin(e), q = 0.5, k = r + Math.sign(c) * Math.abs(c) ** q * thick; return [x + Math.cos(a) * k, y + Math.sign(s) * Math.abs(s) ** q * high, z + Math.sin(a) * k]; }, sides, 14, kind, hex, { skin: (u, v) => [u * r * 6.283, v * high * 4] });
  return Object.assign(up, { b, face, plate, hull, block, slab, round, hoop, done: () => b.done() });
};

// A track: a belt round two wheels, with its cleats, and what turns in it.
const track = (m, side) => {
  const { b, round, block } = m, x = side * 0.345, W = 0.085, R = 0.165, ends = [-0.405, 0.405], Y = 0.185, T = 0.018, straight = ends[1] - ends[0], bend = Math.PI * R, long = 2 * (straight + bend);
  const at = (far, r) => { const l = ((far % long) + long) % long; if (l < straight) return [Y - r, ends[0] + l]; if (l < straight + bend) { const a = -Math.PI / 2 + (l - straight) / R; return [Y + Math.sin(a) * r, ends[1] + Math.cos(a) * r]; } if (l < 2 * straight + bend) return [Y + r, ends[1] - (l - straight - bend)]; const a = Math.PI / 2 + (l - 2 * straight - bend) / R; return [Y + Math.sin(a) * r, ends[0] + Math.cos(a) * r]; };
  const N = 96; for (const [r0, r1, x0, x1] of [[R, R, -W, W], [R - T, R - T, W, -W], [R - T, R, -W, -W], [R, R - T, W, W]]) b.sheet((u, v) => { const [y, z] = at(-u * long, r0 + (r1 - r0) * v); return [x + x0 + (x1 - x0) * v, y, z]; }, N, 1, paint, RUBBER, { both: true, skin: (u, v) => [u * long, v * 0.17] });
  const many = 46; for (let n = 0; n < many; n += 1) { const l = (n / many) * long, [y, z] = at(l, R + 0.004), [y1, z1] = at(l + 0.034, R + 0.004), [y2, z2] = at(l + 0.006, R + 0.018), [y3, z3] = at(l + 0.028, R + 0.018), mid = [x, Y, (z + z1) / 2]; for (const [a, c] of [[-W - 0.004, -0.012], [0.012, W + 0.004]]) { m.face([[x + a, y2, z2], [x + c, y2, z2], [x + c, y3, z3], [x + a, y3, z3]], mid, paint, "#2b2a29"); m.face([[x + a, y, z], [x + c, y, z], [x + c, y2, z2], [x + a, y2, z2]], [x, (y1 + y3) / 2, (z1 + z3) / 2], paint, RUBBER); m.face([[x + a, y1, z1], [x + c, y1, z1], [x + c, y3, z3], [x + a, y3, z3]], [x, (y + y2) / 2, (z + z2) / 2], paint, RUBBER); for (const e of [a, c]) m.face([[x + e, y, z], [x + e, y1, z1], [x + e, y3, z3], [x + e, y2, z2]], [x + (a + c) / 2, y, z], paint, RUBBER); } }
  const wheel = (y, z, r, w) => { round([x, y, z], [[-w, 0], [-w, r * 0.86], [-w * 0.86, r], [w * 0.86, r], [w, r * 0.86], [w, r * 0.74], [w * 0.55, r * 0.66], [w * 0.55, 0]], paint, RUBBER, { sides: 26 }); for (const e of [-1, 1]) { round([x + e * w * 0.99, y, z], [[0, r * 0.88], [e * 0.006, r * 0.84], [e * 0.006, r * 0.72], [0, r * 0.68]], panel, WHITE, { sides: 26 }); round([x + e * w * 0.5, y, z], [[0, r * 0.4], [e * w * 0.5, r * 0.34], [e * w * 0.6, r * 0.24], [e * w * 0.6, 0]], metal, STEEL, { sides: 16 }); for (let n = 0; n < 5; n += 1) { const a = (n / 5) * 6.283; b.bar([x + e * w * 0.62, y + Math.sin(a) * r * 0.24, z + Math.cos(a) * r * 0.24], [x + e * w * 0.8, y + Math.sin(a) * r * 0.72, z + Math.cos(a) * r * 0.72], r * 0.07, metal, FRAME, { sides: 6 }); } } };
  for (const z of ends) wheel(Y, z, R - T - 0.002, 0.07); for (const [y, z, r] of [[0.105, -0.155, 0.083], [0.105, 0.155, 0.083], [0.275, 0, 0.055]]) wheel(y, z, r, 0.06);
  // The beam they hang on, and its springs.
  block([side * 0.235, 0.22, 0], [0.022, 0.05, 0.44], metal, FRAME); for (const z of [...ends, -0.155, 0.155]) b.bar([side * 0.2, z === ends[0] || z === ends[1] ? Y : 0.105, z], [side * 0.345, z === ends[0] || z === ends[1] ? Y : 0.105, z], 0.02, metal, STEEL, { sides: 10 });
  for (const z of [-0.27, 0.27]) { b.bar([side * 0.25, 0.14, z], [side * 0.22, 0.36, z * 0.8], 0.014, metal, STEEL, { sides: 8 }); for (let n = 0; n < 7; n += 1) { const t = 0.2 + n * 0.09, p = [side * (0.25 - 0.03 * t), 0.14 + 0.22 * t, z * (1 - 0.2 * t)]; b.bar(p, add(p, [0, 0.009, 0]), 0.024, paint, DARK, { sides: 10 }); } }
};
/** The robot that goes round the streets: 1.25 long, 0.87 wide, 0.95 high. */
export const patrolShape = () => {
  const m = machine(), { b, hull, block, round, plate } = m; for (const side of [-1, 1]) track(m, side);
  // Its body: a flat boat, widest at the belt line, closed fore and aft by a grille.
  const ring = (z, half, low, belt, top, roof) => [[half * 0.62, low], [half, belt], [half * 0.9, belt + (top - belt) * 0.42], [roof, top], [-roof, top], [-half * 0.9, belt + (top - belt) * 0.42], [-half, belt], [-half * 0.62, low]].map(([x, y]) => [x, y, z]);
  hull([ring(-0.61, 0.2, 0.33, 0.42, 0.52, 0.13), ring(-0.4, 0.335, 0.3, 0.44, 0.64, 0.2), ring(-0.13, 0.36, 0.29, 0.44, 0.67, 0.215), ring(0.13, 0.36, 0.29, 0.44, 0.67, 0.215), ring(0.4, 0.335, 0.3, 0.44, 0.64, 0.2), ring(0.61, 0.2, 0.33, 0.42, 0.52, 0.13)],
    (r, s) => (s === 7 ? null : s === 0 || s === 6 ? [panel, GREY] : [panel, WHITE]), [metal, FRAME], { gap: 0.005, high: 0.011, edge: 0.006 });
  for (const e of [-1, 1]) {
    // Along the belt line an orange mark and a thin blue light; vents and a grip behind them.
    plate([[e * 0.352, 0.462, -0.12], [e * 0.352, 0.462, 0.12], [e * 0.342, 0.492, 0.12], [e * 0.342, 0.492, -0.12]].map(([x, y, z]) => [x + e * 0.012, y, z]), [0, 0.45, 0], paint, ORANGE, { gap: 0, high: 0.002, edge: 0.001 });
    b.bar([e * 0.374, 0.442, -0.4 * 0.32], [e * 0.374, 0.442, 0.4 * 0.32], 0.0045, sign, BLUE, { sides: 6 });
    for (let n = 0; n < 5; n += 1) block([e * 0.333, 0.375, -0.24 - n * 0.021], [0.02, 0.022, 0.0055], paint, DARK, { r: 0.002 }); block([e * 0.336, 0.378, 0.27], [0.018, 0.02, 0.055], paint, DARK, { r: 0.006 });
    // Fore and aft: the grille, two lamps, a bumper.
    const z = e * 0.612; for (let n = 0; n < 6; n += 1) block([0, 0.362 + n * 0.021, z], [0.135 - n * 0.006, 0.0045, 0.012], paint, DARK, { r: 0.002 }); for (let n = -3; n <= 3; n += 1) block([n * 0.036, 0.415, z - e * 0.004], [0.003, 0.06, 0.008], paint, DARK, { r: 0.001 });
    for (const s of [-1, 1]) { round([s * 0.185, 0.43, e * 0.585], [[0, 0.04], [e * 0.035, 0.04], [e * 0.042, 0.034], [e * 0.03, 0.03]], metal, DARK, { axis: 2, sides: 20 }); round([s * 0.185, 0.43, e * 0.585], [[e * 0.03, 0.03], [e * 0.036, 0.018], [e * 0.037, 0]], sign, e > 0 ? "#e6f0f4" : LIGHT, { axis: 2, sides: 20 }); }
    block([0, 0.315, e * 0.625], [0.21, 0.022, 0.02], panel, GREY, { r: 0.008 }); for (const s of [-1, 1]) block([s * 0.15, 0.315, e * 0.646], [0.022, 0.012, 0.004], paint, ORANGE, { r: 0.002 });
  }
  // The turret, and what it looks round with.
  const low = (z, w) => [[w, 0.672], [w * 0.74, 0.755], [-w * 0.74, 0.755], [-w, 0.672]].map(([x, y]) => [x, y, z]); hull([low(-0.235, 0.15), low(-0.15, 0.185), low(0.15, 0.185), low(0.235, 0.15)], (r, s) => (s === 3 ? null : [panel, s === 1 ? GREY : WHITE]), [metal, DARK], { gap: 0.004, high: 0.007, edge: 0.005 });
  for (const s of [-1, 1]) for (const z of [-0.07, 0.07]) block([s * 0.075, 0.777, z], [0.012, 0.022, 0.012], metal, STEEL, { r: 0.003 });
  block([0, 0.826, 0], [0.172, 0.032, 0.088], paint, DARK, { r: 0.012 }); for (const e of [-1, 1]) { block([0, 0.828, e * 0.087], [0.128, 0.014, 0.004], sign, LIGHT, { r: 0.002 }); block([e * 0.171, 0.828, 0], [0.004, 0.014, 0.055], sign, LIGHT, { r: 0.002 }); } block([0, 0.861, 0], [0.13, 0.005, 0.06], panel, GREY, { r: 0.004 });
  for (const [x, z] of [[-0.14, 0.33], [0.14, -0.33]]) round([x, 0.63, z], [[0, 0.018], [0.075, 0.018], [0.08, 0.034], [0.115, 0.034], [0.124, 0.026], [0.124, 0]], panel, GREY, { axis: 1, sides: 16 }); b.bar([0.14, 0.62, 0.33], [0.14, 0.99, 0.3], 0.004, metal, DARK, { r2: 0.0018 });
  return m.done();
};

/** Where the rotors of the drone turn, from its middle, and how wide they are. */
export const ROTORS = Object.freeze([[-0.31, -0.29], [0.31, -0.29], [-0.31, 0.29], [0.31, 0.29]]), ROTOR = 0.132;
/** The drone that flies over them: 0.95 wide, 0.9 long, 0.22 high, without what turns. */
export const droneShape = () => {
  const m = machine(), { b, hull, block, round, hoop } = m, ring = (z, w, low, belt, top) => [[w * 0.55, low], [w, belt], [w * 0.62, top], [-w * 0.62, top], [-w, belt], [-w * 0.55, low]].map(([x, y]) => [x, y, z]);
  hull([ring(-0.36, 0.05, -0.012, 0.012, 0.035), ring(-0.27, 0.088, -0.04, 0.008, 0.06), ring(-0.09, 0.118, -0.052, 0.004, 0.082), ring(0.12, 0.112, -0.052, 0.0, 0.08), ring(0.28, 0.076, -0.036, -0.004, 0.046), ring(0.35, 0.05, -0.024, -0.004, 0.02)], (r, s) => (s === 5 || s === 0 || s === 4 ? (r === 2 ? null : [paint, GREY]) : [paint, WHITE]), [metal, DARK], { gap: 0.0015, high: 0.006, edge: 0.003 });
  // A dark window along its back, an orange mark, two eyes.
  block([0, 0.09, 0.02], [0.034, 0.008, 0.075], tinted, "#38505c", { r: 0.005 }); block([0, 0.072, -0.2], [0.03, 0.004, 0.02], paint, ORANGE, { r: 0.002, lean: 0 }); for (const s of [-1, 1]) { round([s * 0.03, -0.004, 0.348], [[0, 0.021], [0.016, 0.021], [0.02, 0.017], [0.012, 0.015]], metal, DARK, { axis: 2, sides: 16 }); round([s * 0.03, -0.004, 0.348], [[0.012, 0.015], [0.016, 0.008], [0.016, 0]], sign, LIGHT, { axis: 2, sides: 16 }); b.bar([s * 0.118, 0.0, -0.085], [s * 0.112, -0.003, 0.115], 0.003, sign, BLUE, { sides: 6 }); }
  round([0, -0.052, 0.17], [[-0.042, 0], [-0.04, 0.016], [-0.028, 0.03], [-0.008, 0.03], [0, 0.022]], paint, DARK, { axis: 1, sides: 18 });
  for (const [x, z] of ROTORS) {
    const s = Math.sign(x), e = Math.sign(z), l = Math.hypot(x, z), ux = x / l, uz = z / l, in_ = [s * 0.09, 0.005, e * 0.12], out = [x - ux * 0.155, 0.012, z - uz * 0.155]; for (const k of [-1, 1]) b.bar(add(in_, [-uz * k * 0.022, 0, ux * k * 0.022]), add(out, [-uz * k * 0.03, 0, ux * k * 0.03]), 0.011, metal, FRAME, { sides: 8 }); block(middle([in_, out]), [0.03, 0.017, 0.03], paint, WHITE, { r: 0.007 });
    hoop([x, 0.012, z], 0.152, 0.013, 0.03, paint, WHITE); hoop([x, 0.006, z], 0.1655, 0.0015, 0.004, sign, BLUE, { from: 0.06, to: 0.94 }); hoop([x, 0.012, z], 0.1375, 0.003, 0.033, paint, DARK); round([x, 0, z], [[-0.03, 0], [-0.03, 0.018], [-0.022, 0.024], [0.014, 0.024], [0.018, 0.018], [0.018, 0]], metal, DARK, { axis: 1, sides: 16 }); for (let n = 0; n < 3; n += 1) { const a = n * 2.0944 + Math.atan2(uz, ux) + Math.PI; b.bar([x, -0.016, z], [x + Math.cos(a) * 0.14, -0.016, z + Math.sin(a) * 0.14], 0.006, metal, FRAME, { sides: 6 }); }
  }
  for (const s of [-1, 1]) { b.bar([s * 0.05, -0.05, -0.12], [s * 0.085, -0.115, -0.15], 0.005, metal, STEEL); b.bar([s * 0.05, -0.05, 0.1], [s * 0.085, -0.115, 0.13], 0.005, metal, STEEL); b.bar([s * 0.085, -0.115, -0.2], [s * 0.085, -0.115, 0.18], 0.006, paint, DARK); }
  return m.done();
};
/** Its blades: three, bent, one mesh for each rotor. */
export const bladesShape = () => { const m = machine(), { b, round } = m; for (let n = 0; n < 3; n += 1) { const a = n * 2.0944; b.sheet((u, v) => { const r = 0.02 + (ROTOR - 0.022) * v, w = 0.02 * (1 - 0.45 * v), q = a + ((u - 0.5) * 2 * w) / r; return [Math.cos(q) * r, 0.028 + (u - 0.5) * 0.014 * (1.2 - v), Math.sin(q) * r]; }, 3, 6, paint, DARK, { both: true }); } round([0, 0.02, 0], [[0, 0.02], [0.012, 0.017], [0.018, 0]], paint, ORANGE, { axis: 1, sides: 14 }); return m.done(); };
