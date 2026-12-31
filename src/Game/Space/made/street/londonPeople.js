/*! Open Historia — made worlds: where people walk and what they do on Kingsland Road © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. The first stretch (scripts/space-age/london/stretch.py) in the words of made/crowd/place.js. They keep to the two pavements; nobody is in the road.
import { covered } from "../crowd/peoples/londonClothes.js";

const SIDES = [[6.75, 2.3], [-6.75, 2.3]], FROM = 40, TO = -96;
/** Under a roof or in a doorway, [x, z, which way they look]: the grocer's awning, the closed shops, the end of the lane. And where somebody looks into a window. */
const SHELTER = [[7.98, -7.3, -1.5], [7.95, -11.2, -1.9], [8.02, -26.2, -1.4], [8.0, 11.2, -1.6], [-8.0, -9.5, 1.5], [-8.0, 5.2, 1.7], [-8.0, -27.5, 1.4], [7.9, -33, -1.6]], WINDOWS = [[7.55, -4.4, 1.5], [7.55, -30, 1.6], [-7.55, -16, -1.6], [-7.55, -34, -1.5]], TALKS = [[5.75, -6.2, 3], [5.75, -27.8, 2], [-5.8, -14.6, 3], [5.75, 14.4, 2], [-5.8, 1.5, 2], [5.8, -20.0, 3]];

/** `made`: made/scene.js's world with this street, once it is ready. */
export const londonPlace = (made) => {
  const solid = made.solid(), points = [], ways = [], open = (x, z, room) => { const to = solid.clear(x, z, room, made.ground(x, z)); return Math.hypot(to.x - x, to.z - z) < 1e-3; }, spots = [], put = (does, x, z, turn, more) => spots.push({ does, x, y: made.ground(x, z), z, turn, ...more });
  for (const [x, wide] of SIDES) { let last = -1; for (let z = FROM; z >= TO; z -= 4) { points.push([x, made.ground(x, z), z, 0]); if (last >= 0) ways.push([last, points.length - 1, wide]); last = points.length - 1; } for (const dx of [-0.7, 0.7]) { put("door", x + dx, FROM + 1.5, Math.PI); put("door", x + dx, TO - 1.5, 0); } }
  for (const [x, z, turn] of SHELTER) put("shelter", x, z, turn); for (const [x, z, turn] of WINDOWS) put("window", x, z, turn);
  TALKS.forEach(([x, z, many], ring) => { for (let k = 0; k < many; k += 1) { const a = (k / many) * Math.PI * 2 + ring * 1.3, r = many > 2 ? 0.68 : 0.58; put("talk", x + r * Math.cos(a), z + r * Math.sin(a), Math.atan2(-Math.cos(a), Math.sin(a)), { ring: ring + 1 }); } });
  return { points, ways, spots, open };
};

/** Who sits where: a room with guests is to made/crowd/riders.js a train that stands still, and the bus one that drives (`rows`: street.bin's head). */
export const londonGuests = (made) => {
  const { spots, moves = [] } = made.placed, room = ([from, to], n) => { const wide = to - from, seats = []; for (let k = 0; k < n; k += 1) for (const y of [0.72, 2.5]) for (const s of [-1, 1]) if ((k * 5 + (y > 1 ? 3 : 0) + s) % 7) { const x = 0.75 + k * 1.15 + s * 0.5; seats.push([y - 1.6, -(to - x) + (from + to) / 2, s > 0 ? Math.PI : 0]); } return { line: { many: 1, at: (_, __, p) => { p[0] = 10.0; p[1] = 0.142; p[2] = -(from + to) / 2; p[3] = 0; p.s = 0; } }, tram: { shape: "room" }, seats: { room: seats }, sight: [34, 30], wide, who: (look) => !covered(look) }; };
  const bus = moves[0], upstairs = []; for (let k = 0; k < 9; k += 1) for (const s of [-1, 1]) for (const e of [-0.2, 0.2]) if (((k * 7 + s * 3 + e * 10) | 0) % 3) upstairs.push([s * 0.78 + e, 5.55 - 0.75 - k * 0.98, Math.PI]);
  return [room(spots.bep, 3), ...(bus ? [{ line: { many: 1, at: (_, seconds, p) => { p[0] = -2.35; p[1] = 2.44; p[2] = -made.drives(bus, seconds); p[3] = 0; p.s = 0; } }, tram: { shape: "bus" }, seats: { bus: upstairs }, sight: [70, 60], most: 14 }] : [])];
};
