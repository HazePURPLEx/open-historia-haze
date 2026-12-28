// A Hurn: four legs, two arms, low and heavy, under plates of horn that carry its oaths. Looks along +z. In metres.
import { abs, bake, bend, block, both, clamp, cloudy, cut, egg, hypot, join, limb, max, min, mix, plate, run, sin, soft, turnTo, ball } from "../sculpt.mjs";
const front = bend([[0.4, 1.0, 0.3, 0.27], [0.56, 0.55, 0.42, 0.19], [0.55, 0.22, 0.36, 0.15], [0.56, 0.1, 0.42, 0.18]], 3), back = bend([[0.34, 1.0, -1.0, 0.33], [0.52, 0.62, -0.86, 0.22], [0.52, 0.32, -1.18, 0.135], [0.53, 0.1, -1.08, 0.175]], 3);
const arm = bend([[0.5, 1.5, 0.62, 0.2], [0.86, 1.12, 0.78, 0.15], [0.84, 0.92, 0.98, 0.125], [0.5, 0.74, 1.36, 0.095]], 4), fingers = [[0, 0.05], [1, 0.0], [2, -0.045]].map(([n, h]) => bend([[0.45, 0.73 + h, 1.42, 0.05], [0.33, 0.72 + h * 1.5, 1.52, 0.046], [0.22, 0.7 + h * 1.6, 1.47 - n * 0.01, 0.042]], 3));
// The plates: down the back, over each shoulder and hip, one on the brow, one on the forearm.
const spine = [[1.98, 0.5, 0.36, 0.34], [2.0, 0.16, 0.44, 0.34], [1.9, -0.2, 0.47, 0.34], [1.76, -0.56, 0.45, 0.34], [1.63, -0.9, 0.4, 0.32], [1.42, -1.24, 0.31, 0.28]].map(([y, z, w, l], n) => ({ to: turnTo([0, y, z], [0, 1, [0.5, 0.2, -0.08, -0.14, -0.22, -0.6][n]], [0, 0, 1]), w, l, t: 0.045, c: 0.5, e: 0.1 }));
const side = [[[0.7, 1.72, 0.5], [0.8, 0.75, 0.15], 0.32, 0.33, 0.045], [[0.85, 1.47, 0.6], [1, 0.42, 0.2], 0.26, 0.31, 0.042], [[0.94, 1.24, 0.68], [1, 0.12, 0.25], 0.2, 0.27, 0.038], [[0.62, 1.32, -1.0], [0.85, 0.6, -0.1], 0.27, 0.3, 0.042], [[0.73, 1.06, -1.02], [1, 0.25, -0.15], 0.26, 0.28, 0.042], [[0.76, 0.52, 0.46], [1, 0.05, 0.35], 0.13, 0.21, 0.028], [[0.88, 0.98, 1.17], [0.75, 0.55, 0.35], 0.12, 0.2, 0.026]].map(([at, out, w, l, t], n) => ({ to: turnTo(at, out, n === 5 ? [0, 1, 0] : n === 6 ? [-0.6, -0.4, 0.8] : [0, 0, 1]), w, l, t, c: 0.42, e: 0.25 }));
const brow = { to: turnTo([0, 1.725, 0.98], [0, 0.93, 0.36], [0, -0.36, 0.93]), w: 0.38, l: 0.38, t: 0.055, c: 0.42, e: 0.16 }, snout = { to: turnTo([0, 1.42, 1.45], [0, 0.8, 0.6], [0, -0.6, 0.8]), w: 0.115, l: 0.17, t: 0.04, c: 0.45, e: 0.3 }, cheek = { to: turnTo([0.31, 1.17, 1.2], [1, 0.1, 0.35], [0, 0, 1]), w: 0.13, l: 0.2, t: 0.03, c: 0.3, e: 0.3 };
let horn, armour, eye, cloth, iron, skin;
const f = (sx, y, z) => {
  const x = abs(sx), rough = (cloudy(sx * 3.1 + 5, y * 3.1, z * 3.1, 2) - 0.5) * 0.035;
  let body = join(egg(x, y, z, 0, 1.08, -0.5, 0.56, 0.52, 0.95), egg(x, y, z, 0, 1.25, 0.42, 0.62, 0.62, 0.56), 0.35); body = join(body, egg(x, y, z, 0, 1.55, 0.2, 0.42, 0.34, 0.55), 0.3);
  const trunk = body;
  let d = join(body, run(x, y, z, front, 0.08), 0.16); d = join(d, run(x, y, z, back, 0.08), 0.18);
  for (const [cx, cz] of [[0.56, 0.44], [0.53, -1.06]]) for (let n = -1; n <= 1; n += 1) d = join(d, egg(x, y, z, cx + n * 0.1, 0.065, cz + 0.13 - abs(n) * 0.05, 0.068, 0.075, 0.1), 0.035);
  // The arm, its palm and three thick fingers, folded before the chest.
  let a = run(x, y, z, arm, 0.06); a = join(a, egg(x, y, z, 0.47, 0.73, 1.4, 0.09, 0.105, 0.07), 0.06); for (const one of fingers) a = join(a, run(x, y, z, one, 0.02), 0.022); a = join(a, limb(x, y, z, [0.45, 0.8, 1.38], [0.33, 0.9, 1.41], 0.045, 0.038), 0.04);
  d = join(d, a, 0.1);
  // The head, low and before the shoulders: jaw, muzzle, folds of the lip and two eyes on each side, deep under the brow.
  let h = join(egg(x, y, z, 0, 1.36, 1.06, 0.31, 0.29, 0.38), egg(x, y, z, 0, 1.2, 1.38, 0.235, 0.17, 0.2), 0.16); h = join(h, egg(x, y, z, 0.13, 1.07, 1.24, 0.15, 0.09, 0.2), 0.12);
  h = join(h, egg(x, y, z, 0.225, 1.33, 1.27, 0.08, 0.05, 0.13), 0.07); h = cut(h, egg(x, y, z, 0.165, 1.385, 1.395, 0.062, 0.04, 0.06), 0.04); h = cut(h, egg(x, y, z, 0.27, 1.4, 1.24, 0.045, 0.034, 0.055), 0.03);
  h = cut(h, block(x, y - 1.135 + 0.35 * x * x, z, 0, 0, 1.5, 0.26, 0.009, 0.2, 0.008), 0.03); h = cut(h, egg(x, y, z, 0.075, 1.275, 1.575, 0.028, 0.02, 0.04), 0.03);
  eye = min(ball(x, y, z, 0.178, 1.405, 1.372, 0.047), ball(x, y, z, 0.272, 1.41, 1.232, 0.032));
  // Lids, heavy above and in folds below: it has seen a good deal.
  h = join(h, both(ball(x, y, z, 0.178, 1.405, 1.372, 0.06), -(y - 1.42 - 0.22 * (x - 0.178)), 0.01), 0.02); h = join(h, both(ball(x, y, z, 0.178, 1.405, 1.372, 0.058), y - 1.378, 0.01), 0.02);
  d = join(d, h, 0.2);
  const crease = sin((z * 0.7 + y * 0.45 + cloudy(sx * 4, y * 4, z * 4, 2) * 0.5) * 46); d += rough + 0.0035 * crease * soft(0.1, 0.5, cloudy(sx * 2 + 3, y * 2, z * 2, 2)); skin = d;
  horn = armour = 1e9; for (const one of [...spine, brow, snout, cheek, ...side]) { const q = one.to(x, y, z), metal = side.includes(one), put = (d) => { if (metal) armour = min(armour, d); else horn = min(horn, d); }; if (abs(q[0]) > one.w + 0.2 || abs(q[2]) > one.l + 0.2) { put(max(abs(q[0]) - one.w, abs(q[2]) - one.l, 0.05)); continue; } if (metal) { const rim = Math.max((abs(q[0]) / one.w) ** 3 + (abs(q[2]) / one.l) ** 3); put(plate(q, one.w, one.l, one.t * (1 + 0.35 * soft(0.62, 0.7, rim)), one.c, 3.4, one.e)); continue; } const chip = (cloudy(sx * 9 + one.w * 90, y * 9, z * 9, 2) - 0.5) * 0.03; put(plate(q, one.w, one.l, one.t, one.c, 3.2, one.e) + chip * 0.6 - 0.004 * abs(sin(hypot(q[0] / one.w, q[2] / one.l) * 15))); }
  // A cloth of its house over the middle, held by straps, and an iron ring for each lord it has sworn to.
  const hem = 0.62 + 0.03 * sin(z * 23) + 0.02 * cloudy(z * 3, 0, 0, 2); cloth = both(abs(trunk + 0.0 - 0.045 - 0.02 * (1 - clamp((y - 0.6) / 0.6)) * (1 + sin(z * 40 + sin(y * 5)))) - 0.012, max(abs(z + 0.36) - 0.33, hem - y, y - 1.6), 0.01);
  iron = both(trunk - 0.055, min(abs(z - 0.05) - 0.035, abs(z + 0.76) - 0.035), 0.012); iron = min(iron, hypot(hypot(x - 0.0, y - 0.96) - 0.075, z - 1.04) - 0.016);
  for (let n = 0; n < 3; n += 1) iron = min(iron, hypot(hypot(y - 1.0 + n * 0.0, z - 0.05 + 0) - 0.05, x - 0.68 + n * 9) - 0.014);
  const wrist = limb(x, y, z, [0.72, 0.85, 1.12], [0.62, 0.79, 1.24], 0.128, 0.12); iron = min(iron, both(wrist, -(wrist + 0.03), 0.01));
  return min(d, horn, armour, eye, cloth, iron);
};
bake("hurn", f, { from: [-1.25, -0.02, -1.6], to: [1.2, 2.2, 1.8], cell: Number(process.env.CELL || 0.0085), open: 0.3, paint: (x, y, z, n, open) => {
  const c = cloudy(x * 5, y * 5, z * 5, 4), fine = cloudy(x * 22, y * 22, z * 22, 3), low = min(skin, horn, armour, eye, cloth, iron);
  if (low === eye) { const ax = abs(x), big = ax < 0.225, q = [(ax - (big ? 0.178 : 0.272)), y - (big ? 1.4 : 1.41), z - (big ? 1.372 : 1.232)], l = hypot(...q), to = (q[0] * 0.42 + q[1] * 0.02 + q[2] * 0.9) / l / 0.994, side = abs(q[1]) / l, slit = soft(0.13, 0.09, side) * soft(0.86, 0.9, to), iris = soft(0.8, 0.84, to); return { c: [mix(mix(0.06, 0.62, iris), 0.004, slit), mix(mix(0.035, 0.3, iris), 0.003, slit), mix(mix(0.025, 0.045, iris), 0.002, slit)], rough: 0.06, glow: 0.12 * iris * (1 - slit), kind: 0, bump: 0 }; }
  if (low === horn) { const old = soft(0.35, 0.7, c); return { c: [mix(0.085, 0.27, old) * mix(0.6, 1.2, fine), mix(0.066, 0.215, old) * mix(0.6, 1.2, fine), mix(0.05, 0.145, old) * mix(0.6, 1.2, fine)], rough: 0.42 + 0.25 * fine, kind: 2, bump: 0.6 }; }
  if (low === armour) return { c: [0.17, 0.016, 0.012], rough: 0.34, metal: 0.15, kind: 7, bump: 0.55 };
  if (low === cloth) { const edge = soft(0.7, 0.69, y - 0.02 * sin(z * 23)); return { c: edge > 0.5 ? [0.32, 0.2, 0.06] : [0.17 * mix(0.6, 1.2, c), 0.018, 0.014], rough: 0.92, kind: 3, bump: 0.5 }; }
  if (low === iron) return { c: [0.2 * mix(0.5, 1.2, fine), 0.17 * mix(0.45, 1.2, fine), 0.15 * mix(0.4, 1.2, fine)], rough: 0.4 + 0.3 * c, metal: 0.9, kind: 0, bump: 0.3 };
  const t = soft(0.3, 0.7, c), dust = soft(0.7, 0.0, y) * 0.6; return { c: [mix(mix(0.06, 0.135, t), 0.2, dust), mix(mix(0.05, 0.1, t), 0.155, dust), mix(mix(0.045, 0.078, t), 0.11, dust)], rough: 0.68, kind: 1, bump: 0.7 };
} });
