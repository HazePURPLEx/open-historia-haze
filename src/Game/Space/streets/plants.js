/*! Open Historia — where the trees of a real town stand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The map says where woods, parks and streets are, not where each tree is. So they are set down by that: close together in a wood, here and there in a park, in rows along the wider streets, a few in yards.
// The same each time. Beside the picture (make.js).
import { hash } from "../ground/land.js";
import { filled, ROADS } from "./pieces.js";

const ROWS = { trunk: 1, primary: 1, secondary: 1, tertiary: 1, minor: 0.55 };
/** The trees of a piece: [x, z, how high the ground is, half of its crown, and a number of its own] one after the other. `ground(x, z)`; `taken(x, z)`: how far the nearest road is, below 0 on it. */
export const treesOf = (piece, wide, ground, taken) => {
  const n = 512, k = n / wide, at = (list, x, z) => list[Math.min(n - 1, Math.max(0, Math.floor(z * k))) * n + Math.min(n - 1, Math.max(0, Math.floor(x * k)))], rings = (list) => list.map(({ rings: r }) => r), green = filled(rings(piece.greens.filter(({ field }) => !field)), n, wide), wood = filled(rings(piece.greens.filter(({ wood: is }) => is)), n, wide), wet = filled(rings(piece.waters), n, wide), built = filled(rings(piece.houses), n, wide), out = [], cells = new Set();
  const free = (x, z, r) => { for (const [a, b] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) { const X = x + a, Z = z + b; if (at(built, X, Z) || at(wet, X, Z)) return false; } return true; };
  const put = (x, z, r, gap) => { if (x < 0 || z < 0 || x >= wide || z >= wide) return; const a = Math.round(x / gap), b = Math.round(z / gap), key = a * 4096 + b; if (cells.has(key)) return; cells.add(key); out.push(x, z, ground(x, z), r, (Math.imul(a, 73856093) ^ Math.imul(b, 19349663)) & 0xffff); };
  // (In rows first, so that nothing else takes their places.)
  for (const { kind, one, line, bridge } of piece.roads) { const much = ROWS[kind]; if (!much || bridge) continue; const half = ROADS[kind][one ? "one" : "wide"] / 2 + 1.4; for (let m = 2; m < line.length; m += 2) { const x0 = line[m - 2], z0 = line[m - 1], dx = line[m] - x0, dz = line[m + 1] - z0, long = Math.hypot(dx, dz); if (long < 14) continue; if (hash(Math.floor(x0 / 170), Math.floor(z0 / 170), 41) > much * 0.82) continue; for (const s of [-1, 1]) for (let t = 8; t < long - 6; t += 13) { const x = x0 + (dx * t) / long - (s * dz * half) / long, z = z0 + (dz * t) / long + (s * dx * half) / long; if (free(x, z, 2.6) && taken(x, z) > 0.8) put(x, z, 2.7 + 1.5 * hash(Math.round(x), Math.round(z), 42), 7); } } }
  for (let z = 4; z < wide; z += 8) for (let x = 4; x < wide; x += 8) { const i = Math.round(x), j = Math.round(z), X = x + 7 * (hash(i, j, 43) - 0.5), Z = z + 7 * (hash(i, j, 44) - 0.5), luck = hash(i, j, 45), much = at(wood, X, Z) ? 0.85 : at(green, X, Z) ? 0.09 + 0.33 * (hash(Math.floor(X / 55), Math.floor(Z / 55), 46) > 0.62 ? 1 : 0) : 0.02; if (luck < much && free(X, Z, 3.4) && taken(X, Z) > 1.4) put(X, Z, 3.4 + 3 * hash(i, j, 47), 6); }
  return Float32Array.from(out);
};
