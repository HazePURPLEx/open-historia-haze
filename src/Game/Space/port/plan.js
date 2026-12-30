/*! Open Historia — how his space port on the Earth is laid out © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same port wherever he builds it: what it is built of comes from the place. Metres, counted from the middle of its field: x to the right and z towards whoever comes up its road, y up from the field.
import { smooth } from "../open/height.js";
import { offNet, wideOf } from "../streets/pieces.js";

/** Half its field, across and along, how round its corners are, and over how many metres the land around runs into it. It is wider where more than one Freighter has a berth. */
export const FIELD = Object.freeze({ w: 400, d: 250, r: 50, out: 240 });
export const fieldOf = (freighters = 1) => (freighters > 1 ? { ...FIELD, w: 730 } : FIELD);
/** What there is to be seen for so many Freighters that land there: { freighters: how many lie in it at a time, 0 to 3; busy: how much waits there, 0 with none, 1 with one, 1.7 from a hundred on }. */
export const seenOf = (lands) => (lands > 0 ? { freighters: lands < 10 ? 1 : lands < 60 ? 2 : 3, busy: Math.round(10 * Math.min(1.7, 1 + 0.35 * Math.log10(lands))) / 10 } : { freighters: 0, busy: 0 });
/** Where the Freighters lie: a pit each, their noses to the left, the first in the middle. */
export const BERTHS = Object.freeze([[-20, -125], [-350, -125], [310, -125]]);
/** A pit, from the middle of the ship in it: x0 to x1 along, z either way, and how deep. `ship`: how high the middle of the ship is over the field. */
export const PIT = Object.freeze({ x0: -106, x1: 122, z: 27, deep: 9, ship: 12 });
export const HALL = Object.freeze({ x: -40, z: 90, half: 135 }), TOWER = Object.freeze({ x: 152, z: 56 }), BOXES = Object.freeze({ x: 276, z: 24 }), FUEL = Object.freeze({ x: -300, z: 88 }), ROAD = -20;
/** The tall masts with lamps round its field, and how high they are; the lamps that shine on a ship in its pit, from the middle of it, on masts that lean so far towards it. */
export const MASTS = (freighters = 1) => { const W = fieldOf(freighters).w - 26; return [[-W, -225], [W, -225], [-W, 0], [W, 0], [-190, 14], [186, 10], [-60, 14], [70, 14]]; }, MAST = 36;
export const FLOODS = Object.freeze([[-118, -44], [-124, 30], [104, -44]].map(([u, v]) => Object.freeze([u, v, u < 0 ? 5 : -5, v < 0 ? 4 : -4]))), FLOOD = 34;
/** The rows of bays before the hall, in metres from its middle: where their line is, and which way a car stands from it. */
export const PARKED = Object.freeze([[119, -1], [119, 1], [139, -1], [139, 1]]);
/** The road he comes by, over the kerb and out over the land: from where on (z), where its middle is there (x), and how high it lies, `land(x, z)` being how high the land is. */
export const ROAD_FROM = HALL.z + 150, ROAD_LONG = 1500;
export const roadMid = (z) => { const t = (z - ROAD_FROM) / ROAD_LONG; return HALL.x + 190 * Math.sin(t * 2.2) * t; };
export const roadHigh = (z, land) => { const x = roadMid(z), on = 0.03 + 0.36 * smooth(ROAD_FROM, ROAD_FROM + 8, z), out = smooth(ROAD_FROM + 17, ROAD_FROM + 36, z); return on + (out > 0 ? (Math.max(land(x - 5, z), land(x, z), land(x + 5, z)) + 0.28 - on) * out : 0); };
/** How far a spot is from the edge of the field, below 0 on it. */
export const offField = (x, z, { w, d, r } = FIELD) => { const a = Math.abs(x) - w + r, b = Math.abs(z) - d + r; return Math.hypot(Math.max(0, a), Math.max(0, b)) + Math.min(0, Math.max(a, b)) - r; };
/** Which way across the globe the port lies: { up, east (its x), south (its z) } for a port at `lng`, `lat` that is turned by `turn` (its road goes south at 0). */
export const portAxes = ({ lng, lat, turn = 0 }) => {
  const a = (lng * Math.PI) / 180, b = (lat * Math.PI) / 180, up = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)], e = [Math.cos(a), 0, -Math.sin(a)], s = [Math.sin(a) * Math.sin(b), -Math.cos(b), Math.cos(a) * Math.sin(b)], c = Math.cos(turn), n = Math.sin(turn);
  return { up, east: e.map((v, k) => v * c + s[k] * n), south: s.map((v, k) => v * c - e[k] * n) };
};
/** The ground levelled for it. `port`: { lng, lat, turn, freighters }; `radius` of the world. Gives `(x, y, z) => it` for a place on the globe, one long: { even: how much of the field's own height counts there, 0 to 1; low: how many metres lower the land lies there, out of the way of its pits }. At his launch site the land itself is what one walks on: it lies just under what is built, lower only where it is drawn coarsely, a point every `fine` metres. */
export const levelFor = (port, radius) => {
  const { up, east, south } = portAxes(port), field = fieldOf(port.freighters), far = Math.cos((field.w + field.d + field.out) / radius), it = { even: 0, low: 0 };
  return (x, y, z, fine = 0) => { it.even = it.low = 0; if (x * up[0] + y * up[1] + z * up[2] < far) return it; const off = offField((x * east[0] + y * east[1] + z * east[2]) * radius, (x * south[0] + y * south[1] + z * south[2]) * radius, field); it.even = 1 - smooth(4, field.out, off); it.low = port.launch ? Math.min(PIT.deep + 3, fine * fine * 0.002) - 0.35 : (PIT.deep + 3) * smooth(-14, -44, off); return it; };
};
/** The colour, in light, of the sand that lies on the field of a dry port and on the land round it. */
export const BLOWN = Object.freeze([0.42, 0.25, 0.125]);
/** What a place gives to build with, by how warm it is there over the year, in degrees, and how well things grow (0 to 1): the walls, the roof and what lies on it all. */
export const builtOf = (warm, grows) => (warm < 3 ? "cold" : grows < 0.25 ? "dry" : "mild");
/** Twenty-five spots over all of its field, as places on the globe, one after the other: those on the side of its road come last. */
export const spotsOf = (port, radius) => { const { up, east, south } = portAxes(port), { w, d } = fieldOf(port.freighters), places = []; for (let j = -2; j <= 2; j += 1) for (let i = -2; i <= 2; i += 1) { const p = up.map((v, k) => v + (east[k] * i * w * 0.5 + south[k] * j * d * 0.5) / radius), l = Math.hypot(...p); places.push(...p.map((v) => v / l)); } return places; };
/** Whether a piece of the map of towns (streets/pieces.js) lies where the port stands: no houses are built there. */
export const underPort = (port, radius, i, j) => { const at = offNet(i + 0.5, j + 0.5), { up } = portAxes(port), { w, out } = fieldOf(port.freighters); return Math.hypot(...at.map((v, k) => v - up[k])) * radius < wideOf(j, radius) * 0.71 + w + out; };
/** Where his launch site stands when he has put it on the very land of his port, { lng, lat }: beside that, so that both have room. */
const ROOM = 3000, METRES = 111195;
export const besidePort = ({ lng, lat }, port) => { const wide = Math.max(0.02, Math.cos((port.lat * Math.PI) / 180)), x = (((((lng - port.lng) % 360) + 540) % 360) - 180) * wide * METRES, z = (lat - port.lat) * METRES, l = Math.hypot(x, z); if (l >= ROOM) return { lng, lat }; const [u, v] = l > 1 ? [x / l, z / l] : [1, 0]; return { lng: port.lng + (u * ROOM) / (wide * METRES), lat: port.lat + (v * ROOM) / METRES }; };
