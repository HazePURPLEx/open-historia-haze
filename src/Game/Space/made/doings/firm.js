/*! Open Historia — made worlds: where somebody can be put down who comes from elsewhere © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. For the map (cityWalk.js): whoever goes to a place at once, or back to firm ground, stands on level, dry ground with room about him, never in a thing or at an edge.
//   ground   (x, z, feet): how high he stands there, whose feet are so high
//   clear    (x, z, r, y): where somebody so wide ends up who wants to stand there, as made/stops.js `clear`
//   dry      lower than that it is water
//   off      (x, z): how far outside of what can be walked on, or null on open land
export const createFirm = ({ ground, clear, dry, off = null }) => {
  const free = (x, z, r, y) => { const to = clear(x, z, r, y); return !to.tight && Math.hypot(to.x - x, to.z - z) < 0.02; };
  /** Whether he stands well there; `y`: about how high. The height he then has, or null. */
  const holds = (x, z, y) => {
    if (off && off(x, z) > -0.5) return null; const h = ground(x, z, y + 0.6); if (!(h > dry) || Math.abs(h - y) > 0.8 || !free(x, z, 0.42, h)) return null;
    let room = 0; for (let k = 0; k < 8; k += 1) { const a = (k * Math.PI) / 4, px = x + Math.sin(a) * 0.9, pz = z - Math.cos(a) * 0.9, g = ground(px, pz, h + 0.6); /* (No edge beside him, and most ways are open.) */ if (g < h - 0.7) return null; if (g < h + 0.6 && g > dry && free(px, pz, 0.34, g)) room += 1; }
    return room >= 5 ? h : null;
  };
  /** The nearest such spot to a point: { x, y, z } or null. `good(spot)`: what else it must be. */
  const near = (x, z, y, { far = 14, good = null } = {}) => {
    for (let r = 0; r <= far; r += r < 4 ? 0.5 : 1) { const many = r ? Math.ceil(r * 5) : 1; for (let k = 0; k < many; k += 1) { const a = (k / many) * Math.PI * 2, px = x + Math.sin(a) * r, pz = z - Math.cos(a) * r, h = [y, ground(px, pz, y + 2)].map((from) => holds(px, pz, from)).find((got) => got !== null); if (h === undefined) continue; const spot = { x: px, y: h, z: pz }; if (!good || good(spot)) return spot; } }
    return null;
  };
  return { holds, near };
};
