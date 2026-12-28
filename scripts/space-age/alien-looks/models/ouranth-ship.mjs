// An Ouranth ship: smooth hoops inside one another, the size of a mountain range. Nothing holds them together, and there is no way in to be seen.
import { abs, atan2, bake, clamp, cloudy, cos, egg, hypot, join, max, min, mix, PI, sin, soft } from "../sculpt.mjs";
const hoop = (R, wide, thick, tx, tz, lean, off = [0, 0, 0]) => ({ R, wide, thick, lean, off, cx: cos(tx), sx: sin(tx), cz: cos(tz), sz: sin(tz) });
const HOOPS = [hoop(1, 0.17, 0.052, 0.18, 0.1, 0.5), hoop(0.76, 0.14, 0.046, -0.5, 0.42, 2.4, [0.02, 0.02, 0]), hoop(0.55, 0.115, 0.04, 0.75, -0.55, 4.2, [-0.01, -0.01, 0.02]), hoop(0.365, 0.09, 0.034, -1.15, 0.2, 1.1)]; let cleft, which;
const f = (x, y, z) => {
  let d = 1e9; cleft = 0;
  HOOPS.forEach(({ R, wide, thick, cx, sx, cz, sz, lean, off }, n) => {
    let a = x - off[0], b = y - off[1], c = z - off[2]; [b, c] = [b * cx - c * sx, b * sx + c * cx]; [a, b] = [a * cz - b * sz, a * sz + b * cz];
    const turn = atan2(c, a), full = 0.62 + 0.38 * cos(turn - lean), r = hypot(a, c) - R, w = wide * (0.45 + 0.85 * full), t = thick * (0.7 + 0.6 * full); let one = egg(r, b, 0, 0, 0, 0, t, w, 1);
    // Its shell: long plates that lap along the hoop, as on their own backs.
    const s = ((turn - lean + 7) / (2 * PI)) * (7 - n) + b * 0.9, k = s - Math.floor(s); one -= t * 0.16 * k; const line = min(k, 1 - k) * ((2 * PI * R) / (7 - n)); one += t * 0.35 * soft(0.012, 0, line);
    if (one < d) { d = one; which = n; cleft = soft(0.007, 0.002, line) * (Math.floor(s) % 3 === 0 ? 1 : 0); }
  });
  const heart = egg(x, y, z, 0, 0, 0, 0.13, 0.16, 0.13); if (heart < d) { d = heart; which = 9; cleft = soft(0.006, 0.002, abs(y - 0.03 * sin(atan2(z, x) * 2))) ; }
  return (d + (cloudy(x * 7, y * 7, z * 7, 4) - 0.5) * 0.008) * 0.75;
};
bake("ouranth-ship", f, { from: [-1.12, -1.0, -1.12], to: [1.12, 1.0, 1.12], cell: Number(process.env.CELL || 0.0085), open: 0.2, paint: (x, y, z) => { const c = cloudy(x * 6, y * 6, z * 6, 5), k = mix(0.55, 1.25, c); return { c: [0.1 * k, 0.11 * k, 0.118 * k], rough: 0.3 + 0.3 * c, glow: cleft * 0.8, kind: 6, bump: 0.45 }; } });
