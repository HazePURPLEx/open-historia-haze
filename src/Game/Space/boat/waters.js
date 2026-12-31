/*! Open Historia — where there is water for a boat, how high it stands and how it moves © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. A place has the sea, as deep as its land lets it be, and perhaps a canal: a long box of water over it, with walls (`canals`: [{ at, x0, z0, x1, z1 }]).
export const DRAFT = 0.7;
/** How far the waves lift the sea at a place: the same sum as in the sea's own shader (made/look.js seaLook). A canal is still. */
export const waveAt = (x, z, seconds) => (Math.sin(x * 0.21 + seconds * 0.9) + Math.sin(z * 0.27 - seconds * 1.1 + x * 0.07)) * 0.045;

/** `height(x, z)`: the bed; `sea`: how high the sea stands. */
export const createWaters = ({ height, sea, canals = [] }) => ({
  sea, canals,
  /** Which water one is on who is at x, y, z: a canal, or null for the sea. */
  of: (x, y, z) => canals.find((one) => Math.abs(y - one.at) < 6 && x > one.x0 - 6 && x < one.x1 + 6 && z > one.z0 - 6 && z < one.z1 + 6) || null,
  level: (canal) => (canal ? canal.at : sea),
  wave: (canal, x, z, seconds) => (canal ? 0.22 : 1) * waveAt(x, z, seconds),
  /** Is there water for a round of `r` here? */
  free(canal, x, z, r) { const to = this.clear(canal, x, z, r); return Math.hypot(to.x - x, to.z - z) < 1e-6; },
  /** Off the walls and off the shore, the shortest way. */
  clear(canal, x, z, r) {
    if (canal) return { x: Math.max(canal.x0 + r, Math.min(canal.x1 - r, x)), z: Math.max(canal.z0 + r, Math.min(canal.z1 - r, z)) };
    // (Of the shore it asks all round itself: the hull is as wide as that, and the bed between may be steep.)
    let px = 0, pz = 0, most = 0; const deep = sea - DRAFT; for (let n = 0; n < 8; n += 1) { const a = (n * Math.PI) / 4, sx = Math.sin(a), sz = -Math.cos(a), over = height(x + sx * r, z + sz * r) - deep; if (over > 0) { px -= sx * over; pz -= sz * over; most = Math.max(most, over); } } if (!most) return { x, z };
    const l = Math.hypot(px, pz); if (l < 1e-6) return { x, z, held: true }; const k = Math.min(0.35, 0.04 + most * 0.5) / l; return { x: x + px * k, z: z + pz * k };
  },
});
