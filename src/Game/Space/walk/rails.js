/*! Open Historia — a rail holds whoever jumps against it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For the towns that hang high over nothing (bough/, dusk/): on foot their rails stop him, but a jump goes higher than a rail. Pure.
const NEAR = 0.3, DEEP = 10, BACK = 0.05, ROUND = Array.from({ length: 12 }, (_, n) => [Math.cos((n * Math.PI) / 6), Math.sin((n * Math.PI) / 6)]);
/** `solid`: solid.js; `ground(x, z)`: how high it is there. Off his feet he can stand on the rail and come down again on this side of it, but not go over the edge. */
export const railed = (solid, ground) => ({ ...solid, clear(x, z, r, y = 0, loose = false) {
  const to = solid.clear(x, z, r, y, loose); if (!loose || y < -DEEP) return to;
  for (let n = 0; n < 12; n += 1) { let dx = 0, dz = 0; for (const [ox, oz] of ROUND) if (ground(to.x + ox * NEAR, to.z + oz * NEAR) < -DEEP) { dx -= ox; dz -= oz; } const l = Math.hypot(dx, dz); if (l < 1e-6) break; to.x += (dx / l) * BACK; to.z += (dz / l) * BACK; } return to;
} });
