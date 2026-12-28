// An Ouranth, asleep on its feet: about fourteen metres tall. One unit is ten metres. Looks along +z.
import { abs, bake, ball, bend, both, clamp, cloudy, cos, cut, egg, hypot, join, limb, max, min, mix, run, sin, soft } from "../sculpt.mjs";
const arm = bend([[0.36, 1.1, 0.08, 0.2], [0.55, 0.78, 0.2, 0.125], [0.5, 0.42, 0.36, 0.115], [0.47, 0.1, 0.4, 0.15]], 6), leg = bend([[0.22, 0.62, -0.35, 0.22], [0.34, 0.36, -0.3, 0.15], [0.33, 0.08, -0.38, 0.16]], 6), neck = bend([[0, 1.18, 0.14, 0.2], [0, 1.27, 0.42, 0.14], [0, 1.13, 0.62, 0.12]], 6), head = bend([[0, 1.15, 0.6, 0.13], [0, 0.98, 0.72, 0.125], [0, 0.76, 0.75, 0.095], [0, 0.58, 0.71, 0.055]], 6);
let deep, cleft;
// Two or three long lines where its shell has parted, wandering over it.
const seams = (x, y, z) => { const w = cloudy(x * 1.6 + 7, y * 1.6, z * 1.6, 3); const a = abs((y * 0.9 + z * 0.75 + w * 1.05) % 0.52 - 0.26), b = abs((x * 0.8 - y * 0.35 + z * 0.9 + w * 1.3 + 4) % 0.7 - 0.35); return min(a, b); };
const f = (sx, y, z) => {
  const x = abs(sx); let d = join(egg(x, y, z, 0, 0.98, -0.12, 0.42, 0.44, 0.5), egg(x, y, z, 0.12, 1.22, 0.0, 0.32, 0.24, 0.34), 0.3); d = join(d, egg(x, y, z, 0, 0.72, -0.34, 0.33, 0.3, 0.3), 0.25);
  d = join(d, run(x, y, z, arm, 0.1), 0.17); d = join(d, run(x, y, z, leg, 0.1), 0.15); for (const [cx, cz] of [[0.47, 0.42], [0.33, -0.36]]) d = join(d, egg(x, y, z, cx, 0.03, cz, 0.19, 0.07, 0.2), 0.12);
  let h = run(x, y, z, head, 0.08); h = join(h, egg(x, y, z, 0, 1.0, 0.67, 0.16, 0.24, 0.13), 0.1); h = cut(h, egg(x, y, z, 0.075, 0.86, 0.9, 0.035, 0.24, 0.06), 0.06); d = join(d, join(run(x, y, z, neck, 0.1), h, 0.06), 0.13);
  // Its shell: broad plates that lie over one another, and the lines between them.
  const far = hypot(x * 0.55, y - 1.02, z - 0.72) + 0.03 * (cloudy(sx * 2, y * 2, z * 2, 2) - 0.5), step = (far + 0.03) / 0.2, k = step - Math.floor(step), part = Math.floor(step); d -= 0.034 * k - 0.02 * soft(0.93, 1, k); d += (cloudy(sx * 5, y * 5, z * 5, 4) - 0.5) * 0.014;
  const s = min(k, 1 - k) * 0.2, on = soft(0.5, 0.62, cloudy(sx * 1.7 + 31 + part * 5, y * 1.7, z * 1.7, 2)); cleft = soft(0.009, 0.002, s) * on * soft(1.35, 0.5, far) * soft(0.42, 0.55, far); d += 0.03 * soft(0.02, 0.0, s); deep = d; return d * 0.72;
};
bake("ouranth", f, { from: [-0.85, -0.02, -0.75], to: [0.85, 1.65, 1.05], cell: Number(process.env.CELL || 0.0052), open: 0.25, paint: (x, y, z, n, open) => {
  const c = cloudy(x * 4, y * 4, z * 4, 5), rain = cloudy(x * 16, y * 1.6, z * 16, 3), moss = soft(0.52, 0.68, cloudy(x * 3 + 9, y * 3, z * 3, 4)) * soft(0.1, 0.8, n[1]); const eyes = 0.75 * soft(0.0075, 0.002, abs(abs(x) - 0.068)) * soft(0.78, 0.8, z) * soft(0.82, 0.87, y) * soft(1.04, 0.98, y);
  const k = mix(0.55, 1.25, c) * mix(0.6, 1.1, rain); return { c: [mix(0.105 * k, 0.07, moss * 0.7), mix(0.115 * k, 0.08, moss * 0.7), mix(0.12 * k, 0.06, moss * 0.7)], rough: 0.36 + 0.3 * c, glow: max(cleft, eyes), kind: 6, bump: 0.6 };
} });
