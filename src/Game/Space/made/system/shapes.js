/*! Open Historia — made worlds: the shapes of the portal and the works of the Liss, made ready for the flight and the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each in four finenesses, made once for each world and kept, with a breath between any two so that nothing stands still meanwhile.
import { BufferAttribute, BufferGeometry } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { shipShapes } from "../kitShips.js";
import { OF } from "../net.js";
import { hash } from "../noise.js";
import { buoyShape, clay, gardenShape, pierShape, ringShape, shellShape, spireShape, STUFF } from "../portal/shapes.js";
import { opens } from "./draw.js";
import { bellShape, bellSpeck, berthShape, domeShape, domeSpeck, lensShape, mirrorShape, paneShape, spineShape, townShape, townSpeck, wayShape } from "./works.js";

/** How fine, and up to how far off, in widths of the thing. */
export const FINE = Object.freeze([[0.6, 1.3], [0.3, 4], [0.15, 11], [0.07, Infinity]]);
/** Of what there are hundreds of: beyond the last only its outline is left (0). */
const MANY = [[0.6, 1.2], [0.3, 3], [0.15, 8], [0.07, 20], [0, Infinity]], CROWDS = new Set(["dome", "town0", "town1", "pane", "bell"]);
/** One piece of a covered way: so long, in kilometres. */
export const PIECE = 0.24;
const HERE = { [OF.shell]: STUFF.pearl, [OF.plain]: STUFF.pearl, [OF.metal]: STUFF.gold, [OF.glass]: STUFF.glass, [OF.lamp]: STUFF.garden, [OF.leaf]: STUFF.garden, [OF.hull]: STUFF.hull }, METRE = 0.001;
/** A ship of theirs in the stuffs of these works, in kilometres. */
const shipOf = (key, fine) => { const g = shipShapes()[key][0](fine).clone(), stuff = g.attributes.stuff.array, dye = g.attributes.dye.array, p = g.attributes.position.array, many = stuff.length / 4, tint = new Float32Array(many * 3), what = new Float32Array(many * 4), cream = [0.86, 0.79, 0.65];
  for (let n = 0; n < many; n += 1) { const c = [0, 1, 2].map((k) => (dye[n * 3 + k] / 255) ** 1.6), kind = stuff[n * 4], plate = kind === OF.hull || kind === OF.shell || kind === OF.plain, dark = Math.max(...c) < 0.12; tint.set(kind === OF.metal ? [0.71, 0.38, 0.06] : plate ? c.map((v, k) => (dark ? v * 0.5 + cream[k] * 0.42 : v * 0.35 + cream[k] * 0.6)) : c, n * 3); what.set([kind === OF.light ? (c[0] > c[2] ? STUFF.warm : STUFF.light) : HERE[kind] ?? STUFF.pearl, p[n * 3 + 2] * 1.7, p[n * 3] * 1.3 + p[n * 3 + 1] * 1.9, 0], n * 4); }
  g.setAttribute("tint", new BufferAttribute(tint, 3)); g.setAttribute("what", new BufferAttribute(what, 4)); for (const name of ["dye", "stuff", "laid"]) g.deleteAttribute(name); g.setAttribute("position", new BufferAttribute(new Float32Array(p).map((v) => v * METRE), 3)); return g; };
/** The same ship half built: her stern has its plates, her bow is still ribs. As kitShips.js shapes her hull. */
const halfBuilt = (fine) => {
  const g = shipOf("great", fine), p = g.attributes.position.array, from = g.index.array, kept = [], L = 0.42, CUT = 0.50; for (let k = 0; k < from.length; k += 3) { const at = [0, 1, 2].map((q) => (p[from[k] * 3 + q] + p[from[k + 1] * 3 + q] + p[from[k + 2] * 3 + q]) / 3), v = at[2] / L + 0.5; if (v > CUT + 0.05 * hash(Math.floor(at[0] * 260), Math.floor(at[1] * 260), 3) - 0.03 * Math.abs(at[0]) / 0.03) kept.push(from[k], from[k + 1], from[k + 2]); } g.setIndex(kept);
  const n = clay(fine), line = (v) => 6 * Math.sin(Math.PI * v) - 16 * (1 - v) ** 3, W = (v) => 34 * Math.sin(Math.PI * Math.min(1, 0.012 + v * 0.80)) ** 0.95 + 0.4, hull = (a, v) => { const c = Math.cos(a), s = Math.sin(a), w = W(v), y = (s > 0 ? w * 0.40 + 0.3 : w * 0.62 + 0.4) * Math.sign(s) * Math.abs(s) ** 0.93; return [Math.sign(c) * Math.abs(c) ** 0.93 * w * METRE, (line(v) + y) * METRE, (v - 0.5) * L]; };
  for (let k = 0; k < 15; k += 1) n.rope((v) => hull(v * Math.PI * 2, 0.035 + k * 0.034), k % 3 ? 0.0011 : 0.0017, 30, k % 3 ? STUFF.pearl : STUFF.gold, k % 3 ? "#efe6d4" : "#dba645", { sides: 5 }); for (const a of [0, Math.PI, 0.7, Math.PI - 0.7, -0.75, Math.PI + 0.75, -Math.PI / 2, Math.PI / 2]) n.rope((v) => hull(a, 0.01 + v * 0.53), 0.0015, 24, STUFF.pearl, "#efe6d4", { sides: 5 }); for (const y of [-6, 3]) n.sheet((u, v) => [(u - 0.5) * 1.5 * W(0.06 + v * 0.44) * METRE, (line(0.06 + v * 0.44) + y) * METRE, (0.06 + v * 0.44 - 0.5) * L], 2, 14, STUFF.hull, "#b9b3a4", { flip: true });
  return [n.done(), g];
};
const both = ([a, b]) => mergeGeometries([a, b].map((one) => { const g = new BufferGeometry(); for (const name of ["position", "normal", "tint", "what"]) g.setAttribute(name, new BufferAttribute(new Float32Array(one.attributes[name].array), one.attributes[name].itemSize)); g.setIndex([...one.index.array]); return g; }));
const clear = (g) => { const what = g.attributes.what.array; for (let n = 0; n < what.length; n += 4) what[n] = 9; return g; };

const OF_WORLD = {
  mirrors: { mirror: mirrorShape, lens: lensShape },
  yard: { spine: spineShape, berth: berthShape, bare: (fine) => berthShape(fine, false), great: (fine) => shipOf("great", fine), half: (fine) => both(halfBuilt(fine)) },
  portal: { ring: ringShape, spire0: (fine) => spireShape(0, fine), spire1: (fine) => spireShape(1, fine), spire2: (fine) => spireShape(2, fine), garden: gardenShape, pier: pierShape, buoy: buoyShape, shell: (fine) => opens((k) => shellShape(k, fine)), low: (fine) => opens((k) => shellShape(k, fine * 0.7, true)) },
  towns: { dome: (fine) => (fine ? domeShape(fine) : domeSpeck()), town0: (fine) => (fine ? townShape(1, fine) : townSpeck(1)), town1: (fine) => (fine ? townShape(2, fine) : townSpeck(2)), way: (fine) => wayShape(PIECE, fine), pane: (fine) => clear(paneShape(fine || 0.07)) },
  bells: { bell: (fine) => (fine ? bellShape(fine) : bellSpeck()) },
}, made = new Map(), breath = () => new Promise((done) => { setTimeout(done); });
/** Everything one world needs: { name: [[shape, up to how far]] }. */
export const shapesOf = (key) => { if (!made.has(key)) made.set(key, (async () => { const all = {}; for (const [name, make] of Object.entries(OF_WORLD[key])) { all[name] = []; for (const [fine, far] of CROWDS.has(name) ? MANY : FINE) { all[name].push([make(fine), far]); await breath(); } } return all; })().catch((error) => { made.delete(key); throw error; })); return made.get(key); };
