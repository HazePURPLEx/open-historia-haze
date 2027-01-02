/*! Open Historia — gives every point of a shape a direction it faces in © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/** Gives a point without a direction that of a triangle it lies on. Without one its light comes out as no number: a black dot, and the glow of the picture's last step spreads round it.
 *  `places`: three numbers a point; `normals`: `wide` numbers a point, of which three are the direction, `full` long. Files have a few such points, where two faces lie back to back. */
export const allDirected = (places, normals, corners, { wide = 3, full = 1 } = {}) => {
  const bare = new Set(); for (let n = 0; n < places.length / 3; n += 1) if (Math.hypot(normals[n * wide], normals[n * wide + 1], normals[n * wide + 2]) < full / 2) bare.add(n);
  if (!bare.size) return;
  for (let i = 0; i < corners.length && bare.size; i += 3) {
    const own = [corners[i], corners[i + 1], corners[i + 2]]; if (!own.some((n) => bare.has(n))) continue;
    const [a, b, c] = own.map((n) => n * 3), ux = places[b] - places[a], uy = places[b + 1] - places[a + 1], uz = places[b + 2] - places[a + 2], vx = places[c] - places[a], vy = places[c + 1] - places[a + 1], vz = places[c + 2] - places[a + 2], way = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx], long = Math.hypot(...way);
    if (long > 0) for (const n of own) if (bare.delete(n)) for (let k = 0; k < 3; k += 1) normals[n * wide + k] = (way[k] / long) * full;
  }
  for (const n of bare) { normals[n * wide] = normals[n * wide + 2] = 0; normals[n * wide + 1] = full; } // (On no triangle that is seen.)
};
