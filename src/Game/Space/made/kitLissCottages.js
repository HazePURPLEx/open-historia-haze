/*! Open Historia — made worlds: two houses in the island towns of the Liss that stand open, seen from outside, and what in them is solid © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Near by they have real doors and windows, and through those one sees the room itself, shaped and lit beforehand (scripts/space-age/made-worlds/inside/cottages.py, shown by inside/insides.js `homes`); from further off than that (box.near there)
// they are shut and lit like their neighbours. The openings and the line of the shell are the same sums in both files. Metres, the way in at -z; x runs the other way than in cottages.py. ROOM_UP: how high its floor lies over the ground the house stands on.
import { by, climbs, far, GOLD, less, lime, PLASTER, STONE, TURN } from "./kitIsles.js";
import { AQUA, potted } from "./kitLissLight.js";
import { doorway, fan, HUES, INNER, roofed, shellOf, window_ } from "./kitLissSeyara.js";
import { dome } from "./kitLissVelisse.js";
import { createNet, OF } from "./net.js";
import { mix } from "./noise.js";
import { turned } from "./kitHomes.js";
import { along, bent, wall } from "./solids.js";

export const ROOM_UP = 0.165, STEP_UP = 0.16;
const NEAR = far(50, 150, 1600);

/** A door or window as a shut ring of [along, up]: straight sides under a flat bow (cottages.py `bowed`). */
const bowed = (w, h, r, y = 0, x = 0, many = 24) => [[x - w, y], ...Array.from({ length: many + 1 }, (_, k) => { const a = (k / many) * Math.PI; return [x - w * Math.cos(a), y + h - r + r * Math.sin(a)]; }), [x + w, y]];
const ray = (ring, [cx, cy], a) => { const dx = Math.cos(a), dy = Math.sin(a); let best = 0, found = Infinity; for (let k = 0; k < ring.length; k += 1) { const [px, py] = [ring[k][0] - cx, ring[k][1] - cy], q = ring[(k + 1) % ring.length], ex = q[0] - cx - px, ey = q[1] - cy - py, c = dx * ey - dy * ex; if (Math.abs(c) < 1e-9) continue; const t = (px * ey - py * ex) / c, s = (px * dy - py * dx) / c; if (s > -1e-6 && s < 1 + 1e-6 && t > 0 && t < found) { found = t; best = t; } } return best; };
/** A piece of wall round a hole: `on(along, up, out)` says where that is, `face(along)` where it looks. With a frame of gold. */
const pierced = (n, on, face, hole, field, hue, many = 48) => {
  const xs = hole.map((p) => p[0]), ys = hole.map((p) => p[1]), c = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2], angle = ([x, y]) => Math.atan2(y - c[1], x - c[0]), all = [...Array.from({ length: many + 1 }, (_, k) => -Math.PI + (k / many) * TURN), ...field.map(angle), ...hole.map(angle)].map((a) => Math.round(a * 1e5) / 1e5), as = [...new Set(all)].sort((a, b) => a - b), h = as.map((a) => ray(hole, c, a)), f = as.map((a, k) => Math.max(h[k], ray(field, c, a))), m = as.length - 1;
  const at = (k, o, v = 0) => { const q = mix(h[k] + o, Math.max(h[k] + o, f[k]), v); return [c[0] + Math.cos(as[k]) * q, c[1] + Math.sin(as[k]) * q]; }, put = (o0, o1, v0, v1, out, dye, kind, rows) => { const spot = (u, v) => at(Math.round(u * m), mix(o0, o1, v), mix(v0, v1, v)); n.sheet((u, v) => { const p = spot(u, v); return on(p[0], kind === OF.metal ? Math.max(0, p[1]) : p[1], out); }, m, rows, dye, kind, { face: (u, v) => face(spot(u, v)[0]) }); };
  put(0, 0, 0, 1, 0, hue, OF.shell, 3); put(-0.012, 0.075, 0, 0, 0.03, GOLD, OF.metal, 1);
};
/** What a house with an open door stands on: low enough to step in. `gap`: how much of it lies bare round the room. */
const stoop = (n, fine, on, gap) => { const m = less(64, fine, 16), rows = [[-0.9, -0.05], [0.05, -0.05], [0.07, 0.02], [0.13, 0.03], [STEP_UP, -0.01]]; n.sheet((u, v) => { const [y, o] = rows[Math.round(v * 4)], [x, z] = on(u, o); return [x, y, z]; }, m, 4, (u, v) => by(PLASTER, 0.84 + 0.18 * v), OF.shell, { flip: true }); n.as("stone"); n.sheet((u, v) => { const [x, z] = on(u, -0.01), k = 1 - gap * v; return [x * k, STEP_UP, z * k]; }, m, 1, by(STONE, 0.95), OF.plain, { flip: true, face: () => [0, 1, 0] }); n.as(null); n.sheet((u, v) => { const [x, z] = on(u, -0.045); return [x, 0.055 + 0.02 * v, z]; }, m, 1, AQUA, OF.light, { flip: true }); };

const rect = (a, b, y0, y1) => [[a, y0], [b, y0], [b, y1], [a, y1]];

/** The fisher's house in Seyara, under a shell of its own. */
const FRONT = 3.12, SHELL = { R: 11.4, D: 1.8, tilt: 0.40, W: 0.64, hinge: [1.6 + ROOM_UP, 5.2], ribs: 13 }, OPEN = { door: bowed(0.72, 2.5, 0.55), window: bowed(0.60, 1.62, 0.52, 0.86), fan: bowed(2.15, 2.35, 2.2, 3.35) };
const rounded = (line, times = 3) => { let p = line; for (let k = 0; k < times; k += 1) p = [p[0], ...p.slice(0, -1).flatMap((a, n) => { const b = p[n + 1]; return [[mix(a[0], b[0], 0.25), mix(a[1], b[1], 0.25)], [mix(a[0], b[0], 0.75), mix(a[1], b[1], 0.75)]]; }), p.at(-1)]; return p; };
const FLANK = rounded([[3.1, -FRONT], [3.5, -FRONT], [3.9, -2.75], [3.94, -2.2], [3.94, 0.6], [3.92, 1.7], [3.5, 2.7], [2.6, 3.58], [1.6, 3.66], [-1.6, 3.66], [-2.6, 3.58], [-3.5, 2.7], [-3.92, 1.7], [-3.94, 0.6], [-3.94, -2.2], [-3.9, -2.75], [-3.5, -FRONT], [-3.1, -FRONT]], 2), onLine = (line) => (u) => { const k = u * (line.length - 1), i = Math.min(line.length - 2, Math.floor(k)); return [mix(line[i][0], line[i + 1][0], k - i), mix(line[i][1], line[i + 1][1], k - i)]; };
const fisher = (fine) => {
  const n = createNet(), it = shellOf(SHELL), open = fine > 0.99, hue = lime(33, 4), flank = onLine(FLANK), high = (x, z) => it.under(x, z) + 0.14, q = (c) => Math.sign(c) * Math.abs(c) ** 0.42; stoop(n, fine, (u, o) => { const a = u * TURN; return [q(Math.sin(a)) * (4.5 + o), -0.15 - q(Math.cos(a)) * (4.5 + o)]; }, open ? 0.34 : 1); roofed(n, fine, it, HUES.pearl, { seed: 33, inner: INNER.ivory });
  n.sheet((u, v) => { const [x, z] = flank(u); return [x, mix(-0.2, high(x, z), v), z]; }, open ? FLANK.length - 1 : less(60, fine, 14), less(5, fine, 2), (u, v) => { const [x, z] = flank(u); return by(hue([x, v * 5, z]), 1.0 - 0.08 * v); }, OF.shell, {});
  const on = (x, y, out) => [x, y + ROOM_UP, -FRONT - out], face = () => [0, 0, -1], top = (x) => high(x, -FRONT) - ROOM_UP, white = by(hue([0, 1, -FRONT]), 1);
  if (open) {
    pierced(n, on, face, OPEN.door, rect(-1.45, 1.45, -0.2, 3.05), white); pierced(n, on, face, OPEN.fan, [[-3.14, 3.05], [3.14, 3.05], ...Array.from({ length: 13 }, (_, k) => { const x = 3.14 - (k / 12) * 6.28; return [x, top(x)]; })], white, 72);
    for (const e of [-1, 1]) pierced(n, on, face, OPEN.window.map(([x, y]) => [x + e * 2.24, y]), rect(...[e * 1.45, e * 3.14].sort((a, b) => a - b), -0.2, 3.05), white);
  } else {
    n.sheet((u, v) => { const x = mix(-3.14, 3.14, u); return on(x, mix(-0.3, top(x), v), 0); }, less(12, fine, 4), 1, white, OF.shell, { face }); doorway(n, fine, [0, ROOM_UP, -FRONT], 0.72, 2.45, "#1f7f86", 5); fan(n, fine, [0, ROOM_UP + 3.35, -FRONT], 2.15, 2.35, 13); for (const e of [-1, 1]) window_(n, fine, [e * 2.24, ROOM_UP + 0.9, -FRONT + 0.02], 0.58, 1.5);
  }
  // (A thread of gold and one of light over door and windows, and rays of gold round the fan.)
  for (const [y, w, hue_, kind] of [[2.98, 0.030, GOLD, OF.metal], [3.06, 0.022, AQUA, OF.light]]) n.sheet((u, v) => on(mix(-3.12, 3.12, u), y + (v - 0.5) * w, 0.022), 1, 1, hue_, kind, { face });
  if (fine > 0.12) { const arc_ = (a, k) => on(-Math.cos(a) * 2.15 * k, 3.37 + Math.sin(a) * 2.35 * k, 0.022), many = less(40, fine, 14); for (const k of [1.12, 1.20]) n.sheet((u, v) => arc_(u * Math.PI, k + 0.012 * v), many, 1, GOLD, OF.metal, { face }); for (let k = 0; k <= 26; k += 1) { const a = 0.03 + (k / 26) * (Math.PI - 0.06), long = k % 2 ? 1.27 : 1.34; n.bar(arc_(a, 1.21), arc_(a, long), 0.020, 0.008, 4, GOLD, OF.metal); } }
  for (const [k, [x, z]] of [[1.62, -3.75], [-1.62, -3.75], [3.75, -3.5]].entries()) potted(n, fine, [x, STEP_UP, z], [0.40, 0.36, 0.44][k], 5 + k); climbs(n, fine, [-3.7, 0.9, -4.0], [0.1, 2.9, 0.15], 41); return n.done();
};

/** The round house on the shore of Velisse: a drum, a narrower one on it, a dome wound like a snail's shell. */
const IN = 3.6, OUT = 3.9, UP_ = 2.62, UPPER = 2.92, HIGH = 2.75, EAVES = 5.05, ROUND = { door: bowed(0.74, 2.4, 0.60), window: bowed(0.62, 1.60, 0.58, 0.86), upper: bowed(0.40, 1.12, 0.40, 3.55), at: [0.86, -0.86], above: [0, 0.78, -0.78, 1.56, -1.56] };
const round = (fine) => {
  const n = createNet(), open = fine > 0.99, lay = lime(47, 6), dye = (a, y) => by(lay([Math.sin(a) * 4, y, Math.cos(a) * 4]), 1.08), on = (r0, r) => (s, y, out) => [Math.sin(s / r0) * (r + out), y + ROOM_UP, -Math.cos(s / r0) * (r + out)], face = (r0) => (s) => [Math.sin(s / r0), 0, -Math.cos(s / r0)]; stoop(n, fine, (u, o) => { const a = u * TURN; return [Math.sin(a) * (5.3 + o), -Math.cos(a) * (5.3 + o)]; }, open ? 0.32 : 1);
  const part = (r, a0, a1, y0, y1, many) => n.sheet((u, v) => { const a = mix(a0, a1, u); return [Math.sin(a) * r, mix(y0, y1, v) + ROOM_UP, -Math.cos(a) * r]; }, less(many, fine, 6), less(4, fine, 1), (u, v) => dye(mix(a0, a1, u), mix(y0, y1, v)), OF.shell, { flip: true }), field = (s, w, y0, y1) => [...Array.from({ length: 7 }, (_, k) => [s - w + (k / 6) * 2 * w, y0]), ...Array.from({ length: 7 }, (_, k) => [s + w - (k / 6) * 2 * w, y1])], TOP_ = 3.18;
  const rim = [[2.86, OUT], [2.90, OUT + 0.07], [2.99, OUT + 0.07], [3.05, OUT], [3.16, UPPER + 0.30], [3.24, UPPER - 0.02]]; n.lathe(rim.map(([y, r]) => [y + ROOM_UP, r]), less(72, fine, 18), (u, v) => dye(-u * TURN, v * 3), OF.shell); n.lathe([[2.885 + ROOM_UP, OUT + 0.078], [2.915 + ROOM_UP, OUT + 0.078]], less(72, fine, 18), GOLD, OF.metal); n.lathe([[2.78 + ROOM_UP, OUT + 0.012], [2.81 + ROOM_UP, OUT + 0.012]], less(72, fine, 18), AQUA, OF.light);
  if (open) {
    const w = 0.43 * IN, w2 = 0.39 * UP_, low = on(IN, OUT), up = on(UP_, UPPER); pierced(n, low, face(IN), ROUND.door, field(0, w, -0.25, 2.9), dye(0, 1)); for (const a of ROUND.at) pierced(n, low, face(IN), ROUND.window.map(([x, y]) => [x + a * IN, y]), field(a * IN, w, -0.25, 2.9), dye(a, 1));
    part(OUT, 1.29, TURN - 1.29, -0.25, 2.9, 44); for (const a of ROUND.above) pierced(n, up, face(UP_), ROUND.upper.map(([x, y]) => [x + a * UP_, y]), field(a * UP_, w2, TOP_, EAVES + 0.05), dye(a, 4), 32); part(UPPER, 1.95, TURN - 1.95, TOP_, EAVES + 0.05, 30);
  } else {
    part(OUT, 0, TURN, -0.25, 2.9, 60); part(UPPER, 0, TURN, TOP_, EAVES + 0.05, 48); doorway(n, fine, [0, ROOM_UP, -OUT - 0.02], 0.72, 2.36, "#3f8a6a", 12); for (const [r, a, y, w, h] of [...ROUND.at.map((a) => [OUT, a, 0.9, 0.6, 1.5]), ...ROUND.above.map((a) => [UPPER, a, 3.58, 0.38, 1.05])]) window_(n, fine, [Math.sin(a) * (r - 0.03), y + ROOM_UP, -Math.cos(a) * (r - 0.03)], w, h, [Math.sin(a), 0, -Math.cos(a)]);
  }
  dome(n, fine, [0, EAVES + ROOM_UP, 0], UPPER + 0.03, null, { drum: 0.36, tall: 1.0, ribs: 10 });
  for (const [k, a] of [0.50, -0.50, 1.30, -1.30].entries()) potted(n, fine, [Math.sin(a) * 4.55, STEP_UP, -Math.cos(a) * 4.55], [0.44, 0.40, 0.52, 0.48][k], 7 + k); return n.done();
};

const ringed = (r, a0, a1, many, thick) => bent((t) => { const a = mix(a0, a1, t); return [Math.sin(a) * r, -Math.cos(a) * r]; }, many, thick), at = (a, r, wide) => [Math.sin(a) * r, -Math.cos(a) * r, wide], seats = (x, z, r, turns) => turns.map((a) => [x + Math.cos(a) * r, z + Math.sin(a) * r, 0.30]);
// (As cottages.py has them.)
const FISHER = [
  wall(-3.9, -3.14, -0.72, -2.80), wall(0.72, -3.14, 3.9, -2.80), ...bent(onLine(FLANK), 22, 0.40), ...turned([wall(-3.6, -1.95, -2.80, 1.35), [2.05, -1.10, 0.66], ...seats(2.05, -1.10, 1.02, [0.55, 2.45, 4.55]), wall(-0.46, 1.10, 1.56, 3.3), [-0.85, 2.96, 0.25], [1.95, 2.96, 0.25], [-2.45, 2.15, 0.31], [2.62, 0.95, 0.47], [3.32, 0.22, 0.2], [1.15, 0.55, 0.28], [-3.02, -2.28, 0.28], [3.08, -2.32, 0.28], [3.02, 2.10, 0.28]]), [1.62, -3.75, 0.36], [-1.62, -3.75, 0.33], [3.75, -3.5, 0.4]];
const BED = 3.62, ROUNDED = [
  ...ringed(3.76, 0.206, TURN - 0.206, 26, 0.40), ...turned([...ringed(IN - 0.36, 1.36, 2.36, 5, 0.68), [Math.sin(-0.98) * 2.05, -Math.cos(-0.98) * 2.05, 0.66], ...seats(Math.sin(-0.98) * 2.05, -Math.cos(-0.98) * 2.05, 1.0, [0.35, 2.35, 4.6]), along([Math.sin(BED) * (IN - 0.3), -Math.cos(BED) * (IN - 0.3)], [Math.sin(BED) * (IN - 2.42), -Math.cos(BED) * (IN - 2.42)], 2.02), at(0.86, 2.45, 0.47), at(1.18, 3.02, 0.2), at(0.50, 3.12, 0.16), at(2.62, 3.05, 0.30), at(2.78, 2.62, 0.25), at(2.86, 3.18, 0.22), at(0.46, 3.22, 0.26), at(-0.46, 3.22, 0.26), at(-1.62, 3.22, 0.28), at(-1.95, 3.22, 0.27)]), at(0.50, 4.55, 0.4), at(-0.50, 4.55, 0.36), at(1.30, 4.55, 0.47), at(-1.30, 4.55, 0.43)];
export const COTTAGE_FEET = Object.freeze({ "home-seyara": [[0, 0.3, 3.95, 3.4]], "home-velisse": [[0, 0, 3.95]] });
export const cottageShapes = () => ({ "home-seyara": [fisher, NEAR, true, FISHER], "home-velisse": [round, NEAR, true, ROUNDED] });
