// The Thrum's ships: grown, ribbed, shut like seed cases, with light between the ribs. All look along -z. `thrum-carrier` about five long, `thrum-hunter` and `thrum-seed` smaller.
import { abs, atan2, bake, ball, bend, both, clamp, cloudy, cos, cut, egg, hypot, join, max, min, mix, PI, run, sin, soft } from "../sculpt.mjs";
const CELL = Number(process.env.CELL || 0.014), only = process.argv[2];
let gap, rib, mouth;
// A case from nose to tail: `long` half its length, `wide` its girth, `rings` how many ribs, `ridges` how many keels run along it, `bow` how much it curves.
const husk = (x, y, z, { long, wide, rings, ridges, bow, fat = 0.75, flat = 1 }) => {
  y -= bow * cos((z / long) * 1.4) - bow * 0.5; const t = clamp((z + long) / (2 * long), 0.0001, 0.9999), slant = (z + y * 0.22 + long) / (2 * long), a = atan2(y, x), r = hypot(x / flat, y * (y < 0 ? 1.12 : 1));
  const girth = wide * sin(PI * t ** fat) ** 0.62, s = slant * rings, k = s - Math.floor(s), odd = (Math.floor(s) * 0.37) % 1;
  rib = abs(cos((a * ridges) / 2 + odd * 0.25)); gap = k; const lap = girth * (0.13 * k - 0.05) + girth * 0.07 * soft(0.75, 1, rib);
  return max((r - girth - lap) * 0.6, abs(z) - long);
};
const shell = (c, deep, rim) => ({ c: [mix(0.06, 0.19, rim) * mix(0.45, 1.5, c), mix(0.036, 0.13, rim) * mix(0.45, 1.5, c), mix(0.02, 0.07, rim) * mix(0.45, 1.5, c)], rough: mix(0.34, 0.55, rim), glow: deep, kind: 4, bump: 0.6 });
if (!only || only === "carrier") {
  const pods = [[0.62, -0.42, -0.35, 0.3, 0.75], [0.7, -0.3, 0.75, 0.26, 0.6], [0.2, -0.78, 0.2, 0.28, 0.8], [0.42, 0.62, 0.9, 0.2, 0.5]], cords = [bend([[0.16, 0.95, -1.5, 0.03], [0.34, 1.2, -0.3, 0.05], [0.3, 1.05, 1.0, 0.045], [0.12, 0.45, 2.2, 0.02]], 6), bend([[0.75, 0.2, -1.5, 0.03], [1.06, 0.2, -0.2, 0.055], [0.9, 0.05, 1.1, 0.045], [0.35, -0.1, 2.25, 0.02]], 6)];
  let inPod, podGap;
  const f = (sx, y, z) => {
    const x = abs(sx); let d = husk(sx, y, z, { long: 2.5, wide: 0.82, rings: 17, ridges: 9, bow: 0.42 }); const g = gap, r = rib; inPod = false; podGap = 0;
    for (const [a, b, c, w, l] of pods) { if (hypot(x - a, y - b, z - c) > l + 0.5) continue; const one = husk(x - a, y - b, z - c, { long: l, wide: w, rings: 7, ridges: 5, bow: 0.05 }); if (one < d) { inPod = true; podGap = gap; } d = join(d, one, 0.12); }
    for (const c of cords) d = join(d, run(x, y, z, c, 0.03), 0.08);
    // Where the small ones come out: round mouths along its flank, lit from inside.
    mouth = 1e9; for (let n = 0; n < 6; n += 1) mouth = min(mouth, ball(x, y, z, 0.86 - 0.02 * abs(n - 2), 0.42 - 0.03 * n, -0.95 + 0.36 * n, 0.095 - 0.006 * abs(n - 2))); d = cut(d, mouth, 0.05);
    for (const [a, b, w] of [[0, 0.12, 0.16], [0.17, 0.02, 0.09]]) { const e = egg(x, y, z, a, b, 2.44, w, w, 0.22); mouth = min(mouth, e); d = cut(d, e, 0.04); }
    gap = g; rib = r; return d + 0.012 * (cloudy(sx * 6, y * 6, z * 6, 3) - 0.5);
  };
  bake("thrum-carrier", f, { from: [-1.4, -1.35, -2.6], to: [1.4, 1.55, 2.6], cell: CELL, open: 0.3, paint: (x, y, z, n, open) => { const c = cloudy(x * 5, y * 5, z * 5, 4), k = inPod ? podGap : gap, rim = soft(0.86, 0.99, k) * (inPod ? 0.8 : 1), deep = soft(0.17, 0.03, k) * soft(0.25, 0.6, cloudy(x * 2, y * 2, z * 2, 2) + 0.12); return shell(c, max(deep, 1.6 * soft(0.02, -0.03, mouth)), rim * (1 - 0.6 * soft(0.05, 0, mouth))); } });
}
if (!only || only === "hunter") {
  // A slim one that opens at the front like a pod.
  let split;
  const fin = [bend([[0.12, 0.05, -0.2, 0.05], [0.42, 0.14, 0.15, 0.045], [0.58, 0.08, 0.7, 0.03], [0.5, -0.02, 1.25, 0.008]], 6), bend([[0.08, -0.1, 0.1, 0.045], [0.26, -0.3, 0.45, 0.04], [0.3, -0.36, 0.9, 0.025], [0.22, -0.3, 1.3, 0.008]], 6)];
  const f = (sx, y, z) => { const x = abs(sx); let d = husk(sx, y, z, { long: 1.3, wide: 0.27, rings: 13, ridges: 7, bow: 0.12, fat: 0.62 }); const g = gap, r = rib; for (const c of fin) d = join(d, run(x, y, z, c, 0.02), 0.07); split = max(abs(x - 0.02 * sin(z * 9)) - 0.012, z + 0.35, -y); d = cut(d, split, 0.02); mouth = egg(x, y, z, 0, 0.0, 1.27, 0.09, 0.09, 0.16); d = cut(d, mouth, 0.03); gap = g; rib = r; return d; };
  bake("thrum-hunter", f, { from: [-0.7, -0.5, -1.35], to: [0.7, 0.5, 1.35], cell: CELL * 0.6, open: 0.12, paint: (x, y, z) => { const c = cloudy(x * 11, y * 11, z * 11, 4); return shell(c, max(soft(0.18, 0.03, gap) * 0.9, 1.6 * soft(0.02, -0.02, mouth), 1.2 * soft(0.012, 0, split)), soft(0.86, 0.99, gap)); } });
}
if (!only || only === "seed") {
  const vane = bend([[0.05, 0.02, 0, 0.03], [0.22, 0.09, 0.12, 0.02], [0.3, 0.04, 0.42, 0.006]], 4);
  const f = (sx, y, z) => { const x = abs(sx); let d = husk(sx, y, z, { long: 0.42, wide: 0.13, rings: 6, ridges: 5, bow: 0.05, fat: 0.6 }); const g = gap; d = join(d, run(x, y, z, vane, 0.01), 0.04); mouth = ball(x, y, z, 0, -0.01, 0.42, 0.06); d = cut(d, mouth, 0.02); gap = g; return d; };
  bake("thrum-seed", f, { from: [-0.35, -0.2, -0.45], to: [0.35, 0.2, 0.47], cell: CELL * 0.9, open: 0.06, paint: (x, y, z) => { const c = cloudy(x * 20, y * 20, z * 20, 3); return shell(c, max(soft(0.2, 0.05, gap) * 0.9, 2 * soft(0.02, -0.01, mouth)), soft(0.86, 0.99, gap)); } });
}
