/*! Open Historia — the columns of a piece of ground, packed small © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// By a cliff there are millions of corners, and all of them lie in the graphics card's memory. A corner of columnShapes.js is 39 bytes; here it becomes 24. Where it lies, how far it sinks and where its grain is are counted in parts of the piece's own size (`scale`), so a step is a millimetre near by and a few
// centimetres where it is a kilometre off. The mesh is made `scale` times as large again, and what is the same for the whole piece is told once (`base`): both are undone in scene.js.
const FULL = 32767, whole = (v) => Math.max(-FULL, Math.min(FULL, Math.round(v * FULL)));

/** `made`: of makeColumns, or null; `range`: how far off a coarser piece takes its place. Gives { place (x, y, z and how far it sinks), normal, spot, pillar, broad, index, base: [where the grain is counted from, twice, range], scale }. */
export const packed = (made, range) => {
  if (!made) return null; const { position, spot, low } = made, count = position.length / 3, base = new Float32Array([0, 0, range]); let scale = 0; for (const v of position) scale = Math.max(scale, Math.abs(v));
  for (let a = 0; a < 2; a += 1) { let least = Infinity, most = -Infinity; for (let n = a; n < spot.length; n += 2) { least = Math.min(least, spot[n]); most = Math.max(most, spot[n]); } base[a] = (least + most) / 2; scale = Math.max(scale, most - base[a], base[a] - least); }
  for (let n = 0; n < low.length; n += 2) scale = Math.max(scale, Math.abs(low[n]));
  const place = new Int16Array(count * 4), normal = new Int8Array(count * 4), grain = new Int16Array(count * 2);
  for (let n = 0; n < count; n += 1) { for (let a = 0; a < 3; a += 1) { place[n * 4 + a] = whole(position[n * 3 + a] / scale); normal[n * 4 + a] = made.normal[n * 3 + a]; } place[n * 4 + 3] = whole(low[n * 2] / scale); for (let a = 0; a < 2; a += 1) grain[n * 2 + a] = whole((spot[n * 2 + a] - base[a]) / scale); }
  return { place, normal, spot: grain, pillar: made.pillar, broad: made.broad, index: made.index, base, scale };
};
