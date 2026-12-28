// One of the Liss: a wader three metres tall, on three legs, with a crest it speaks with. Looks along +z.
import { abs, atan2, bake, ball, bend, both, clamp, cloudy, cos, cut, egg, hypot, join, limb, max, min, mix, PI, run, sin, soft } from "../sculpt.mjs";
const legs = [[[0.1, 1.62, 0.16], [0.3, 1.02, 0.5], [0.27, 0.52, 0.36], [0.33, 0.04, 0.5]], [[-0.1, 1.62, 0.12], [-0.3, 0.98, 0.3], [-0.27, 0.5, 0.1], [-0.36, 0.04, 0.2]], [[0, 1.6, -0.3], [0.05, 1.05, -0.66], [0.03, 0.52, -0.5], [0.04, 0.04, -0.72]]].map(([a, b, c, d]) => ({ line: bend([[...a, 0.1], [...b, 0.043], [...c, 0.03], [...d, 0.022]], 6), knee: b, foot: d }));
const neck = bend([[0, 1.8, 0.1, 0.17], [0, 2.1, 0.3, 0.105], [0, 2.42, 0.27, 0.07], [0, 2.74, 0.16, 0.062], [0, 2.98, 0.22, 0.07]], 6), head = bend([[0, 2.99, 0.17, 0.078], [0, 3.05, 0.32, 0.082], [0, 3.02, 0.5, 0.052], [0, 2.93, 0.7, 0.024], [0, 2.85, 0.83, 0.01]], 6);
// Its feelers: four long arms, each parting into three fine ends.
const arms = [[[0.13, 1.95, 0.24], [0.36, 1.72, 0.5], [0.4, 1.42, 0.78], [0.22, 1.36, 1.0]], [[0.12, 1.8, 0.24], [0.27, 1.45, 0.44], [0.24, 1.12, 0.62], [0.13, 0.92, 0.72]], [[-0.13, 1.95, 0.24], [-0.4, 1.8, 0.42], [-0.62, 1.86, 0.74], [-0.6, 2.16, 0.98]], [[-0.12, 1.8, 0.24], [-0.28, 1.42, 0.4], [-0.3, 1.08, 0.5], [-0.2, 0.86, 0.66]]].map((p, n) => { const e = p[3], q = p[2], go = [e[0] - q[0], e[1] - q[1], e[2] - q[2]]; return { line: bend(p.map((one, k) => [...one, [0.05, 0.034, 0.025, 0.018][k]]), 6), ends: [-1, 0, 1].map((s) => bend([[...e, 0.017], [e[0] + go[0] * 0.35 + s * 0.05, e[1] + go[1] * 0.35 + 0.02 * s, e[2] + go[2] * 0.35, 0.011], [e[0] + go[0] * 0.55 + s * 0.09, e[1] + go[1] * 0.75 - 0.03, e[2] + go[2] * 0.62, 0.006]], 5)) }; });
let skin, fin, eye, ribs, along;
const f = (sx, y, z) => {
  const x = abs(sx);
  // The body: a long folded shell, two halves that close along the back and sweep out behind.
  let body = egg(x, (y - 1.78) * 0.94 + (z + 0.1) * 0.34, (z + 0.12) * 0.94 - (y - 1.78) * 0.34, 0.03, 0, 0, 0.19, 0.23, 0.46);
  const s = clamp((-z + 0.1) / 1.05), top = 1.98 - 0.12 * s - 0.35 * s * s, mantle = both(abs(hypot((x - 0.02) / (0.24 - 0.1 * s), (y - top + 0.2) / 0.3) - 1) * 0.2 - 0.014 * (1.15 - s), max(-(y - top + 0.17 + 0.2 * s), z - 0.12, -z - 0.98 + 0.4 * x), 0.02) * 0.75;
  let d = join(body, run(x, y, z, neck, 0.04), 0.13); d = min(d, join(d, mantle, 0.03));
  let h = run(x * 1.12, y, z, head, 0.05) * 0.9; h = join(h, egg(x, y, z, 0.045, 3.075, 0.36, 0.035, 0.022, 0.13), 0.04); h = join(h, run(x, y, z, neck.slice(-6), 0.04), 0.07);
  eye = 1e9; for (let n = 0; n < 3; n += 1) eye = min(eye, ball(x, y, z, 0.068 - 0.012 * n, 3.05 - 0.006 * n, 0.335 + 0.075 * n, 0.022 - 0.004 * n)); h = cut(h, eye - 0.006, 0.014);
  d = join(d, h, 0.03);
  for (const { line, knee, foot } of legs) { const [kx, ky, kz] = knee; if (hypot(sx - kx, z - kz) > 0.95 || y > 2) continue; let one = run(sx, y, z, line, 0.03); one = join(one, ball(sx, y, z, kx, ky, kz, 0.05), 0.05); for (let n = -1; n <= 1; n += 1) { const a = n * 0.75; one = join(one, limb(sx, y, z, [foot[0], 0.035, foot[2]], [foot[0] + sin(a * 1.6) * 0.15, 0.01, foot[2] + cos(a * 1.6) * 0.17], 0.017, 0.007), 0.03); } d = join(d, one, 0.09); }
  for (const { line, ends } of arms) { let one = run(sx, y, z, line, 0.02); for (const end of ends) one = join(one, run(sx, y, z, end, 0.008), 0.012); d = join(d, one, 0.05); }
  skin = d;
  // The crest: a thin fin on long rays, from the brow down to the shoulders.
  const cx = y - 2.62, cz = z - 0.2, a = atan2(cx, -cz), r = hypot(cx, cz), ray = abs(sin(a * 15)), reach = 0.86 - 0.055 * (1 - ray) - 0.17 * abs(a - 0.35) ** 1.6; along = r; ribs = ray;
  fin = both(abs(sx - 0.03 * sin(a * 7.5) * soft(0.1, 0.7, r)) - (0.0055 + 0.007 * soft(0.25, 0.0, ray) * soft(0.9, 0.2, r)), max(r - reach, a - 1.55, -0.95 - a), 0.008) * 0.8;
  return min(d, fin, eye);
};
bake("liss", f, { from: [-0.85, -0.01, -1.15], to: [0.62, 3.55, 1.35], cell: Number(process.env.CELL || 0.0068), open: 0.12, paint: (x, y, z, n, open) => {
  const c = cloudy(x * 4, y * 4, z * 4, 3), lines = 0.5 + 0.5 * sin((y * 1.2 - z * 0.8 + 0.5 * cloudy(x * 4, y * 4, z * 4, 3)) * 60), mark = soft(0.53, 0.6, cloudy(x * 7, y * 5, z * 5, 3));
  if (eye < min(skin, fin)) return { c: [0.004, 0.006, 0.008], rough: 0.05, kind: 0, bump: 0 };
  if (fin < skin) { const t = soft(0.15, 0.85, along), spot = soft(0.5, 0.75, cloudy(y * 9, z * 9, 2, 2)); return { c: [mix(0.5, 0.75, t) - 0.35 * spot * t, mix(0.42, 0.3, t) - 0.05 * spot, mix(0.36, 0.2, t)], rough: 0.35, glow: 0.05 + 0.5 * soft(0.12, 0, ribs) * soft(0.2, 0.6, along), kind: 5, bump: 0.1 }; }
  const throat = soft(0.028, 0.008, hypot(x, 0.5 * (((y * 9) % 1) - 0.5) * 0.2)) * (n[2] > 0.3 ? 1 : 0) * soft(1.95, 2.1, y) * soft(2.9, 2.8, y), back = soft(0.1, -0.5, z) * soft(1.4, 1.6, y); const leg = soft(1.3, 0.4, y), k = mix(0.75, 1.1, c) * (1 - 0.62 * mark * soft(0.3, 1.2, y)) * mix(1, 0.4, leg); return { c: [mix(0.5, 0.22, back) * k, mix(0.46, 0.25, back) * k, mix(0.42, 0.27, back) * k], rough: 0.2 + 0.12 * lines, glow: throat, kind: 5, bump: 0.35 };
} });
