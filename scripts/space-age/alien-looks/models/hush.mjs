// One of the Hush: the same frame as the others, with everything taken off that somebody living might need. No light, no mark but the sign, in the same black; no head to look at. Looks along +z.
import { abs, atan2, bake, ball, bend, block, both, cut, egg, hypot, join, limb, max, min, mix, PI, run, sin, soft } from "../sculpt.mjs";
import { drum, joint, now, paintOf, rod, sign, start, take } from "./machine.mjs";
const legs = [[[0.13, 1.16, 0.02], [0.27, 0.78, 0.3], [0.3, 0.36, -0.06], [0.31, 0.05, 0.14]], [[0, 1.16, -0.14], [0, 0.76, -0.46], [0, 0.34, -0.24], [0, 0.05, -0.5]]];
const f = (sx, y, z) => {
  start(); const x = abs(sx);
  for (const [p, l] of [[x, legs[0]], [sx, legs[1]]]) { rod(p, y, z, l[0], l[1], 0.036, "bare"); rod(p, y, z, l[1], l[2], 0.03, "bare"); rod(p, y, z, l[2], l[3], 0.02, "bare"); joint(p, y, z, l[0], 0.055, "bare"); joint(p, y, z, l[1], 0.05, "bare"); joint(p, y, z, l[2], 0.038, "bare"); take(block(p, y, z, l[3][0], 0.018, l[3][2] + 0.03, 0.032, 0.018, 0.09, 0.008), "bare"); { const a = [mix(l[1][0], l[2][0], 0.5), mix(l[1][1], l[2][1], 0.5), mix(l[1][2], l[2][2], 0.5)]; take(limb(p, y, z, [a[0], a[1] + 0.12, a[2] + 0.07], [a[0], a[1] - 0.12, a[2] - 0.02], 0.013), "worn"); } }
  // The drum, the column and the cage, as in a Host. Where the lamp hangs in a Host there is its hook, and nothing on it.
  take(drum(sx, y, z, 0, 1.23, -0.04, 0.15, 0.05), "bare"); take(limb(sx, y, z, [0, 1.24, -0.12], [0, 1.98, -0.1], 0.036), "bare"); for (let n = 0; n < 9; n += 1) take(drum(sx, y, z, 0, 1.36 + n * 0.062, -0.12, 0.05, 0.011, 0.004), "worn");
  const at = (h) => 0.125 + 0.07 * soft(1.35, 1.85, h), r = hypot(sx / 1.2, z + 0.03), a = atan2(z + 0.03, sx), wide = at(y), k = abs((((a / (2 * PI)) * 7 + 40.25) % 1) - 0.5) * ((2 * PI) / 7) * wide, half = (PI / 7) * wide; take(hypot(r - wide, half - k) - 0.0095 + max(0, abs(y - 1.58) - 0.24), "bare"); for (const h of [1.34, 1.82]) take((hypot(max(0, abs(r - at(h)) - 0.007), max(0, abs(y - h) - 0.012)) - 0.006) * 0.85, "bare");
  take(limb(sx, y, z, [0, 1.8, -0.03], [0, 1.7, -0.03], 0.007), "worn"); take(hypot(hypot(sx, y - 1.68) - 0.018, z + 0.03) - 0.005, "worn");
  // The yoke, bare to its beams, with the plate of the sign.
  for (const [h, d] of [[1.9, 0.05], [1.9, -0.11], [1.98, -0.03]]) take(limb(x, y, z, [0, h, d], [0.31, h - 0.03, d * 0.6 - 0.015], 0.024), "bare"); take(block(sx, y, z, 0, 1.9, 0.11, 0.07, 0.07, 0.014, 0.01), "bare"); sign(sx, y, z, [0, 1.9, 0.126], 0.05, "worn"); joint(x, y, z, [0.34, 1.88, -0.02], 0.068, "bare");
  // No head: the stump of the neck, shut with a plate, and the narrow bar it finds its way by.
  take(drum(sx, y, z, 0, 2.03, -0.06, 0.05, 0.05), "bare"); take(drum(sx, y, z, 0, 2.085, -0.06, 0.062, 0.009, 0.003), "worn"); take(block(sx, y, z, 0, 2.115, -0.03, 0.105, 0.014, 0.035, 0.006), "bare"); for (let n = -4; n <= 4; n += 1) take(hypot(hypot(max(0, abs(sx - n * 0.021) - 0.004), y - 2.115), z - 0.006) - 0.006, "pit");
  // The right arm is a gun from the elbow on, the left a slab to stand behind.
  { const el = [0.44, 1.46, -0.1]; rod(x, y, z, [0.36, 1.86, -0.02], el, 0.032, "bare"); joint(x, y, z, el, 0.052, "bare");
    if (sx > 0) { const g = (z0, z1, rr) => { const d = hypot(sx - 0.45, y - 1.42) - rr, e = max(z0 - z, z - z1); return max(d, e) * 0.95; }; take(g(-0.32, 0.18, 0.058), "bare"); take(cut(g(0.1, 0.92, 0.03), hypot(sx - 0.45, y - 1.42) - 0.017), "worn"); for (let n = 0; n < 6; n += 1) take(g(0.2 + n * 0.1, 0.222 + n * 0.1, 0.044), "bare"); take(block(sx, y, z, 0.45, 1.34, -0.08, 0.026, 0.055, 0.15, 0.008), "bare"); take(run(sx, y, z, HOSE, 0.01), "worn"); }
    else { rod(x, y, z, el, [0.46, 1.36, 0.24], 0.03, "bare"); const bow = 0.35 * (x - 0.42) ** 2; take(max(abs(z - 0.31 + bow) - 0.014, abs(x - 0.42) - 0.2 + 0.1 * max(0, abs(y - 1.3) - 0.38), abs(y - 1.3) - 0.52) * 0.85, "bare"); take(max(abs(z - 0.332 + bow) - 0.006, 0.006 - abs((((y + 5) % 0.26) - 0.13)) , abs(x - 0.42) - 0.17, abs(y - 1.3) - 0.47) * 0.85, "worn"); } }
  return now.near;
};
const HOSE = bend([[0.05, 1.42, -0.17, 0.012], [0.25, 1.3, -0.3, 0.012], [0.42, 1.34, -0.3, 0.012], [0.45, 1.4, -0.26, 0.012]], 6);
bake("hush", f, { from: [-0.72, -0.02, -0.66], to: [0.62, 2.18, 0.96], cell: Number(process.env.CELL || 0.0068), open: 0.12, paint: paintOf({ bare: { c: [0.032, 0.033, 0.035], rough: 0.55, metal: 0.55, bump: 0.2 }, brass: { c: [0.05, 0.05, 0.052], rough: 0.5, metal: 0.6, bump: 0.2 }, worn: { c: [0.075, 0.074, 0.072], rough: 0.42, metal: 0.85, bump: 0.2 }, pit: { c: [0.004, 0.004, 0.004], rough: 0.12 } }) });
