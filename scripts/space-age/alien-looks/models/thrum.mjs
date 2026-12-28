// A Thrum worker: about as long as a large dog. Looks along +z.
import { abs, atan2, bake, ball, bend, both, clamp, cloudy, cos, cut, egg, hypot, join, limb, max, min, mix, run, sin, soft } from "../sculpt.mjs";
const legs = [[[0.13, 0.37, 0.2], [0.38, 0.6, 0.42], [0.55, 0.3, 0.72], [0.6, 0.03, 0.86]], [[0.15, 0.36, 0.02], [0.46, 0.64, 0.02], [0.74, 0.28, 0.02], [0.84, 0.03, 0.05]], [[0.14, 0.37, -0.16], [0.42, 0.7, -0.4], [0.66, 0.32, -0.78], [0.74, 0.03, -1.0]]];
const feel = bend([[0.05, 0.46, 0.62, 0.012], [0.1, 0.62, 0.74, 0.01], [0.17, 0.66, 0.93, 0.008], [0.21, 0.58, 1.1, 0.006]], 6);
let shell, leg, eye, gap, soft_;
const ringed = (z, step) => { const t = z / step, k = t - Math.floor(t); return k; };
const f = (sx, y, z) => {
  const x = abs(sx);
  // The hind body: one ring lapping over the next, with softer skin between that lets the light out.
  const lift = 0.44 - 0.1 * clamp((-z - 0.3) / 0.9) ** 2 + 0.03, t = clamp((-z - 0.2) / 1.05), wide = 0.05 + 0.27 * Math.sin(Math.min(1, t * 1.12) ** 0.62 * 2.55) ; const k = ringed(-z - 0.2, 0.115);
  const round = hypot(x / 1.08, (y - lift) * (y > lift ? 1.05 : 1.25)) - max(0.012, wide); const lap = 0.03 * k; let hind = both(round - lap, max(-z - 1.27, z + 0.17), 0.05); gap = k;
  let d = hind * 0.7;
  // The middle: a high, keeled shield; the head under its edge, with a blunt snout and short feelers for a mouth.
  let mid = egg(x, y, z, 0, 0.45, 0.03, 0.21, 0.19, 0.3); mid = join(mid, egg(x, y, z, 0, 0.58, 0.02, 0.05, 0.1, 0.26), 0.12); mid += 0.012 * soft(0.02, 0.0, abs(z - 0.14 + 0.15 * x)) + 0.01 * soft(0.016, 0, abs(z + 0.08 + 0.1 * x)); mid = join(mid, egg(x, y, z, 0.2, 0.44, 0.1, 0.05, 0.035, 0.24), 0.05);
  let head = egg(x, y, z, 0, 0.4, 0.46, 0.155, 0.12, 0.2); head = join(head, egg(x, y, z, 0, 0.33, 0.62, 0.085, 0.07, 0.13), 0.09); head = join(head, egg(x, y, z, 0.09, 0.46, 0.5, 0.05, 0.05, 0.12), 0.05); head += 0.008 * soft(0.012, 0, x) * soft(0.36, 0.4, y);
  for (let n = 0; n < 2; n += 1) head = join(head, egg(x, y, z, 0.03 + n * 0.035, 0.29 - n * 0.005, 0.7 - n * 0.045, 0.026, 0.05, 0.034), 0.012);
  d = min(d, join(mid, head, 0.05)); shell = d;
  leg = run(x, y, z, feel, 0.004);
  for (const [a, b, c, e] of legs) {
    if (hypot(x - 0.45, y - 0.35, z - b[2]) > 1.1) continue;
    let one = join(limb(x, y, z, a, b, 0.05, 0.038), ball(x, y, z, ...b, 0.044), 0.02); one = join(one, egg(x, y, z, mix(a[0], b[0], 0.42), mix(a[1], b[1], 0.42), mix(a[2], b[2], 0.42), 0.075, 0.075, 0.065), 0.06); one = min(one, join(limb(x, y, z, b, c, 0.034, 0.024), ball(x, y, z, ...c, 0.031), 0.015)); one = min(one, limb(x, y, z, c, e, 0.024, 0.017)); one = join(one, egg(x, y, z, e[0] + 0.01, 0.022, e[2] + 0.02, 0.032, 0.02, 0.046), 0.02); leg = min(leg, one);
  }
  eye = 1e9; for (let n = 0; n < 5; n += 1) { const a = n / 4; eye = min(eye, ball(x, y, z, 0.062 + 0.094 * a, 0.435 + 0.022 * a, 0.668 - 0.19 * a, 0.027 - 0.0022 * n)); } 
  return min(shell + 0.004 * (cloudy(sx * 14, y * 14, z * 14, 2) - 0.5), leg, eye);
};
bake("thrum", f, { from: [-0.95, -0.02, -1.35], to: [0.95, 0.85, 1.2], cell: Number(process.env.CELL || 0.0052), open: 0.12, paint: (x, y, z, n, open) => {
  const c = cloudy(x * 9, y * 9, z * 9, 4), fine = cloudy(x * 40, y * 40, z * 40, 2);
  if (eye < min(shell, leg)) return { c: [0.012, 0.008, 0.004], rough: 0.06, kind: 0, bump: 0 };
  if (leg < shell) { const tip = soft(0.35, 0.05, y); return { c: [mix(0.075, 0.03, tip) * mix(0.7, 1.3, c), mix(0.04, 0.017, tip) * mix(0.7, 1.3, c), mix(0.017, 0.009, tip)], rough: 0.36, kind: 4, bump: 0.35 }; }
  if (z < -0.2) { const rim = soft(0.72, 0.95, gap), deep = soft(0.16, 0.02, gap); return { c: [mix(0.055, 0.42, rim) * mix(0.7, 1.25, c), mix(0.03, 0.33, rim) * mix(0.7, 1.25, c), mix(0.014, 0.2, rim) * mix(0.7, 1.2, c)], rough: mix(0.3, 0.5, rim), glow: deep * 0.9 * soft(-0.25, -0.5, z), kind: 4, bump: 0.4 }; }
  const ridge = soft(0.62, 0.68, y) + soft(0.19, 0.24, abs(x)) * soft(0.3, 0.2, abs(z - 0.1)); const r = clamp(ridge); return { c: [mix(0.05, 0.36, r) * mix(0.6, 1.3, c), mix(0.026, 0.28, r) * mix(0.6, 1.3, c), mix(0.012, 0.17, r) * mix(0.6, 1.3, c)], rough: 0.32 + 0.15 * fine, kind: 4, bump: 0.4 };
} });
