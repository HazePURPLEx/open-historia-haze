/*! Open Historia — which inside a ship of his has © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. A ship of his own design has the inside of the hull he gave it (runtime/space/age/design.js).
import { designOf } from "../../../runtime/space/age/design.js";
import { OWN_DESIGN } from "../../../runtime/space/age/pilot.js";
import { insideOf, roomFor } from "./plan.js";

/** One of plan.js INSIDES for a kind of ship, or null where it has only a cockpit. */
export const insideFor = (world, kind) => insideOf(kind === OWN_DESIGN ? designOf(world)?.hull : kind);
export const canWalkIn = (world, kind) => Boolean(insideFor(world, kind));
// (What runtime/talk/told.js calls the rooms.)
const SPOT = Object.freeze({ bridge: "bridge", mess: "mess", quarters: "bay", engines: "engines" }), POST = Object.freeze({ pilot: "bridge", gunner: "bridge", engineer: "engines", doctor: "quarters" });
export const spotOfRoom = (room) => SPOT[room] || "bridge";
/** Where somebody is who isn't drawn: at their post, or in the cockpit of a ship without rooms. */
export const postOf = (world, kind, { job, hurt }) => { const inside = insideFor(world, kind); if (!inside) return "cockpit"; const room = hurt ? "quarters" : POST[job]; return spotOfRoom(inside.rooms.some(({ key }) => key === room) ? room : "bridge"); };
/** Who is up and about, where there are more of them than a ship has places: whoever is hurt has the bed, and the others take turns by the day. */
export const upNow = (inside, crew, date) => {
  const room = roomFor(inside); if (crew.length <= room) return crew; const day = Math.floor(Date.parse(`${date}T00:00:00Z`) / 864e5), hurt = crew.filter((one) => one.hurt).slice(0, 1), others = crew.filter((one) => !hurt.includes(one)), from = (day * (room - 1)) % others.length;
  return [...hurt, ...others.slice(from), ...others.slice(0, from)].slice(0, room);
};
