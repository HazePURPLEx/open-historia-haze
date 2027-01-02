/*! Open Historia — the Fate Engine's ships: every one there is, by its key © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The battles, the traffic about the home worlds and the made cities all take a ship from here. A new one: a file in the folder of its people that gives { long, shape(clay), engines, lamps, half, guns, arms (the gun that stands on each of those places: made like a ship, with its foot at 0), grain (how many times finer than on the great ships its plates, wear and seams are) } in metres, and its row below.
//   await shipsReady(keys)         makes their shapes, with a breath between any two
//   shipNow(key)                   { long, nets: [near, middle, far], … } once that is through (or made on the spot)
import { shadeIn } from "../planet/ring/clay.js";
import { createShipClay, HULL } from "./clay.js";
import { GREAT as GREEN_GREAT } from "./green-liss/great.js";
import { HEAVY as GREEN_HEAVY, LIGHT_GUN as GREEN_LIGHT } from "./green-liss/guns.js";
import { PASSENGER as GREEN_PASSENGER } from "./green-liss/passenger.js";
import { POLICE as GREEN_POLICE } from "./green-liss/police.js";
import { TRADER as GREEN_TRADER } from "./green-liss/trader.js";
import { GREAT as HURN_GREAT } from "./hurn/great.js";
import { HEAVY as HURN_HEAVY, LIGHT as HURN_LIGHT } from "./hurn/guns.js";
import { PASSENGER as HURN_PASSENGER } from "./hurn/passenger.js";
import { POLICE as HURN_POLICE } from "./hurn/police.js";
import { TRADER as HURN_TRADER } from "./hurn/trader.js";
import { GREAT as LISS_GREAT } from "./liss/great.js";
import { HEAVY as LISS_HEAVY, LIGHT as LISS_LIGHT } from "./liss/guns.js";
import { PASSENGER as LISS_PASSENGER } from "./liss/passenger.js";
import { POLICE as LISS_POLICE } from "./liss/police.js";
import { TRADER as LISS_TRADER } from "./liss/trader.js";
import { GREAT as VIOLET_GREAT } from "./violet-liss/great.js";
import { HEAVY as VIOLET_HEAVY, LIGHT as VIOLET_LIGHT } from "./violet-liss/guns.js";
import { PASSENGER as VIOLET_PASSENGER } from "./violet-liss/passenger.js";
import { POLICE as VIOLET_POLICE } from "./violet-liss/police.js";
import { TRADER as VIOLET_TRADER } from "./violet-liss/trader.js";
import { PIECES } from "./wreck.js";

export const SHIPS = Object.freeze({ "hurn/great": HURN_GREAT, "hurn/police": HURN_POLICE, "hurn/trader": HURN_TRADER, "hurn/passenger": HURN_PASSENGER, "hurn/heavy": HURN_HEAVY, "hurn/light": HURN_LIGHT, "liss/great": LISS_GREAT, "liss/police": LISS_POLICE, "liss/trader": LISS_TRADER, "liss/passenger": LISS_PASSENGER, "liss/heavy": LISS_HEAVY, "liss/light": LISS_LIGHT, "green-liss/great": GREEN_GREAT, "green-liss/police": GREEN_POLICE, "green-liss/trader": GREEN_TRADER, "green-liss/passenger": GREEN_PASSENGER, "green-liss/heavy": GREEN_HEAVY, "green-liss/light": GREEN_LIGHT, "violet-liss/great": VIOLET_GREAT, "violet-liss/police": VIOLET_POLICE, "violet-liss/trader": VIOLET_TRADER, "violet-liss/passenger": VIOLET_PASSENGER, "violet-liss/heavy": VIOLET_HEAVY, "violet-liss/light": VIOLET_LIGHT });
export const isShip = (key) => Boolean(SHIPS[key]);
// (The pieces that fly off one are made the same way: wreck.js.)
const ALL = { ...SHIPS, ...PIECES };
/** A ship or a piece of one: shaped from the clay. */
export const isClay = (key) => Boolean(ALL[key]);
// How fine each of its three shapes is, and how many points of the picture it is long at least to be drawn so.
export const FINE = Object.freeze([[1, 420], [0.4, 90], [0.11, 0]]);
const kept = new Map();
// (How much stands close round each point is worked out for something some 400 metres long, and every ship is taken as that large for it.)
const shaded = (net, long) => { const at = net.attributes.position.array, k = 420 / long; for (let n = 0; n < at.length; n += 1) at[n] *= k; net.boundingBox = null; shadeIn(net, 4.4); for (let n = 0; n < at.length; n += 1) at[n] /= k; net.boundingBox = null; return net; };
const grained = (net, k = 1) => { const on = net.attributes.stuff.array; for (let n = 0; n < on.length; n += 4) if (on[n] === HULL.plate || on[n] === HULL.edge || on[n] === HULL.stone || on[n] === HULL.pearl) { on[n + 1] *= k; on[n + 2] *= k; } return net; };

const netOf = (key, n) => { const list = kept.get(key) || []; kept.set(key, list); return (list[n] ||= grained(shaded(ALL[key].shape(createShipClay(FINE[n][0])).done(), ALL[key].long), ALL[key].grain)); };
export const shipNow = (key) => ({ ...ALL[key], nets: FINE.map((_, n) => netOf(key, n)) });
export const shipsReady = async (keys) => { for (const key of keys) if (isClay(key)) for (let n = 0; n < FINE.length; n += 1) { netOf(key, n); await new Promise((done) => { setTimeout(done); }); } };
