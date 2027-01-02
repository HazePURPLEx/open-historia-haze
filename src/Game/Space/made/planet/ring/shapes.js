/*! Open Historia — every shape there is at the Liss' ring © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Made once, beside the page where that is possible (shapesWorker.js): all of them together take seconds, in pieces of up to half a second, and he flies meanwhile.
import { BufferAttribute, BufferGeometry } from "three";
import { shipShapes } from "../../kitShips.js";
import { shadeIn } from "./clay.js";
import { SHAPES } from "./defences.js";
import { PIECES_OF, pieceOf } from "./kit.js";
import { FINE, parted } from "./many.js";

export const LOOKS = { ferry: 9, carrier: 16, great: 60 };
/** Each of them in each fineness, one after the other: [its name, which fineness, what parted() gives]. */
export const allShapes = function* () {
  const ships = shipShapes(), rows = [...PIECES_OF.map((kind) => [kind, (fine) => pieceOf(kind, fine)]), ...Object.keys(LOOKS).map((key) => [key, (fine) => shadeIn(ships[key][0](fine), key === "great" ? 5 : 1.6)]), ...Object.entries(SHAPES)];
  for (const [name, make] of rows) for (let n = 0; n < FINE.length; n += 1) yield [name, n, parted(make(FINE[n][0]))];
};
// (Its two parts stand on the same points.)
/** What a shape is, as numbers that can be sent, and the shape again from those. */
export const packed = (parts) => ({ points: Object.entries((parts[0] || parts[1]).attributes).map(([name, { array, itemSize, normalized }]) => [name, array, itemSize, normalized]), lists: parts.map((part) => part && part.index.array) });
export const unpacked = ({ points, lists }) => { const own = points.map(([name, ...how]) => [name, new BufferAttribute(...how)]); return lists.map((list) => { if (!list) return null; const one = new BufferGeometry(); for (const [name, points_] of own) one.setAttribute(name, points_); one.setIndex(new BufferAttribute(list, 1)); return one; }); };

const inPage = async (all) => { for (const [name, n, parts] of allShapes()) { (all[name] ||= [])[n] = parts; await new Promise((done) => { setTimeout(done); }); } return all; };
const beside = (all) => new Promise((done, fails) => {
  const worker = new Worker(new URL("./shapesWorker.js", import.meta.url), { type: "module" }), ends = (how, what) => { worker.terminate(); how(what); };
  worker.onerror = (error) => { error.preventDefault?.(); ends(fails, error); }; worker.onmessage = ({ data }) => { if (!data) { ends(done, all); return; } (all[data.name] ||= [])[data.n] = unpacked(data.shape); };
});
export const makeShapes = () => (typeof Worker === "undefined" ? inPage({}) : beside({}).catch((error) => { console.warn("[ring] its shapes are made in the page", error?.message || error); return inPage({}); }));
