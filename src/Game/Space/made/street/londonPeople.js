/*! Open Historia — made worlds: where people walk and what they do on Kingsland Road © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. The first stretch (scripts/space-age/london/stretch.py) in the words of made/crowd/place.js. They keep to the two pavements; nobody is in the road.
const SIDES = [[9.75, 2.6], [-9.75, 2.6]], FROM = 40, TO = -96;
/** Under a roof or in a doorway, [x, z, which way they look]: the grocer's awning, the closed shops, the end of the lane. And where somebody looks into a window. */
const SHELTER = [[11.78, -7.3, -1.5], [11.75, -11.2, -1.9], [11.85, -26.2, -1.4], [11.8, 11.2, -1.6], [-11.8, -9.5, 1.5], [-11.8, 5.2, 1.7], [-11.8, -27.5, 1.4], [11.6, -33, -1.6]], WINDOWS = [[11.3, -4.4, 1.5], [11.3, -30, 1.6], [-11.3, -16, -1.6], [-11.3, -34, -1.5]], TALKS = [[8.3, -3.2], [8.4, -27.5], [-8.6, -14.6], [8.5, 15]];

/** `made`: made/scene.js's world with this street, once it is ready. */
export const londonPlace = (made) => {
  const solid = made.solid(), points = [], ways = [], open = (x, z, room) => { const to = solid.clear(x, z, room, made.ground(x, z)); return Math.hypot(to.x - x, to.z - z) < 1e-3; }, spots = [], put = (does, x, z, turn, more) => spots.push({ does, x, y: made.ground(x, z), z, turn, ...more });
  for (const [x, wide] of SIDES) { let last = -1; for (let z = FROM; z >= TO; z -= 4) { points.push([x, made.ground(x, z), z, 0]); if (last >= 0) ways.push([last, points.length - 1, wide]); last = points.length - 1; } for (const dx of [-0.7, 0.7]) { put("door", x + dx, FROM + 1.5, Math.PI); put("door", x + dx, TO - 1.5, 0); } }
  for (const [x, z, turn] of SHELTER) put("shelter", x, z, turn); for (const [x, z, turn] of WINDOWS) put("window", x, z, turn);
  TALKS.forEach(([x, z], ring) => { for (const s of [-1, 1]) put("talk", x + 0.42 * s, z + 0.2 * s, s > 0 ? -1.12 : 2.02, { ring: ring + 1 }); });
  return { points, ways, spots, open };
};
