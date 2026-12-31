/*! Open Historia — made worlds: all that hangs round a world of the Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Their home has its ring of docks (planet/ring/) and a great portal; the four other settled worlds have their works, and a portal each. Fetched only once somebody is there.
import { Group, Matrix4, Vector3 } from "three";
import { together, worksOf } from "./inPlace.js";
import { giantStands, WORLDS } from "./stands.js";

/** Gives a maker: ({ size, light, metres }) => { group, set, dispose, solid, ships }. `metres`: how many one length is, for whoever flies among it: `solid` then says what one can't fly through (planet/ring/solid.js, worksSolid.js), `ships` the same of those under way (planet/ring/shipSolid.js). `giant`: { ball, sun } in the flight to a giant's moon: how far off and how large the giant is there.
    `about`: at their home, the station he comes to and where he begins, for the ships that go about there: { station: { at, turn, there }, begin, low }, in thousandths of half the world's width. */
export const hungRound = async (place, giant = null, about = null) => {
  const works = await worksOf(place); if (place !== WORLDS.portal) { const both = together([works, await worksOf(place, "portal")]), make = (how) => both({ ...how, openWhen: hisToo(how) }); return giant ? overGiant(make, giant) : make; }
  const [{ createRing, shapesReady }, { createRingSolid }, { sailingReady }, { createShipSolid }] = await Promise.all([import("../planet/ring/ring.js"), import("../planet/ring/solid.js"), import("../planet/ring/sailing.js"), import("../planet/ring/shipSolid.js")]), [shapes, full, few] = [await shapesReady(), await sailingReady(about), await sailingReady(about, true)];
  // (The great portal opens for the ships that go through it.)
  return (how) => { const sails = how.light ? few : full, ring = (own) => { const its = createRing(shapes, { ...own, sails }); return { ...its, solid: own.metres ? createRingSolid(shapes, (own.size * own.metres) / 1000) : null, ships: own.metres ? createShipSolid(shapes, its, own) : null }; }; return together([ring, works])({ ...how, openWhen: hisToo(how, sails.openAt) }); };
};
// (`how.his()`: how far open it is for the player, 0 to 1. For nobody else the portals at the other worlds open.)
const hisToo = ({ his = () => 0 }, open = () => 0) => (seconds) => Math.max(open(seconds), his());
const overGiant = (make, { ball: { at, r }, sun }) => ({ size, metres, ...how }) => { const its = make({ size: r, ...how }), group = new Group(); its.group.applyMatrix4(new Matrix4().makeBasis(...giantStands(at, sun).map((axis) => new Vector3(...axis))).setPosition(...at)); group.add(its.group); void size; void metres; return { ...its, group }; };
