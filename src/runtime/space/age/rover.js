/*! Open Historia — the rover in his ship: where he has left it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every ship he flies has one aboard, for nothing. He sets it down beside the ship wherever he has landed on a moon, an empty planet or at a place of his own, and it stays where he leaves it. Once his ship has landed
// anywhere again it is back aboard, so it is never lost. Only where he has called the ship to him from the ground (Game/Space/land/call.js) it came without the rover, which stays where it is.
//
//   age.pilot.rover   { place, lng, lat, turn, from: { lng, lat } }     where it stands, its front by the compass, and where his ship stood as he set it down. Nothing while it is aboard
//
// A save from before has none: it is aboard. Nothing here is told to the AI. Pure.
import { whereNow } from "./lands.js";
import { shipLeft, withShipAt } from "./pilot.js";
import { ageOf, withAgeOn } from "./record.js";

// (As far from where his ship stood, in degrees over the ground, it still counts as standing there. A ship that has to be put a little aside, because the land has changed with a new version of the game, is still that one.)
const SAME = 0.005;
const apart = (a, b) => { const k = Math.PI / 180, dx = (((a.lng - b.lng + 540) % 360) - 180) * Math.cos(((a.lat + b.lat) / 2) * k); return Math.hypot(dx, a.lat - b.lat); };
/** Whether a ship that stands at `ship` is the one that `rover` was set down from. */
export const sameStand = (rover, ship) => apart(rover.from, ship) < SAME;
const fits = (at) => Boolean(at && at.place && [at.lng, at.lat, at.from?.lng, at.from?.lat].every(Number.isFinite));
/** Where it stands: { place, lng, lat, turn, from }, or null while it is aboard. */
export const roverOut = (world) => {
  const { rover } = ageOf(world).pilot || {}, ship = shipLeft(world); if (!fits(rover) || ship?.place !== rover.place) return null; const moved = (at) => ({ ...at, ...whereNow(rover.place, at) }), now = { ...moved(rover), from: moved(rover.from) };
  return ship.landed && !sameStand(now, ship) ? null : now;
};
const six = (v) => Math.round(v * 1e6) / 1e6;
/** It stands there now, or with null is aboard again. */
export const withRover = (world, at, when) => {
  const { pilot } = ageOf(world); if (!pilot || (!at && !pilot.rover) || (at && !fits(at))) return world; const { rover: _had, ...rest } = pilot;
  return withAgeOn(world, when.date, () => ({ pilot: at ? { ...rest, rover: { place: at.place, lng: six(at.lng), lat: six(at.lat), turn: Math.round(at.turn) || 0, from: { lng: six(at.from.lng), lat: six(at.from.lat) } } } : rest }));
};
/** His ship has come to him by itself and stands `at` there (pilot.js withShipAt), and the rover stays where he left it. */
export const withShipCalled = (world, at, when) => { const rover = roverOut(world), its = withShipAt(world, at, when); return rover ? withRover(its, { ...rover, from: at }, when) : its; };
