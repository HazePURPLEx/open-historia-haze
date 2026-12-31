/*! Open Historia — made worlds: the shapes of the portal and the works of the Liss, made ready for the flight and the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each in four finenesses, made once for each world and kept, with a breath between any two so that nothing stands still meanwhile.
import { BufferAttribute } from "three";
import { shipShapes } from "../kitShips.js";
import { OF } from "../net.js";
import { buoyShape, gardenShape, pierShape, ringShape, shellShape, spireShape, STUFF } from "../portal/shapes.js";
import { opens } from "./draw.js";
import { bellShape, berthShape, domeShape, lensShape, mirrorShape, paneShape, spineShape, townShape, wayShape } from "./works.js";

/** How fine, and up to how far off, in widths of the thing. */
export const FINE = Object.freeze([[0.6, 1.3], [0.3, 4], [0.15, 11], [0.07, Infinity]]);
/** One piece of a covered way: so long, in kilometres. */
export const PIECE = 0.24;
const HERE = { [OF.shell]: STUFF.pearl, [OF.plain]: STUFF.pearl, [OF.metal]: STUFF.gold, [OF.glass]: STUFF.glass, [OF.lamp]: STUFF.garden, [OF.leaf]: STUFF.garden, [OF.hull]: STUFF.hull }, METRE = 0.001;
/** A ship of theirs in the stuffs of these works, in kilometres. */
const shipOf = (key, fine) => { const g = shipShapes()[key][0](fine).clone(), stuff = g.attributes.stuff.array, dye = g.attributes.dye.array, p = g.attributes.position.array, many = stuff.length / 4, tint = new Float32Array(many * 3), what = new Float32Array(many * 4), cream = [0.86, 0.79, 0.65];
  for (let n = 0; n < many; n += 1) { const c = [0, 1, 2].map((k) => (dye[n * 3 + k] / 255) ** 1.6), kind = stuff[n * 4], plate = kind === OF.hull || kind === OF.shell || kind === OF.plain, dark = Math.max(...c) < 0.12; tint.set(kind === OF.metal ? [0.71, 0.38, 0.06] : plate ? c.map((v, k) => (dark ? v * 0.5 + cream[k] * 0.42 : v * 0.35 + cream[k] * 0.6)) : c, n * 3); what.set([kind === OF.light ? (c[0] > c[2] ? STUFF.warm : STUFF.light) : HERE[kind] ?? STUFF.pearl, p[n * 3 + 2] * 1.7, p[n * 3] * 1.3 + p[n * 3 + 1] * 1.9, 0], n * 4); }
  g.setAttribute("tint", new BufferAttribute(tint, 3)); g.setAttribute("what", new BufferAttribute(what, 4)); for (const name of ["dye", "stuff", "laid"]) g.deleteAttribute(name); g.setAttribute("position", new BufferAttribute(new Float32Array(p).map((v) => v * METRE), 3)); return g; };
const clear = (g) => { const what = g.attributes.what.array; for (let n = 0; n < what.length; n += 4) what[n] = 9; return g; };

const OF_WORLD = {
  mirrors: { mirror: mirrorShape, lens: lensShape },
  yard: { spine: spineShape, berth: berthShape, great: (fine) => shipOf("great", fine) },
  portal: { ring: ringShape, spire0: (fine) => spireShape(0, fine), spire1: (fine) => spireShape(1, fine), spire2: (fine) => spireShape(2, fine), garden: gardenShape, pier: pierShape, buoy: buoyShape, shell: (fine) => opens((k) => shellShape(k, fine)), low: (fine) => opens((k) => shellShape(k, fine * 0.7, true)) },
  towns: { dome: domeShape, town0: (fine) => townShape(1, fine), town1: (fine) => townShape(2, fine), way: (fine) => wayShape(PIECE, fine), pane: (fine) => clear(paneShape(fine)) },
  bells: { bell: bellShape },
}, made = new Map(), breath = () => new Promise((done) => { setTimeout(done); });
/** Everything one world needs: { name: [[shape, up to how far]] }. */
export const shapesOf = (key) => { if (!made.has(key)) made.set(key, (async () => { const all = {}; for (const [name, make] of Object.entries(OF_WORLD[key])) { all[name] = []; for (const [fine, far] of FINE) { all[name].push([make(fine), far]); await breath(); } } return all; })().catch((error) => { made.delete(key); throw error; })); return made.get(key); };
