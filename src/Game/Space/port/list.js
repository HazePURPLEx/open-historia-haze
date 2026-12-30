/*! Open Historia — the space ports of the Earth he can land at © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Nobody flies down to the Earth's ground: near it he chooses one of these and is in it (land/inGame.js). His own first, then four of the real places rockets leave from (runtime/space/places.js PADS). His launch site
// is one of them: of the four, where he has it there, else one of its own. Pure.
import { freightersLanding } from "../../../runtime/space/age/aloft.js";
import { isGone } from "../../../runtime/space/age/gone.js";
import { portOf } from "../../../runtime/space/age/port.js";
import { PADS } from "../../../runtime/space/places.js";
import { siteOf, wayOf } from "../../../runtime/space/program.js";
import { seenOf } from "./plan.js";

// (`sea`: which way it lies, by the compass, and how far off its shore is, in metres: port/plain.js.)
const REAL = [["Cape Canaveral", { way: 150, off: 1500 }], ["Kourou", { way: 45, off: 1600 }, "French Guiana"], ["Andøya", { way: 345, off: 1300 }], ["Baikonur", null]].map(([name, sea, land]) => { const { country, lng, lat } = PADS.find((one) => one.name === name); return Object.freeze({ key: name, name, under: land || country, lng, lat, sea, port: Object.freeze({ freighters: 1, busy: 1 }) }); });
/** How far apart two places may be, in degrees, to be the same port. */
const SAME = 0.3, turned = (a, b) => Math.abs((((a - b) % 360) + 540) % 360 - 180), apart = (a, b) => Math.hypot(turned(a.lng, b.lng) * Math.cos((b.lat * Math.PI) / 180), a.lat - b.lat);
/** [{ key, name, under (its country, or that it is his), own, lng, lat, sea, and `port` (plan.js seenOf) or `launch` ("lands" or "burns", fly/marks.js) }]. None where the Earth is gone. */
export const portsOn = (world, date) => {
  if (isGone(world, "earth", date)) return []; const own = portOf(world), site = siteOf(world), his = site?.own ? { key: "site", name: site.name, under: "Your launch site", own: true, lng: site.lng, lat: site.lat, launch: wayOf(world, date) === "reuse" ? "lands" : "burns" } : null, at = his && REAL.find((one) => apart(one, his) < SAME);
  return [...(own ? [{ key: "own", name: own.name, under: "Your space port", own: true, lng: own.lng, lat: own.lat, sea: null, port: seenOf(freightersLanding(world)) }] : []), ...REAL.map((one) => (one === at ? { ...his, name: one.name, sea: one.sea } : one)), ...(his && !at ? [{ ...his, sea: null }] : [])];
};
/** The one that is nearest to a place on the Earth: where a ship stands that was left on open ground. */
export const nearestPort = (ports, at) => { const [x, y] = [(at.lng * Math.PI) / 180, (at.lat * Math.PI) / 180], near = (one) => { const a = (one.lng * Math.PI) / 180, b = (one.lat * Math.PI) / 180; return Math.sin(b) * Math.sin(y) + Math.cos(b) * Math.cos(y) * Math.cos(a - x); }; return ports.reduce((best, one) => (!best || near(one) > near(best) ? one : best), null); };
// Where his ship stands in each, in the port's own metres (plan.js), and which way its nose points: with the port before him. Three Freighters take up more of the field.
const STANDS = { port: [205, -72, 246], full: [155, -52, 240], launch: [228, 78, 327] }, METRES = 111195;
/** The same as a place on the globe: { lng, lat, turn }. */
export const standsAt = (port) => { const [x, z, turn] = port.launch ? STANDS.launch : port.port.freighters > 2 ? STANDS.full : STANDS.port; return { lng: port.lng + x / (METRES * Math.max(0.02, Math.cos((port.lat * Math.PI) / 180))), lat: port.lat - z / METRES, turn }; };
