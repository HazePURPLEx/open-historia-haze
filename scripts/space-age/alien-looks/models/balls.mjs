// Worlds that aren't round any more: the Thrum's eaten one, and the two broken moons of the Hurn. One unit is the radius.
import { abs, bake, ball, both, clamp, cloudy, cos, cut, diceOf, egg, hypot, join, max, min, mix, sin, soft } from "../sculpt.mjs";
const only = process.argv[2], CELL = Number(process.env.CELL || 0.012);
const spread = (dice, n) => Array.from({ length: n }, () => { const y = dice() * 2 - 1, a = dice() * 6.283, r = Math.sqrt(1 - y * y); return [r * cos(a), y, r * sin(a)]; });
if (!only || only === "eaten") {
  const dice = diceOf(41), holes = spread(dice, 90).map((p) => { const r = 0.05 + 0.2 * dice() ** 2.2; return [...p.map((c) => c * (1.0 - r * 0.1)), r]; });
  let far, deep;
  const f = (x, y, z) => {
    far = hypot(x, y, z); if (far > 1.2) return far - 1.05; const rough = cloudy(x * 4, y * 4, z * 4, 5), fine = cloudy(x * 15, y * 15, z * 15, 3); let d = far - 1 + 0.05 * (rough - 0.5) + 0.012 * (fine - 0.5), hole = 1e9;
    const wx = x + 0.1 * (cloudy(x * 5, y * 5, z * 5, 3) - 0.5), wy = y + 0.1 * (cloudy(x * 5 + 9, y * 5, z * 5, 3) - 0.5), wz = z;
    for (const [a, b, c, r] of holes) hole = min(hole, ball(wx, wy, wz, a, b, c, r));
    d = cut(d, far - 0.86, 0.02); d = cut(d, hole, 0.03);
    // Inside: walls and pillars left standing, like the inside of a loaf.
    const q = 9, g = sin(wx * q) * cos(wy * q) + sin(wy * q) * cos(wz * q) + sin(wz * q) * cos(wx * q), comb = max((abs(g) - 0.34) / q * 0.8, far - 0.9, 0.55 - far); deep = hole; return min(d, comb) * 0.8;
  };
  bake("thrum-world", f, { from: [-1.06, -1.06, -1.06], to: [1.06, 1.06, 1.06], cell: CELL, open: 0.14, paint: (x, y, z, n, open) => { f(x, y, z); const c = cloudy(x * 7, y * 7, z * 7, 5), dirt = soft(0.45, 0.65, cloudy(x * 2.2 + 5, y * 2.2, z * 2.2, 4)), inn = soft(0.955, 0.9, far); const k = mix(0.55, 1.25, c); return { c: [mix(mix(0.5, 0.36, dirt) * k, 0.12, inn), mix(mix(0.45, 0.27, dirt) * k, 0.06, inn), mix(mix(0.36, 0.17, dirt) * k, 0.025, inn)], rough: 0.95, glow: inn * mix(0.12, 1.5, soft(0.88, 0.6, far)) * mix(0.25, 1, open), kind: 6, bump: 0.5 }; } });
}
for (const [name, seed, bite, way] of [["moon-a", 5, 0.72, [0.75, 0.45, 0.5]], ["moon-b", 23, 0.95, [-0.4, -0.75, 0.6]]]) if (!only || only === name) {
  const dice = diceOf(seed), l = hypot(...way), w = way.map((c) => c / l), lumps = Array.from({ length: 26 }, () => { const out = 0.75 + dice() * 0.95, s = () => (dice() - 0.5) * 1.1; return [w[0] * out + s(), w[1] * out + s(), w[2] * out + s(), 0.03 + 0.15 * dice() ** 2]; }), pits = spread(dice, 40).map((p) => [...p, 0.04 + 0.13 * dice() ** 2]); let inside;
  const f = (x, y, z) => {
    const r = cloudy(x * 3, y * 3, z * 3, 5) - 0.5, e = cloudy(x * 9, y * 9, z * 9, 4) - 0.5; let d = hypot(x, y, z) - 1 + 0.05 * r; for (const [a, b, c, s] of pits) if (hypot(x - a, y - b, z - c) < s * 2) d = cut(d, egg(x, y, z, a * 1.02, b * 1.02, c * 1.02, s, s, s) + 0.5 * s * 0.6, 0.02);
    inside = ball(x, y, z, w[0] * 1.25, w[1] * 1.25, w[2] * 1.25, bite) + 0.28 * r + 0.13 * e; d = cut(d, inside, 0.015); const crack = abs(x * w[1] - y * w[0] + 0.3 * r + 0.12) - 0.018 * clamp(x * w[0] + y * w[1] + z * w[2] + 0.5); d = cut(d, max(crack, -(x * w[0] + y * w[1] + z * w[2]) - 0.3), 0.02);
    for (const [a, b, c, s] of lumps) if (hypot(x - a, y - b, z - c) < s * 3) d = min(d, hypot((x - a) * 1.2, y - b, (z - c) * 0.9) - s * (1 + 1.1 * (cloudy(x * 8, y * 8, z * 8, 3) - 0.5) * 2)); return d * 0.7;
  };
  bake(name, f, { from: [-1.7, -1.9, -1.7], to: [1.9, 1.7, 1.9], cell: CELL * 1.7, open: 0.2, paint: (x, y, z, n, open) => { f(x, y, z); const c = cloudy(x * 6, y * 6, z * 6, 5), k = mix(0.5, 1.3, c), raw = soft(0.05, 0.0, inside); return { c: [mix(0.13, 0.17, raw) * k, mix(0.115, 0.1, raw) * k, mix(0.105, 0.075, raw) * k], rough: 0.95, glow: 0, kind: 6, bump: 0.7 }; } });
}
