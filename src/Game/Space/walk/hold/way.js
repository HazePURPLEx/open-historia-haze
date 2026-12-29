/*! Open Historia — what stands in the way of somebody walking through the canyon city of the Hurn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As ../solid.js, which takes the ground to be level. Here he goes up on the landing and up the steps into the Great Hold, so there each piece of what is drawn is taken at the height at which he would touch it. Pure.
import { createSolid, HIGH, LOW } from "../solid.js";
import { along, axis, groundOf, HOLD, IRON, LANDING, STEPS } from "./plan.js";

/** As far as the ground is level to the south; behind it the wild canyon begins. */
const SOUTH = 360, PIECE = 1.5, TALL = 12, raised = (x, z) => z < HOLD + 40 || Math.hypot(x - axis(LANDING.z), z - LANDING.z) < LANDING.r + 5;
/** `nets`: [[position, index], …], where they stand; `rock`: the points of the canyon's walls and floor, [position, …]. */
export const wayOf = (nets, rock) => {
  const solid = createSolid();
  // The walls of the canyon: at every metre how far they come in at the height of his body, joined to a line on each side.
  for (const side of [-1, 1]) {
    const most = Math.round(SOUTH - HOLD), near = new Float32Array(most + 1).fill(1e9); for (const position of rock) for (let n = 0; n < position.length; n += 3) { const y = position[n + 1], z = position[n + 2], k = Math.round(z - HOLD); if (y < LOW || y > HIGH + 1.2 || k < 0 || k > most) continue; const off = (position[n] - axis(z)) * side; if (off > 12) near[k] = Math.min(near[k], off); }
    let last = null; near.forEach((off, k) => { if (off > 1e8) return; const z = HOLD + k, here = [axis(z) + side * off, z]; if (last) solid.line(...last, ...here); last = here; });
  }
  solid.line(axis(SOUTH) - 120, SOUTH, axis(SOUTH) + 120, SOUTH);
  for (const [position, index] of nets) {
    const level = [], bands = new Map(), piece = (a, b, c, deep) => {
      const x = (a[0] + b[0] + c[0]) / 3, z = (a[2] + b[2] + c[2]) / 3, d = [[a, b], [b, c], [c, a]].map(([p, q]) => Math.hypot(p[0] - q[0], p[2] - q[2])), most = Math.max(...d);
      // (A long piece is cut in two until the ground under it is as good as level.)
      if (most > PIECE && deep < 12) { const k = d.indexOf(most), [p, q, r] = [[a, b, c], [b, c, a], [c, a, b]][k], m = p.map((v, n) => (v + q[n]) / 2); piece(p, m, r, deep + 1); piece(m, q, r, deep + 1); return; }
      const y = groundOf(x, z), key = Math.round(y * 8); if (Math.max(a[1], b[1], c[1]) < y + LOW || Math.min(a[1], b[1], c[1]) > y + HIGH) return; if (!bands.has(key)) bands.set(key, []); bands.get(key).push(...a, ...b, ...c);
    };
    for (let n = 0; n < index.length; n += 3) { const [a, b, c] = [index[n] * 3, index[n + 1] * 3, index[n + 2] * 3]; if (position[a + 1] > TALL && position[b + 1] > TALL && position[c + 1] > TALL) continue; if (!raised(position[a], position[a + 2]) && !raised(position[b], position[b + 2]) && !raised(position[c], position[c + 2])) level.push(index[n], index[n + 1], index[n + 2]); else piece([...position.slice(a, a + 3)], [...position.slice(b, b + 3)], [...position.slice(c, c + 3)], 0); }
    const add = (points, rows, low, high) => solid.add({ position: points, index: rows, stuff: new Uint8Array((points.length / 3) * 4) }, low, high);
    if (level.length) add(position, level, LOW, HIGH); for (const [key, points] of bands) add(points, points.map((_, n) => n).slice(0, points.length / 3), key / 8 + LOW + 0.08, key / 8 + HIGH);
  }
  // Nobody walks into poured iron: along the street its kerbs stop him but for the gratings that lie over it, and in the hold its edges.
  for (let z = IRON.from; z < IRON.to; z += 0.5) if (Math.abs(((z - IRON.first + IRON.every * 8.5) % IRON.every) - IRON.every / 2) > IRON.wide) for (const s of [-1, 1]) { const at = (v) => [axis(v) + s * IRON.half * Math.cos(along(v)), v + s * IRON.half * Math.sin(along(v))]; solid.line(...at(z), ...at(z + 0.5)); }
  for (const z of [IRON.from, IRON.to]) solid.line(axis(z) - IRON.half, z, axis(z) + IRON.half, z); for (const s of [-1, 1]) solid.line(axis(HOLD) + s * (STEPS.iron + 0.7), STEPS.end - 1, axis(HOLD) + s * (STEPS.iron + 0.7), STEPS.back); solid.line(axis(HOLD) - 12, STEPS.back, axis(HOLD) + 12, STEPS.back);
  return solid;
};
