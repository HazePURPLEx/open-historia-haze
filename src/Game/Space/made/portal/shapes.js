/*! Open Historia — made worlds: the great portals of the Liss, as shapes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A ring as wide as a town, with seven shells on its rim. At rest the shells are folded over the way through, as a bud is; to open it they fan out and lean back, and the crystal at the foot of each throws its light to the middle, where the door
// is drawn. In kilometres: the ring lies in x and y, ships go through along z, and the shells stand on its front (+z). `fine` goes from 1 down, for how far off it is seen.
import { BufferAttribute, BufferGeometry } from "three";
import { hash, mix, rgb } from "../noise.js";

export const TURN = Math.PI * 2, MANY = 7;
/** What a point is made of (look.js): pearl, gold, turquoise light, hull with windows, dark glass, warm light, a garden under glass, a shell lit from its foot, crystal. */
export const STUFF = Object.freeze({ pearl: 0, gold: 1, light: 2, hull: 3, glass: 4, warm: 5, garden: 6, litshell: 7, crystal: 8 });
const { pearl, gold, light, hull, glass, warm, garden, litshell, crystal } = STUFF;
// (The colours of the ring round their world, planet/ring/clay.js on the branch of that ring: to be fetched from there once both are joined.)
const CREAM = "#efe6d4", WHITE = "#f4ecdd", GOLD = "#dba645", GLOW = "#6fe9e4", DEEP = "#0d3440", AMBER = "#ffc27a", GREEN = "#3f7d3a";
/** How large: the way through, the middle of the ring's hull, how thick that is outwards and along the way, and how long a shell is. */
export const WIDE = Object.freeze({ door: 3.06, ring: 3.46, out: 0.36, deep: 0.44, shell: 3.5, whole: 7.3 });

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], long = (a) => Math.hypot(...a), unit = (a) => { const l = long(a) || 1; return a.map((v) => v / l); };
const less = (many, fine, least = 3) => Math.max(least, Math.round(many * fine));

/** The clay: sheets of points, each with its colour and `what`: its stuff, how far along and across it is in metres, and how much warm light falls on it. */
export const clay = (fine = 1) => {
  const pos = [], nor = [], tint = [], what = [], index = [];
  const n = {
    /** at(u, v) gives a point. `from(u, v)`: a point behind the sheet, so that it faces away from there; else `flip`. `warmth(u, v)`; `size`: how long it is each way in metres, where that isn't to be measured. */
    sheet(at, nu, nv, stuff, hue, { from = null, flip = false, warmth = null, size = null, exact = false } = {}) {
      const U = exact ? nu : less(nu, fine, nu > 2 ? 3 : 1), V_ = exact ? nv : less(nv, fine, nv > 2 ? 3 : 1), first = pos.length / 3, e = 1e-3, dye = typeof hue === "function" ? hue : ((c) => () => c)(rgb(hue));
      const far = (tell) => { let sum = 0, last = tell(0); for (let k = 1; k <= 24; k += 1) { const p = tell(k / 24); sum += long(sub(p, last)); last = p; } return sum * 1000; }, [w, h] = size || [Math.max(far((t) => at(t, 0.5)), far((t) => at(t, 0.05))), far((t) => at(0.5, t))]; let facing = 0;
      for (let j = 0; j <= V_; j += 1) for (let i = 0; i <= U; i += 1) {
        const u = i / U, v = j / V_, p = at(u, v), s = sub(at(Math.min(1, u + e), v), at(Math.max(0, u - e), v)), t = sub(at(u, Math.min(1, v + e)), at(u, Math.max(0, v - e))); let m = cross(s, t); m = long(m) < 1e-14 ? [0, 0, 1] : unit(m);
        if (from) { const o = sub(p, from(u, v)); facing += m[0] * o[0] + m[1] * o[1] + m[2] * o[2]; }
        pos.push(...p); nor.push(...m); tint.push(...dye(u, v)); what.push(stuff, u * w, v * h, warmth ? warmth(u, v) : 0);
      }
      const turned = from ? facing < 0 : flip; if (turned) for (let k = first * 3; k < nor.length; k += 1) nor[k] = -nor[k];
      const row = U + 1; for (let j = 0; j < V_; j += 1) for (let i = 0; i < U; i += 1) { const a = first + j * row + i, b = a + 1, c = a + row, d = c + 1; if (turned) index.push(a, c, b, b, c, d); else index.push(a, b, c, b, d, c); } return n;
    },
    /** A round bar along a line; `r`: how thick, or r(v). */
    rope(line, r, many, stuff, hue, { sides = 7, flat = 1, more = {} } = {}) {
      const thick = typeof r === "function" ? r : () => r;
      return n.sheet((u, v) => { const p = line(v), d = unit(sub(line(Math.min(1, v + 0.004)), line(Math.max(0, v - 0.004)))), s = unit(Math.abs(d[2]) < 0.9 ? cross(d, [0, 0, 1]) : cross(d, [1, 0, 0])), q = cross(d, s), a = u * TURN; return p.map((x, k) => x + (s[k] * Math.cos(a) + q[k] * Math.sin(a) * flat) * thick(v)); }, sides, many, stuff, hue, { from: (_, v) => line(v), ...more });
    },
    box(mid, axes, size, stuff, hue) { for (let f = 0; f < 3; f += 1) for (const s of [-1, 1]) { const p = (f + 1) % 3, q = (f + 2) % 3; n.sheet((u, v) => mid.map((x, k) => x + axes[f][k] * s * size[f] / 2 + axes[p][k] * (u - 0.5) * size[p] + axes[q][k] * (v - 0.5) * size[q]), 1, 1, stuff, hue, { from: () => mid, exact: true }); } return n; },
    get many() { return index.length / 3; },
    done() { const g = new BufferGeometry(), put = (name, all, size) => g.setAttribute(name, new BufferAttribute(new Float32Array(all), size)); put("position", pos, 3); put("normal", nor, 3); put("tint", tint, 3); put("what", what, 4); g.setIndex(new BufferAttribute(new Uint32Array(index), 1)); return g; },
  };
  return n;
};
const round = (a, r, z) => [Math.cos(a) * r, Math.sin(a) * r, z];
/** Where the shells stand: the first at the top. */
export const wayOf = (n) => Math.PI / 2 + (n / MANY) * TURN;
const nearest = (a) => { const step = TURN / MANY, d = (((a - Math.PI / 2) % step) + step * 1.5) % step - step / 2; return Math.abs(d); };
const swells = (a) => 1 + 0.42 * Math.exp(-((nearest(a) / 0.15) ** 2));

/** The ring itself. */
export const ringShape = (fine = 1) => {
  const n = clay(fine), { ring: R, out, deep } = WIDE, mid = (u) => round(u * TURN, R, 0);
  // Its hull goes round from one lip of the way through to the other; `c`: 0 at the inner side, going by the front.
  const at = (u, c, k = 1) => { const a = u * TURN, s = swells(a), w = c * TURN, e = 2 / 2.7, x = -Math.cos(w), z = Math.sin(w), full = (v) => Math.sign(v) * Math.abs(v) ** e; return round(a, R + full(x) * out * k * (x > 0 ? s : 1), full(z) * deep * k * (0.75 + 0.25 * s)); }, LIP = 0.085;
  const band = (c0, c1, many, stuff, hue, k = 1) => n.sheet((u, v) => at(u, mix(c0, c1, v), k), 336, many, stuff, hue, { from: mid });
  // (Pearl, with two galleries of windows on the front and the back, and a broad one round the outside.)
  for (const [c0, c1, stuff, hue, k] of [[LIP, 0.155, pearl, CREAM, 1], [0.155, 0.225, hull, WHITE, 0.975], [0.225, 0.335, pearl, CREAM, 1], [0.335, 0.455, hull, WHITE, 0.98], [0.455, 0.545, glass, DEEP, 0.965], [0.545, 0.665, hull, WHITE, 0.98], [0.665, 0.775, pearl, CREAM, 1], [0.775, 0.845, hull, WHITE, 0.975], [0.845, 1 - LIP, pearl, CREAM, 1]]) band(c0, c1, Math.max(3, Math.round((c1 - c0) * 60)), stuff, hue, k);
  for (const c of [LIP, 1 - LIP]) n.rope((v) => at(v, c), 0.052, 336, gold, GOLD, { sides: 9 });
  for (const c of [0.155, 0.225, 0.335, 0.455, 0.545, 0.665, 0.775, 0.845]) n.rope((v) => at(v, c), 0.016, 336, gold, GOLD, { sides: 5 });
  for (const c of [0.19, 0.81]) n.rope((v) => at(v, c, 1.0), 0.007, 336, warm, AMBER, { sides: 4 });
  // The channel round the way through: dark, ribbed, and in it the line of light the door hangs in.
  const [p0, p1] = [at(0, LIP), at(0, 1 - LIP)], inner = p0[0], half = p0[2]; void p1;
  n.sheet((u, v) => { const t = v * 2 - 1; return round(u * TURN, inner + 0.15 * (1 - t ** 4), half * t); }, 336, 6, glass, DEEP, { from: (u) => round(u * TURN, R, 0) });
  if (fine > 0.4) for (let k = 0; k < 168; k += 1) { const a = (k / 168) * TURN, axes = [round(a, 1, 0), [-Math.sin(a), Math.cos(a), 0], [0, 0, 1]], big = k % 6 === 0; for (const s of [-1, 1]) n.box(round(a, inner + 0.06, s * half * 0.52), axes, [big ? 0.12 : 0.07, big ? 0.032 : 0.014, half * 0.62], big ? gold : pearl, big ? GOLD : CREAM); }
  n.sheet((u, v) => round(u * TURN, inner + 0.035, (v - 0.5) * 0.085), 336, 1, light, GLOW, { from: (u) => round(u * TURN, R, 0), size: [1, 1] });
  // Seven clasps, a shell's foot in each: a drum of gold between two cheeks of pearl.
  for (let k = 0; k < MANY; k += 1) {
    const a = wayOf(k), o = round(a, 1, 0), t = [-Math.sin(a), Math.cos(a), 0], on = (x, y, z) => [o[0] * x + t[0] * y, o[1] * x + t[1] * y, z], [X, Z] = HINGE;
    n.sheet((u, v) => { const w = u * TURN, r = [0.001, 0.13, 0.15, 0.15, 0.13, 0.001][Math.round(v * 5)]; return on(X + Math.cos(w) * r, [-0.40, -0.40, -0.37, 0.37, 0.40, 0.40][Math.round(v * 5)], Z + Math.sin(w) * r); }, 24, 5, gold, GOLD, { from: () => on(X, 0, Z), exact: true });
    for (const s of [-1, 1]) n.sheet((u, v) => { const w = u * TURN, r = 0.25 * Math.sqrt(Math.max(0, 1 - (v * 2 - 1) ** 2)) ** 0.7 + 0.001; return on(X - 0.04 + Math.cos(w) * r * 1.15, s * 0.50 + (v - 0.5) * 0.17, Z - 0.05 + Math.sin(w) * r); }, 26, 8, pearl, CREAM, { from: () => on(X, s * 0.50, Z) });
    // (Behind it, to the outside, the crest that the small gates on the ring of their world wear too: a needle of gold between two horns of pearl.)
    const root = R + out * 1.25; n.rope((v) => on(root + 1.35 * v, 0, -0.14), (v) => 0.055 * (1 - v) ** 0.75 + 0.002, 14, gold, GOLD, { sides: 9 }); n.sheet((u, v) => { const w = u * TURN, e = (v - 0.5) * Math.PI; return on(root + 0.34 + Math.sin(e) * 0.09, Math.cos(w) * Math.cos(e) * 0.10, -0.14 + Math.sin(w) * Math.cos(e) * 0.10); }, 14, 8, pearl, CREAM, { from: () => on(root + 0.34, 0, -0.14) });
    for (const s of [-1, 1]) { n.rope((v) => on(root - 0.10 + 0.86 * v ** 1.7, s * (0.62 * (1 - v) ** 1.25 + 0.05), -0.14), (v) => 0.050 * (1 - v * 0.55), 16, pearl, CREAM, { sides: 8, flat: 0.7 }); n.rope((v) => on(root - 0.045 + 0.86 * v ** 1.7, s * (0.62 * (1 - v) ** 1.25 + 0.06), -0.14), 0.012, 16, gold, GOLD, { sides: 4 }); }
  }
  return n.done();
};
/** Where a shell turns: how far out, and how far to the front. */
export const HINGE = Object.freeze([3.70, 0.44]);

// --- The shells. In the frame of one: x outwards from the ring, y along its rim, z to the front.
const RIBS = 17, REST = { lean: 2.26, half: 0.60, bend: 1.02, pleat: 0.062, roll: 0.30, sharp: 0.44, big: 1.07 }, OPEN = { lean: 0.52, half: 0.93, bend: 0.98, pleat: 0.040, roll: 0, sharp: 0.30, big: 1 };
/** The seven smaller ones between them: at rest they lie under the great ones and close what those leave open at the rim. */
const LOW = Object.freeze({ lean: 2.86, half: 0.92, bend: 0.30, pleat: 0.045, roll: 0.02, sharp: 0.30, big: 1 }), LOW_OPEN = Object.freeze({ ...OPEN, lean: 0.20, bend: 0.80 });
const ease = (t) => t * t * (3 - 2 * t);
/** How a shell stands while the portal is so far open, 0 to 1. */
export const poseOf = (open, low = false) => { const k = ease(Math.min(1, Math.max(0, open))), [a, b] = low ? [LOW, LOW_OPEN] : [REST, OPEN]; return Object.fromEntries(Object.keys(a).map((key) => [key, mix(a[key], b[key], k)])); };
/** A point of it: `f` from one side to the other (-1 to 1), `s` from its foot to its edge, `lift`: how far off its inner face. */
export const onShell = (pose, f, s, lift = 0) => {
  const { lean, half, bend, pleat, roll, sharp, big } = pose, a = f * half, side = Math.abs(f), rib = (f * 0.5 + 0.5) * RIBS, wave = Math.abs(Math.sin(rib * Math.PI)), L = WIDE.shell * big * (1 - sharp * side ** 2.2) * (1 - 0.018 * (1 - wave) * s ** 8), foot = 0.10, r = foot + (L - foot) * s;
  const run = r * Math.cos(a), across = r * Math.sin(a) + f * 0.24 * (1 - s) ** 2, b = bend / WIDE.shell, up = pleat * (wave - 0.5) * Math.min(1, s * 2.2) * (0.35 + s) + 0.13 * across * across + lift;
  const w = run * b, along = Math.sin(w) / b, high = (1 - Math.cos(w)) / b, t = Math.cos(w), q = Math.sin(w), x0 = along - q * up, n0 = high + t * up, y = across * Math.cos(roll) - n0 * Math.sin(roll) * 0.5, n1 = n0 + across * Math.sin(roll), c = Math.cos(lean), d = Math.sin(lean);
  return [HINGE[0] + c * x0 - d * n1, y, HINGE[1] + d * x0 + c * n1];
};
/** One shell in a pose. */
export const shellShape = (open, fine = 1, low = false) => {
  const n = clay(fine), pose = poseOf(open, low), THICK = 0.105, cream = rgb(CREAM), blush = rgb("#f0d3b4"), white = rgb(WHITE), inside = (u, v) => onShell(pose, u * 2 - 1, v, -THICK / 2), at = (u, v) => onShell(pose, u * 2 - 1, v), back = (u, v) => onShell(pose, u * 2 - 1, v, -THICK);
  n.sheet(at, RIBS * 10, 44, litshell, (u, v) => { const rib = Math.abs(Math.sin(u * RIBS * Math.PI)); return cream.map((c, k) => mix(blush[k], c, Math.min(1, v * 1.4)) * (0.66 + 0.34 * rib ** 0.7) * 0.94); }, { from: inside, warmth: (u, v) => { const rib = Math.abs(Math.sin(u * RIBS * Math.PI)); return 0.62 * Math.exp(-v * 3.4) * (0.45 + 0.55 * rib) + 0.10 * (1 - rib) ** 3 + 0.05 * Math.exp(-(1 - v) * 12); } });
  n.sheet(back, RIBS * 10, 44, hull, (u, v) => cream.map((c, k) => mix(c, white[k], v)), { from: inside });
  // (A hundred metres thick: along its edge run eleven storeys of windows, on both sides too.)
  n.sheet((u, v) => onShell(pose, u * 2 - 1, 1, -THICK * v), RIBS * 10, 1, hull, WHITE, { from: (u) => onShell(pose, u * 2 - 1, 0.9, -THICK / 2) }); for (const f of [-1, 1]) n.sheet((u, v) => onShell(pose, f, u, -THICK * v), 44, 1, hull, WHITE, { from: (u) => onShell(pose, f * 0.9, u, -THICK / 2) });
  // Gold along its edge, both sides and every seam between its ribs; a thread of light just inside the edge.
  for (const h of [0.004, -THICK - 0.004]) { n.rope((v) => onShell(pose, v * 2 - 1, 1, h), 0.015, RIBS * 10, gold, GOLD, { sides: 6 }); for (const f of [-1, 1]) n.rope((v) => onShell(pose, f, v, h), 0.015, 44, gold, GOLD, { sides: 6 }); } n.rope((v) => onShell(pose, v * 2 - 1, 1.003, -THICK / 2), 0.006, RIBS * 10, light, GLOW, { sides: 4 });
  for (let k = 1; k < RIBS; k += 1) { const f = (k / RIBS) * 2 - 1; n.rope((v) => onShell(pose, f, 0.03 + v * 0.965, 0.006), (v) => 0.008 + 0.008 * v, 40, gold, GOLD, { sides: 5 }); 
    // (Behind, the beams that carry it: deep at the foot, slender at the edge.)
    const deep_ = (v) => (low ? 0.07 : 0.15) * (1 - v) ** 1.3 + 0.022; for (const s of [-1, 1]) n.sheet((u, v) => { const p = onShell(pose, f, 0.06 + v * 0.93, -THICK - deep_(v) * u), q = onShell(pose, f + 0.02, 0.06 + v * 0.93, -THICK), o = unit(sub(q, onShell(pose, f - 0.02, 0.06 + v * 0.93, -THICK))); return p.map((x, i) => x + o[i] * s * 0.014); }, 1, 30, pearl, CREAM, { from: (_, v) => onShell(pose, f, 0.06 + v * 0.93, -THICK - 0.05) }); n.rope((v) => onShell(pose, f, 0.06 + v * 0.93, -THICK - deep_(v)), 0.015, 30, gold, GOLD, { sides: 5 }); }
  n.rope((v) => onShell(pose, (v * 2 - 1) * 0.985, 0.965, 0.018), 0.006, RIBS * 10, light, GLOW, { sides: 4 });
  // (Lamps where the ribs begin, and three rings of small windows across the back.)
  for (let k = 0; k < RIBS; k += 1) { const f = ((k + 0.5) / RIBS) * 2 - 1; n.sheet((u, v) => onShell(pose, f + (u - 0.5) * 0.05, 0.16 + v * 0.028, 0.02), 2, 2, warm, AMBER, { from: () => onShell(pose, f, 0.17, -0.2), exact: true }); }
  for (const s of [0.42, 0.66, 0.86]) n.rope((v) => onShell(pose, (v * 2 - 1) * 0.97, s, -THICK - 0.012), 0.010, RIBS * 10, warm, AMBER, { sides: 4 });
  // Its crystal, held over its foot by three arms of gold.
  if (low) return n.done(); const heart = heartOf(open), up = unit(sub(onShell(pose, 0, 0.20, 1), onShell(pose, 0, 0.20, 0))), s = [0, 1, 0], t = cross(up, s);
  for (const k of [0, 1, 2]) { const w = (k / 3) * TURN + 0.5, foot = onShell(pose, Math.cos(w) * 0.55, 0.17 + 0.075 * Math.sin(w), 0.01), knee = heart.map((x, i) => x + (s[i] * Math.cos(w) + t[i] * Math.sin(w)) * 0.24 - up[i] * 0.05), end = heart.map((x, i) => x + (s[i] * Math.cos(w) + t[i] * Math.sin(w)) * 0.10 + up[i] * 0.10); n.rope((v) => foot.map((x, i) => x * (1 - v) ** 2 + 2 * v * (1 - v) * knee[i] * 1 + end[i] * v * v), (v) => 0.034 * (1 - v * 0.65), 12, gold, GOLD); }
  for (const e of [-1, 1]) n.sheet((u, v) => { const w = u * TURN, r = 0.105 * (1 - v); return heart.map((x, i) => x + (s[i] * Math.cos(w) + t[i] * Math.sin(w)) * r + up[i] * e * 0.24 * v); }, 6, 1, crystal, GLOW, { from: () => heart, exact: true });
  return n.done();
};
/** Where the crystal of a shell is, in the shell's frame. */
export const heartOf = (open) => onShell(poseOf(open), 0, 0.17, 0.42);

/** A tower on the outside of the ring, 1 high, standing along x: one of three. */
export const spireShape = (kind, fine = 1) => {
  const n = clay(fine), slim = [0.60, 0.42, 1][kind], bow = [0.16, 0, -0.10][kind], r = (h) => [0.150 * Math.sin(Math.PI * Math.min(1, 0.30 + h * 0.70)) ** 0.8, 0.135 * (1 - h ** 3.2) ** 0.8, 0.110 * (1 - 0.45 * h) * (1 - h ** 14)][kind], turn = (h) => [0.5, 1.5, 0.2][kind] * h, at = (a, h, k = 1) => { const x = Math.cos(a) * r(h) * k, z = Math.sin(a) * r(h) * k * slim, t = turn(h); return [h, x * Math.cos(t) - z * Math.sin(t) + bow * h * h, x * Math.sin(t) + z * Math.cos(t)]; }, from = (_, v) => [v, bow * v * v, 0];
  // (Glass between two shells of pearl, as the towers of their city are, gold along the edges.)
  for (const [a0, a1, stuff, hue, k] of [[0.45, 2.69, glass, DEEP, 0.96], [2.69, 3.59, pearl, CREAM, 1.04], [3.59, 5.83, kind === 2 ? hull : glass, kind === 2 ? WHITE : DEEP, 0.96], [5.83, 6.73, pearl, CREAM, 1.04]]) n.sheet((u, v) => at(mix(a0, a1, u), v * 0.99, k), 9, 24, stuff, hue, { from, size: [240, 1000] });
  for (const a of [0.45, 2.69, 3.59, 5.83]) n.rope((v) => at(a, v * 0.985, 1.05), 0.0065, 20, gold, GOLD, { sides: 5 }); n.sheet((u, v) => at(u * TURN, 0.99, v), 14, 1, pearl, CREAM); return n.done();
};
/** Gardens under a long vault of glass, on the front of the ring from one clasp to the next: the arc round an angle of 0. */
export const gardenShape = (fine = 1) => { const n = clay(fine), half = 0.262, on = (a, v, k = 1) => { const w = Math.sin(Math.PI * (0.02 + v * 0.96)) ** 0.22, r = WIDE.ring - Math.cos(a) * 0.150 * w * k; return round((v - 0.5) * 2 * half, r, WIDE.deep * 0.90 + Math.sin(a) * 0.125 * w * k); }, from = (_, v) => round((v - 0.5) * 2 * half, WIDE.ring, WIDE.deep * 0.8); n.sheet((u, v) => on(u * Math.PI, v), 14, 60, garden, GREEN, { from }); for (let k = 0; k <= 30; k += 1) n.rope((v) => on(v * Math.PI, 0.012 + k * 0.0325, 1.02), k % 5 ? 0.0045 : 0.010, 12, k % 5 ? pearl : gold, k % 5 ? CREAM : GOLD, { sides: 4 }); for (const a of [0, Math.PI * 0.28, Math.PI / 2, Math.PI * 0.72, Math.PI]) n.rope((v) => on(a, v, 1.03), a && a < 3 ? 0.005 : 0.014, 60, a && a < 3 ? pearl : gold, a && a < 3 ? CREAM : GOLD, { sides: 5 }); return n.done(); };
/** A pier on the back of the ring, along -z. */
export const pierShape = (fine = 1) => { const n = clay(fine); n.rope((v) => [0, 0, -v * 0.30], (v) => 0.020 - 0.006 * v, 4, pearl, CREAM, { sides: 8 }); n.rope((v) => [0, 0, -0.10 - v * 0.02], 0.026, 1, gold, GOLD, { sides: 8 }); n.rope((v) => [0.022, 0, -v * 0.29], 0.004, 2, light, GLOW, { sides: 4 }); n.rope((v) => [0, (v - 0.5) * 0.12, -0.29], 0.010, 3, gold, GOLD, { sides: 6 }); return n.done(); };
/** A pearl of light that marks the way in, 60 metres high. */
export const buoyShape = (fine = 1) => { const n = clay(fine); n.sheet((u, v) => { const a = u * TURN, e = (v - 0.5) * Math.PI; return [Math.cos(a) * Math.cos(e) * 0.022, Math.sin(e) * 0.022, Math.sin(a) * Math.cos(e) * 0.022]; }, 12, 8, warm, "#ffe2b0", { from: () => [0, 0, 0] }); n.rope((v) => { const a = v * TURN; return [Math.cos(a) * 0.034, 0, Math.sin(a) * 0.034]; }, 0.005, 20, gold, GOLD, { sides: 5 }); n.rope((v) => [0, -0.02 - v * 0.05, 0], (v) => 0.008 * (1 - v) + 0.001, 2, gold, GOLD, { sides: 5 }); return n.done(); };
/** Where all that stands on the ring is: { spires: [[kind, matrix-like: at, way (outwards), long, wide]], gardens: [angle], piers: [angle] }. */
export const standsOn = () => {
  const spires = [], gardens = [], piers = []; for (let k = 0; k < MANY; k += 1) { const mid = wayOf(k) + TURN / MANY / 2; for (let i = 0; i < 5; i += 1) { const off = (i - 2) / 2, tall = (0.98 - 0.62 * Math.abs(off) ** 0.9) * (0.62 + 0.45 * hash(i, k, 5)); spires.push({ kind: Math.floor(hash(i, k, 9) * 3), a: mid + off * 0.235 + 0.01 * hash(i, k, 3), z: (hash(i, k, 7) - 0.5) * 0.30, long: Math.max(0.20, tall), wide: 1.35 + 0.5 * hash(i, k, 2), turn: hash(i, k, 4) * 6 }); } gardens.push(mid); for (let i = 0; i < 16; i += 1) piers.push(wayOf(k) + (i / 16) * (TURN / MANY)); }
  return { spires, gardens, piers };
};
