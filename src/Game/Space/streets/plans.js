/*! Open Historia — what stands in somebody's way in a real town © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The outlines of the houses of one piece (houses.js `plans`), sorted into squares so that the few round a spot are found at once. In the piece's own metres. Pure.
const CELL = 16;
export const createPlans = ({ rings, starts, tops, feet }, wide) => {
  const side = Math.ceil(wide / CELL) + 1, cells = new Map(), many = tops.length, boxes = new Float32Array(many * 4), key = (a, b) => b * side + a, spot = (v) => Math.max(0, Math.min(side - 1, Math.floor(v / CELL)));
  for (let n = 0; n < many; n += 1) { let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (let k = starts[n]; k < starts[n + 1]; k += 1) { const x = rings[k * 2], z = rings[k * 2 + 1]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; } boxes.set([x0, x1, z0, z1], n * 4); for (let b = spot(z0); b <= spot(z1); b += 1) for (let a = spot(x0); a <= spot(x1); a += 1) { const at = key(a, b), list = cells.get(at); if (list) list.push(n); else cells.set(at, [n]); } }
  const inside = (n, x, z) => { let is = false; for (let a = starts[n], b = starts[n + 1] - 1; a < starts[n + 1]; b = a, a += 1) { const az = rings[a * 2 + 1], bz = rings[b * 2 + 1]; if (az > z !== bz > z && x < ((rings[b * 2] - rings[a * 2]) * (z - az)) / (bz - az) + rings[a * 2]) is = !is; } return is; }, near = { d: 0, x: 0, z: 0 };
  const edge = (n, x, z) => { near.d = Infinity; for (let a = starts[n], b = starts[n + 1] - 1; a < starts[n + 1]; b = a, a += 1) { const px = rings[b * 2], pz = rings[b * 2 + 1], dx = rings[a * 2] - px, dz = rings[a * 2 + 1] - pz, t = Math.max(0, Math.min(1, ((x - px) * dx + (z - pz) * dz) / (dx * dx + dz * dz || 1))), qx = px + dx * t, qz = pz + dz * t, d = Math.hypot(x - qx, z - qz); if (d < near.d) { near.d = d; near.x = qx; near.z = qz; } } return near; };
  const round = (x, z, r) => { const found = new Set(); for (let b = spot(z - r); b <= spot(z + r); b += 1) for (let a = spot(x - r); a <= spot(x + r); a += 1) for (const n of cells.get(key(a, b)) || []) if (x > boxes[n * 4] - r && x < boxes[n * 4 + 1] + r && z > boxes[n * 4 + 2] - r && z < boxes[n * 4 + 3] + r) found.add(n); return found; };
  return {
    /** How high the top of whatever stands there is, over the world's own zero; -Infinity for nothing. */
    top(x, z) { let high = -Infinity; for (const n of round(x, z, 0.01)) if (tops[n] > high && inside(n, x, z)) high = tops[n]; return high; },
    /** How far it is to the nearest wall, `most` at the most; below 0 in a house. */
    off(x, z, most) { let least = most; for (const n of round(x, z, most)) { const d = edge(n, x, z).d; if (inside(n, x, z)) return -d; if (d < least) least = d; } return least; },
    /** Where somebody `r` round who stands there comes to stand, for his feet at `y`: what begins over his head or ends under his feet is no wall. */
    clear(x, z, r, y) { let to = { x, z }; for (let turn = 0; turn < 4; turn += 1) { let moved = false; for (const n of round(to.x, to.z, r)) { if (feet[n] > y + 2 || tops[n] < y + 0.4) continue; const at = edge(n, to.x, to.z), is = inside(n, to.x, to.z); if (!is && at.d >= r - 1e-4) continue; const l = at.d || 1e-6, k = is ? -(r + 0.001) / l : (r + 0.001) / l; to = { x: at.x + (to.x - at.x) * k, z: at.z + (to.z - at.z) * k }; moved = true; } if (!moved) break; } return to; },
  };
};
