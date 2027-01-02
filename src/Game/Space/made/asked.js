/*! Open Historia — made worlds: what is asked for piece by piece, in a worker or, where there is none, in the page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { skinOf } from "../globes.js";
import { breakNumbers } from "./breaks/breakAsked.js";
import { plainerRoom } from "./inside/plainRoom.js";
import { createLand } from "./land.js";
import { allShapes, shapeNumbers } from "./shapeAsked.js";
import { foundIn, townIn, wildIn } from "./spread.js";
import { cutOf } from "./street/plainer.js";
import { tileOf } from "./tile.js";

/** ask: ["tile", x, z, size] a square of land, ["wild", net, i, j, size] what grows in a square, ["town", i, j] a town, ["city", i, j] a square of a huge city, ["skin", name, w, h, from, many] rows of the picture of a world in the sky, ["street", file] a street's file (street/unpack.js), put back and cut, ["room", …] the plainer orders of a part of a room (inside/plainRoom.js), ["shape", name] a shape of its kit (shapeAsked.js), ["break", how] a thing broken into pieces (breaks/breakAsked.js). */
export const answer = (say) => {
  const land = createLand(say), nets = {}; let shapes = null; say.grows.forEach((one, id) => { (nets[one.net] ||= []).push({ ...one, id }); });
  return ([what, ...how]) => { if (what === "tile") return tileOf(land, ...how); if (what === "wild") return { rows: wildIn(land, nets[how[0]] || [], how[1], how[2], how[3]) }; if (what === "street") return cutOf(how[0]); if (what === "room") return plainerRoom(...how); if (what === "skin") { const [name, w, h, from, many] = how, data = new Uint8ClampedArray(w * h * 3); skinOf(name, { w, h, given: { data }, row: from, end: from + many }); return { rows: { data: data.slice(from * w * 3, (from + many) * w * 3) } }; } if (what === "shape") return { rows: shapeNumbers((shapes ||= allShapes(say)), how[0]) }; if (what === "break") return breakNumbers((shapes ||= allShapes(say)), how[0]); if (what === "city") return { rows: land.city.rowsIn(...how) }; if (what === "finds") return { rows: foundIn(land) }; const [i, j] = how, town = land.towns.near(i * say.towns.every, j * say.towns.every, say.towns.every * 0.4).find((one) => one.i === i && one.j === j); return { rows: town ? townIn(land, town) : {} }; };
};
/** Asks one of `many` workers, the least busy first. `first`: how soon it is wanted (the smaller the sooner); it may change while it waits. */
export const createAsker = (say, { many = 2, worker = null } = {}) => {
  const hands = [], waits = [], open = new Map(); let next = 1, gone = false, own = null;
  const give = () => { while (waits.length && !gone) { const free = hands.find((one) => one.busy < 2); if (!free) return; let best = 0; for (let n = 1; n < waits.length; n += 1) if (waits[n].first < waits[best].first) best = n; const [it] = waits.splice(best, 1); if (it.left?.()) { it.done(null); continue; } free.busy += 1; open.set(it.id, { ...it, free }); free.hand.postMessage({ id: it.id, ask: it.ask }); } };
  const alone = () => { own ||= answer(say); const turn = () => { if (gone || !waits.length) return; waits.sort((a, b) => a.first - b.first); const it = waits.shift(); it.done(it.left?.() ? null : own(it.ask)); setTimeout(turn, 0); }; setTimeout(turn, 0); };
  if (worker) for (let n = 0; n < many; n += 1) { const hand = worker(), one = { hand, busy: 0 }; hand.postMessage({ say }); hand.onmessage = ({ data }) => { const it = open.get(data.id); open.delete(data.id); one.busy -= 1; it?.done(data.out); give(); }; hands.push(one); }
  return { ask: (ask, first, left) => new Promise((done) => { waits.push({ id: next, ask, first, left, done }); next += 1; if (hands.length) give(); else alone(); }), get waiting() { return waits.length + open.size; }, dispose() { gone = true; for (const one of hands) one.hand.terminate(); } };
};
