/*! Open Historia — made worlds: all that hangs round a world of the Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Their home has its ring of docks (planet/ring/) and the great portal; the four other settled worlds have their works. Fetched only once somebody is there.
import { Group, Matrix4, Vector3 } from "three";
import { together, worksOf } from "./inPlace.js";
import { giantStands, WORLDS } from "./stands.js";

/** Gives a maker: ({ size, light, metres }) => { group, set, dispose, solid }. `metres`: how many one length is, for whoever flies among it: `solid` then says what of the ring one can't fly through (planet/ring/solid.js). `giant`: { ball, sun } in the flight to a giant's moon: how far off and how large the giant is there. */
export const hungRound = async (place, giant = null) => {
  const works = await worksOf(place), { ring, shapes } = place === WORLDS.portal ? await Promise.all([import("../planet/ring/ring.js"), import("../planet/ring/solid.js")]).then(async ([its, { createRingSolid }]) => { const shapes = await its.shapesReady(); return { shapes, ring: (with_, how) => ({ ...its.createRing(with_, how), solid: how.metres ? createRingSolid(with_, (how.size * how.metres) / 1000) : null }) }; }) : {}, make = together(ring ? [(how) => ring(shapes, how), works] : [works]); if (!giant) return make;
  return ({ size, ...how }) => { const { at, r } = giant.ball, its = make({ size: r, ...how }), group = new Group(); its.group.applyMatrix4(new Matrix4().makeBasis(...giantStands(at, giant.sun).map((axis) => new Vector3(...axis))).setPosition(...at)); group.add(its.group); void size; return { ...its, group }; };
};
