/*! Open Historia — a sheet of ice over a hole, broken into plates © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { BufferAttribute, BufferGeometry } from "three";
import { hash } from "../noise.js";

const TURN = Math.PI * 2;
/** A round sheet so `wide` from its middle and so `thick`, its upper side at 0, cut into about so `many` plates. Every point knows its plate: `of` [x, z of its middle, a number of its own, how far it is from the plate's edge]. */
export const platesOf = (wide, thick, many, seed = 3) => {
  const spots = []; for (let n = 0; n < many; n += 1) { const r = wide * Math.sqrt((n + 0.5) / many), a = n * 2.39996 + 0.9 * (hash(n, 1, seed) - 0.5); spots.push([Math.cos(a) * r + (hash(n, 2, seed) - 0.5) * wide * 0.13, Math.sin(a) * r + (hash(n, 3, seed) - 0.5) * wide * 0.13]); }
  const pos = [], nor = [], of = [], put = (p, n, one) => { pos.push(...p); nor.push(...n); of.push(...one); };
  spots.forEach(([x, z], n) => {
    let cell = Array.from({ length: 48 }, (_, k) => [Math.cos((k / 48) * TURN) * wide, Math.sin((k / 48) * TURN) * wide]);
    for (const [k, [a, b]] of spots.entries()) { if (k === n) continue; const dx = a - x, dz = b - z, half = (dx * (a + x) + dz * (b + z)) / 2, in_ = ([p, q]) => half - (p * dx + q * dz), next = []; cell.forEach((p, i) => { const q = cell[(i + 1) % cell.length], u = in_(p), v = in_(q); if (u >= 0) next.push(p); if (u >= 0 !== v >= 0) { const t = u / (u - v); next.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }); cell = next; if (cell.length < 3) break; }
    if (cell.length < 3) return; const own = hash(n, 5, seed), mid = cell.reduce((s, p) => [s[0] + p[0] / cell.length, s[1] + p[1] / cell.length], [0, 0]), at = (p, edge) => [mid[0], mid[1], own, edge], inner = cell.map((p) => { const d = Math.hypot(p[0] - mid[0], p[1] - mid[1]) || 1, k = Math.max(0.3, 1 - 0.55 / d); return [mid[0] + (p[0] - mid[0]) * k, mid[1] + (p[1] - mid[1]) * k]; });
    for (let i = 0; i < cell.length; i += 1) {
      const j = (i + 1) % cell.length, [a, b, c, d] = [cell[i], cell[j], inner[i], inner[j]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1e-4) continue; const out = [(b[1] - a[1]) / l, 0, -(b[0] - a[0]) / l];
      for (const [y, up] of [[0, 1], [-thick, -1]]) { const face = [[mid, 1], [c, 1], [d, 1], [c, 1], [a, 0], [b, 0], [c, 1], [b, 0], [d, 1]]; for (const [p, e] of face) put([p[0], y, p[1]], [0, up, 0], at(p, e)); }
      for (const [p, y] of [[a, 0], [b, 0], [b, -thick], [a, 0], [b, -thick], [a, -thick]]) put([p[0], y, p[1]], out, at(p, 0));
    }
  });
  const g = new BufferGeometry(); for (const [name, list, size] of [["position", pos, 3], ["normal", nor, 3], ["of", of, 4]]) g.setAttribute(name, new BufferAttribute(new Float32Array(list), size)); return g;
};
