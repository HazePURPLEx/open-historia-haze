/*! Open Historia — what a rover drives on and into © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. The land as it is drawn near him, a net with a point at every metre (made/tile.js), so that no wheel sinks into it or hangs over it, and the stones on it as they are drawn (made/tops.js).
const WADE = 0.5, KEPT = 24000;

/** `land`: { height(x, z), sea }; `stops`: made/stops.js; in the game both are its own: `on(x, z)`: how high the ground is as it is drawn there, `water(x, z)`: how high the water stands, `walls(x, y, z, tell)`: tells as `hit` does how a point is in whatever else is solid there. Gives { ground(x, z), top(x, z, reach): the ground, or a stone on it no higher than `reach`; hit(x, y, z, tell): tells how a point is inside something: (nx, ny, nz, how deep); wet(x, z) }. */
export const createFloor = (land, stops, { on = null, water = null, walls = null } = {}) => {
  let kept = new Map(); const at = (i, j) => { const key = (i + 5e6) * 1e7 + j + 5e6; let h = kept.get(key); if (h === undefined) { if (kept.size > KEPT) kept = new Map(); h = land.height(i, j); kept.set(key, h); } return h; };
  // (Each square is cut across one way and its neighbour the other way: tile.js `pieces`.)
  const ground = on || ((x, z) => { const i = Math.floor(x), j = Math.floor(z), f = x - i, g = z - j, a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1); if ((i + j) & 1) return f > g ? a + (b - a) * f + (d - b) * g : a + (d - c) * f + (c - a) * g; return f + g < 1 ? a + (b - a) * f + (c - a) * g : d + (c - d) * (1 - f) + (b - d) * (1 - g); });
  const sea = land?.sea ?? -1e9, E = 0.28, over = (own, low) => (own > low ? own : low);
  return {
    ground, wet: (x, z) => (water ? water(x, z) : sea) - ground(x, z) > WADE,
    top(x, z, reach) { let h = ground(x, z); stops.near(x, z, (one, high) => { if (high !== null && high > h && high <= reach) h = high; }); return h; },
    hit(x, y, z, tell) {
      const low = ground(x, z); if (y < low) { const gx = (ground(x + E, z) - ground(x - E, z)) / (2 * E), gz = (ground(x, z + E) - ground(x, z - E)) / (2 * E), l = Math.hypot(gx, 1, gz); tell(-gx / l, 1 / l, -gz / l, (low - y) / l); }
      stops.near(x, z, (one, high, at) => {
        if (high === null) { if (one.r === undefined) { const { c, s, w, d } = one, dx = x - one.x, dz = z - one.z, a = c * dx + s * dz, b = c * dz - s * dx, pa = w - Math.abs(a), pb = d - Math.abs(b); if (pa > 0 && pb > 0 && y < one.high && y > one.y) { const k = Math.sign(pa < pb ? a : b) || 1; if (pa < pb) tell(c * k, 0, s * k, pa); else tell(-s * k, 0, c * k, pb); } return; } const dx = x - one.x, dz = z - one.z, d = Math.hypot(dx, dz); if (d < one.r && y < one.high && y > one.y - 1) tell(d > 1e-4 ? dx / d : 1, 0, d > 1e-4 ? dz / d : 0, one.r - d); return; }
        // (Under what hangs over he can pass: only its upper half metre is there from below.)
        if (y >= high || (!one.whole && y < high - 0.5)) return; const gx = (over(at(one, x + E, z), low) - over(at(one, x - E, z), low)) / (2 * E), gz = (over(at(one, x, z + E), low) - over(at(one, x, z - E), low)) / (2 * E), l = Math.hypot(gx, 1, gz); tell(-gx / l, 1 / l, -gz / l, (high - y) / l);
      }); walls?.(x, y, z, tell);
    },
  };
};
