/*! Open Historia — the Fate Engine's ships: every one there is, by its key © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The battles, the traffic about the home worlds and the made cities all take a ship from here. A new one: a file in the folder of its people that gives { long, shape(clay), engines, lamps, half, guns, arms (the gun that stands on each of those places: made like a ship, with its foot at 0) } in metres, and its row below.
//   await shipsReady(keys)         makes their shapes, with a breath between any two
//   shipNow(key)                   { long, nets: [near, middle, far], … } once that is through (or made on the spot)
import { shadeIn } from "../planet/ring/clay.js";
import { createShipClay } from "./clay.js";
import { GREAT as HURN_GREAT } from "./hurn/great.js";
import { HEAVY as HURN_HEAVY, LIGHT as HURN_LIGHT } from "./hurn/guns.js";

export const SHIPS = Object.freeze({ "hurn/great": HURN_GREAT, "hurn/heavy": HURN_HEAVY, "hurn/light": HURN_LIGHT });
export const isShip = (key) => Boolean(SHIPS[key]);
// How fine each of its three shapes is, and how many points of the picture it is long at least to be drawn so.
export const FINE = Object.freeze([[1, 420], [0.4, 90], [0.11, 0]]);
const kept = new Map();
// (How much stands close round each point is worked out for something some 400 metres long, and every ship is taken as that large for it.)
const shaded = (net, long) => { const at = net.attributes.position.array, k = 420 / long; for (let n = 0; n < at.length; n += 1) at[n] *= k; net.boundingBox = null; shadeIn(net, 4.4); for (let n = 0; n < at.length; n += 1) at[n] /= k; net.boundingBox = null; return net; };
const netOf = (key, n) => { const list = kept.get(key) || []; kept.set(key, list); return (list[n] ||= shaded(SHIPS[key].shape(createShipClay(FINE[n][0])).done(), SHIPS[key].long)); };
export const shipNow = (key) => ({ ...SHIPS[key], nets: FINE.map((_, n) => netOf(key, n)) });
export const shipsReady = async (keys) => { for (const key of keys) if (isShip(key)) for (let n = 0; n < FINE.length; n += 1) { netOf(key, n); await new Promise((done) => { setTimeout(done); }); } };
