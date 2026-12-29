/*! Open Historia — the land a city stands on, set into the ground of its world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A city has land of its own, the one the map of space shows round it (ground/land.js), with the sea and the hills he knows from there. It lies in the world's ground (height.js) like a piece
// let into it: near the city it is all there is, and further off it goes over into the world's. Metres, x east, z south, from the middle of the city. Pure.
import { heightOn, landNet, mix, ringsOf, seaOf, step } from "../ground/land.js";
import { landOf } from "../ground/soils.js";
import { heightHere, toMap } from "../walk/plan.js";
import { besideCity } from "../walk/solid.js";

const RAD = Math.PI / 180;
/** A step at a time. `city`: walk/plan.js cityOf; `lng`, `lat`: where it is; `radius`: half across the world, in metres; `high`: how high its paving lies over the world's own zero. */
export const townOn = function* ({ city, place, seed = 0, near = "", lng, lat, radius, high, many = 360 }) {
  const net = yield* landNet(many, seed, landOf(place, "", near, ringsOf(city.plots))), beside = besideCity(city), a = lng * RAD, b = lat * RAD, up = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)], east = [Math.cos(a), 0, -Math.sin(a)], south = [Math.sin(a) * Math.sin(b), -Math.cos(b), Math.cos(a) * Math.sin(b)], p = { x: 0, z: 0 };
  return {
    net, beside, high, lng, lat, sea: heightHere(seaOf(city.bars)), /** Whether nothing of his stands there: then a world with a land of its own (height.js `own`) goes on as it is. */ bare: !city.plots.length,
    // (It rises to meet the paving where the city stands.)
    at: (x, z) => { const m = toMap(x, z), h = heightHere(heightOn(net, m.x, m.y)), d = beside(x, z); return d > 170 ? h : mix(d < 1 ? -0.8 : -0.3, h, step(6, 170, d)); },
    /** Where a place on the globe lies from here, or null if it is far off. */
    here: (x, y, z) => { if (x * up[0] + y * up[1] + z * up[2] < 0.99) return null; p.x = (x * east[0] + y * east[1] + z * east[2]) * radius; p.z = (x * south[0] + y * south[1] + z * south[2]) * radius; return p; },
  };
};
