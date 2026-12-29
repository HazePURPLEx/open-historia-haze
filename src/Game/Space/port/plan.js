/*! Open Historia — how his space port on the Earth is laid out © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same port wherever he builds it: what it is built of comes from the place. Metres, counted from the middle of its field: x to the right and z towards whoever comes up its road, y up from the field.
import { smooth } from "../open/height.js";

/** Half its field, across and along, how round its corners are, and over how many metres the land around runs into it. It is wider where more than one Freighter has a berth. */
export const FIELD = Object.freeze({ w: 400, d: 250, r: 50, out: 240 });
export const fieldOf = (freighters = 1) => (freighters > 1 ? { ...FIELD, w: 730 } : FIELD);
/** Where the Freighters lie: a pit each, their noses to the left, the first in the middle. */
export const BERTHS = Object.freeze([[-20, -125], [-350, -125], [310, -125]]);
/** A pit, from the middle of the ship in it: x0 to x1 along, z either way, and how deep. `ship`: how high the middle of the ship is over the field. */
export const PIT = Object.freeze({ x0: -106, x1: 122, z: 27, deep: 9, ship: 12 });
export const HALL = Object.freeze({ x: -40, z: 90, half: 135 }), TOWER = Object.freeze({ x: 152, z: 56 }), BOXES = Object.freeze({ x: 276, z: 24 }), FUEL = Object.freeze({ x: -300, z: 88 }), ROAD = -20;
/** The rows of bays before the hall, in metres from its middle: where their line is, and which way a car stands from it. */
export const PARKED = Object.freeze([[119, -1], [119, 1], [139, -1], [139, 1]]);
/** How far a spot is from the edge of the field, below 0 on it. */
export const offField = (x, z, { w, d, r } = FIELD) => { const a = Math.abs(x) - w + r, b = Math.abs(z) - d + r; return Math.hypot(Math.max(0, a), Math.max(0, b)) + Math.min(0, Math.max(a, b)) - r; };
/** Which way across the globe the port lies: { up, east (its x), south (its z) } for a port at `lng`, `lat` that is turned by `turn` (its road goes south at 0). */
export const portAxes = ({ lng, lat, turn = 0 }) => {
  const a = (lng * Math.PI) / 180, b = (lat * Math.PI) / 180, up = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)], e = [Math.cos(a), 0, -Math.sin(a)], s = [Math.sin(a) * Math.sin(b), -Math.cos(b), Math.cos(a) * Math.sin(b)], c = Math.cos(turn), n = Math.sin(turn);
  return { up, east: e.map((v, k) => v * c + s[k] * n), south: s.map((v, k) => v * c - e[k] * n) };
};
/** The ground levelled for it. `port`: { lng, lat, turn, freighters }; `radius` of the world. Gives `(x, y, z) => it` for a place on the globe, one long: { even: how much of the field's own height counts there, 0 to 1; low: how many metres lower the land lies there, out of the way of its pits }. */
export const levelFor = (port, radius) => {
  const { up, east, south } = portAxes(port), field = fieldOf(port.freighters), far = Math.cos((field.w + field.d + field.out) / radius), it = { even: 0, low: 0 };
  return (x, y, z) => { it.even = it.low = 0; if (x * up[0] + y * up[1] + z * up[2] < far) return it; const off = offField((x * east[0] + y * east[1] + z * east[2]) * radius, (x * south[0] + y * south[1] + z * south[2]) * radius, field); it.even = 1 - smooth(4, field.out, off); it.low = (PIT.deep + 3) * smooth(-14, -44, off); return it; };
};
/** What a place gives to build with, by how warm it is there over the year, in degrees, and how well things grow (0 to 1): the walls, the roof and what lies on it all. */
export const builtOf = (warm, grows) => (warm < 3 ? "cold" : grows < 0.25 ? "dry" : "mild");
