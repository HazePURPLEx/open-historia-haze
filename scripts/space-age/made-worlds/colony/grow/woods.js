/*! Open Historia — how a colony grows: where trees stand once its world is green © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game: for pictures. Pure. Woods in patches on gentle dry ground, clear of all that is built.
import { WIDE } from "./homes.js";
import { nearRoads } from "./roads.js";

const STEP = 12, FAR = 3400, hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
const soft = (x, z) => { const i = Math.floor(x), j = Math.floor(z), f = x - i, g = z - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
/** Trees [{ x, y, z, r }] in front of an eye that looks from `eye` to `to`. `thick`: 0 none, 1 as many as on a second Earth. */
export const woodsOn = ({ plan, high, sea, thick, eye, to }) => {
  if (!thick) return [];
  const out = [], roads = nearRoads(plan.net), bins = new Map(), key = (x, z) => `${Math.floor(x / 60)} ${Math.floor(z / 60)}`, shut = (x, z, r) => { for (let i = Math.floor((x - r) / 60); i <= Math.floor((x + r) / 60); i += 1) for (let j = Math.floor((z - r) / 60); j <= Math.floor((z + r) / 60); j += 1) { const k = `${i} ${j}`; if (!bins.has(k)) bins.set(k, []); bins.get(k).push([x, z, r]); } };
  for (const one of plan.houses) shut(one.x, one.z, (WIDE[one.what] || 12) + 7); for (const one of [...plan.domes, ...plan.seats]) shut(one.x, one.z, one.r + 14); for (const one of [...plan.yards, ...plan.quarters]) shut(one.x, one.z, 70 * one.size); for (const one of plan.needles) shut(one.x, one.z, 34);
  const way = Math.atan2(to[0] - eye[0], to[2] - eye[2]), I = Math.round(eye[0] / STEP), J = Math.round(eye[2] / STEP), N = Math.ceil(FAR / STEP);
  for (let i = I - N; i <= I + N; i += 1) for (let j = J - N; j <= J + N; j += 1) {
    const x = (i + hash(i, j) * 0.9) * STEP, z = (j + hash(i + 31, j + 7) * 0.9) * STEP, dx = x - eye[0], dz = z - eye[2]; if (Math.hypot(dx, dz) > FAR || Math.cos(Math.atan2(dx, dz) - way) < 0.6) continue;
    const patch = soft(x / 260 + 9, z / 260) * 0.65 + soft(x / 90, z / 90 + 5) * 0.35, want = Math.max(0.03 * thick, Math.min(1, (patch - (0.72 - 0.27 * thick)) * 7)); if (hash(i + 3, j + 77) > want) continue;
    if ((bins.get(key(x, z)) || []).some(([a, b, r]) => Math.hypot(a - x, b - z) < r)) continue; if (roads(x, z).off < 10) continue;
    const y = high(x, z); if (y < sea + 3 || Math.max(Math.abs(high(x + 7, z) - y), Math.abs(high(x, z + 7) - y)) > 3.2) continue;
    // (Not on a narrow top: the land far off is drawn too roughly to have it, and the trees would hang in the air.)
    if (Math.max(high(x + 45, z), high(x - 45, z), high(x, z + 45), high(x, z - 45)) < y - 5) continue; if (Math.hypot(dx, dz) > 1500 && high(x + 110, z) + high(x - 110, z) + high(x, z + 110) + high(x, z - 110) < 4 * y - 70) continue; out.push({ x, y, z, r: (3.4 + 3.2 * hash(i, j + 50)) * (0.75 + 0.35 * thick) });
  }
  return out;
};
