/*! Open Historia — where there is water for a boat, how high it stands and how it moves © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. A place has the sea, as deep as its land lets it be, and perhaps a canal: a long box of water over it, with walls (`canals`: [{ at, x0, z0, x1, z1 }]).
export const DRAFT = 0.5;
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

/** Where boats lie at an island whose description says nothing of it, and where one comes in from the sea: { berth: { at, turn }, port: { at, turn } } or null. `door`: where one lands there; `things`: [[x, z, r], …]: what stands about. The nearest deep water to the landing beside something to step on to, and out from there the widest open water. */
export const harbourOf = ({ height, sea, door: [dx, dz], things = [] }) => {
  const deep = (x, z, r) => { for (let n = 0; n < 8; n += 1) { const a = (n * Math.PI) / 4; if (height(x + Math.sin(a) * r, z - Math.cos(a) * r) > sea - DRAFT - 0.15) return false; } return height(x, z) < sea - DRAFT - 0.15; }, free = (x, z, r) => !things.some(([a, b, own]) => Math.hypot(a - x, b - z) < own + r), dry = (x, z) => height(x, z) > sea - 0.36;
  let best = null; for (let r = 3; r < 150 && !best; r += 1.5) for (let n = 0; n < 48; n += 1) {
    const a = (n * Math.PI) / 24, x = dx + Math.sin(a) * r, z = dz - Math.cos(a) * r; if (!deep(x, z, 1.7) || !free(x, z, 1.9)) continue; let side = null, stand = null; for (let k = 0; k < 16 && side === null; k += 1) { const b = (k * Math.PI) / 8; for (const far of [2.4, 3.6, 4.8, 6.2, 7.4]) { const px = x + Math.sin(b) * far, pz = z - Math.cos(b) * far; if (dry(px, pz)) { side = b; stand = [px, pz]; } } }
    if (side === null) continue; const turn = side - Math.PI / 2, s = Math.sin(turn), c = Math.cos(turn); if (![-3.4, 3.8].every((on) => deep(x + s * on, z - c * on, 0.9) && free(x + s * on, z - c * on, 1.2))) continue; best = { at: [x, z], turn: Math.atan2(s, c), stand }; break;
  }
  if (!best) return null; let way = null; const [x0, z0] = best.at;
  for (let n = 0; n < 48; n += 1) { const a = (n * Math.PI) / 24, s = Math.sin(a), c = Math.cos(a); let far = 0; for (let d = 6; d <= 240; d += 3) { const x = x0 + s * d, z = z0 - c * d; if (!deep(x, z, d < 24 ? 1.4 : 4) || !free(x, z, d < 24 ? 1.6 : 4.5)) break; far = d; } if (!way || far > way.far + 1) way = { a, far }; }
  const far = Math.max(12, Math.min(180, way.far - 8)); return { berth: { at: best.at, turn: best.turn }, /** Where one steps over. */ stand: best.stand, port: { at: [x0 + Math.sin(way.a) * far, z0 - Math.cos(way.a) * far], turn: Math.atan2(-Math.sin(way.a), -Math.cos(way.a)) }, far: way.far };
};
