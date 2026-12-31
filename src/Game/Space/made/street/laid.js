/*! Open Historia — made worlds: things that bring the light of their own lamps with them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The dusk street's shell shops, planters and boats as shapes like all others (kit.js), for any place of a city. scripts/space-age/made-worlds/street/pieces.py works out, for each point of a thing that stands alone, how much light its own lamps
// send there and how open it lies to all around; packPieces.mjs makes one file of them. While drawing, the first is added when lamps burn, the second dims what sky, sun and city send (look.js, `vLit`): so they hold by day, at dusk and by night, and cost
// neither a lamp nor a call of their own. They belong to the kit of the Liss; a world that uses them says where the file is: `laid: "folder/pieces.bin"`; then `put("shellfood", x, z, turn)` puts one down. The opening of a shop looks to +z.
import { BufferAttribute, BufferGeometry } from "three";
import { OF } from "../net.js";
import { wall } from "../solids.js";

/** Number after number as the step from the one before, column by column: that packs to half. Two bytes: first all low ones, then all high ones. */
export const stepped = (list, each) => { const n = list.length / each, wide = list.BYTES_PER_ELEMENT, out = new Uint8Array(list.length * wide); for (let k = 0; k < each; k += 1) for (let i = 0, was = 0; i < n; i += 1) { const now = list[i * each + k], d = now - was; was = now; out[k * n + i] = d; if (wide === 2) out[list.length + k * n + i] = d >> 8; } return out; };
const back = (bytes, at, Type, n, each) => { const out = new Type(n * each), high = at + n * each; for (let k = 0; k < each; k += 1) for (let i = 0, now = 0; i < n; i += 1) { const o = k * n + i; now += Type === Uint16Array ? bytes[at + o] | (bytes[high + o] << 8) : bytes[at + o]; out[i * each + k] = now; } return out; };
/** What street.js calls clay, gold, light, leaves, glass, shells and steel, and what look.js draws them as. */
const AS = [OF.plain, OF.metal, OF.light, OF.leaf, OF.glass, OF.plain, OF.plain, OF.plain, OF.metal, OF.plain], LEAF = 3, GLOW = 2, GLASS = 4;
const shape = (bytes, start, { at, points, corners, low, size }) => {
  const from = start + at, place = back(bytes, from, Uint16Array, points, 3), rest = back(bytes, from + points * 6, Uint8Array, points, 16), index = back(bytes, from + points * 22, Uint16Array, corners, 1), g = new BufferGeometry(), pos = new Float32Array(points * 3), nor = new Int8Array(points * 3), dye = new Uint8Array(points * 3), stuff = new Float32Array(points * 4), laid = new Float32Array(points * 4), skin = new Float32Array(points * 2);
  for (let n = 0; n < points; n += 1) {
    const o = n * 16, kind = rest[o + 3], s = (rest[o + 11] / 255) * 4; for (let c = 0; c < 3; c += 1) { pos[n * 3 + c] = low[c] + (place[n * 3 + c] / 65535) * size[c]; nor[n * 3 + c] = (rest[o + c] << 24) >> 24; dye[n * 3 + c] = rest[o + 4 + c]; laid[n * 4 + c] = kind === GLOW ? 0 : ((rest[o + 8 + c] / 255) * s) ** 2; }
    laid[n * 4 + 3] = kind === GLOW ? 0 : rest[o + 12] / 255; stuff[n * 4] = AS[kind]; stuff[n * 4 + 2] = kind === GLASS ? 8 : 0; stuff[n * 4 + 3] = kind === LEAF ? (rest[o + 7] / 255) * 0.25 : 0; skin[n * 2] = kind === GLOW ? -1 : -2;   /* (Under -1.5: `laid` is light.) */
  }
  g.setAttribute("position", new BufferAttribute(pos, 3)); g.setAttribute("normal", new BufferAttribute(nor, 3, true)); g.setAttribute("dye", new BufferAttribute(dye, 3, true)); g.setAttribute("stuff", new BufferAttribute(stuff, 4)); g.setAttribute("laid", new BufferAttribute(laid, 4)); g.setAttribute("skin", new BufferAttribute(skin, 2)); g.setIndex(new BufferAttribute(index, 1)); return g;
};
// What there is: how far each of its finenesses is seen (metres), (up to 700: the water doesn't show it), whether it throws a shadow, and what of it is solid (stops.js).
const ring = (many, at, r) => Array.from({ length: many }, (_, k) => [...at(k / (many - 1)), r]), SHOP = [...ring(9, (k) => { const a = (k - 0.5) * 1.76; return [Math.sin(a) * 1.49, 0.13 - (1 - Math.cos(a)) * 1.49]; }, 0.54), wall(-1.75, -2.4, 1.75, -1.4), wall(-2.05, -1.9, -1.45, -0.15), wall(1.45, -1.9, 2.05, -0.15)], shop = [[11, 34, 120, 900], true, SHOP], strip = [[11, 32, 120, 700], true, [wall(-3.05, -2, 3.05, 2)]];
/** Shell shops (their opening looks to +z), four metres of a planted bed six metres wide and what shuts it, a planter, a boat (its keel lies in the water). */
export const LAID = Object.freeze({ shelljewels: shop, shellfood: shop, shellvases: shop, strip0: strip, strip1: strip, strip2: strip, stripend: [[12, 40, 160, 700], true, [wall(-3.05, -0.22, 3.05, 0.22)]], planter: [[14, 40, 130, 500], true, [wall(-0.72, -1.2, 0.72, 1.2)]], boat: [[18, 60, 220, 1200], true, 0] });
// The file, once it is there: { bytes, start, things }.
let file = null; const none = () => { const g = new BufferGeometry(); for (const [name, size, Type] of [["position", 3, Float32Array], ["normal", 3, Int8Array], ["dye", 3, Uint8Array], ["stuff", 4, Float32Array], ["laid", 4, Float32Array], ["skin", 2, Float32Array]]) g.setAttribute(name, new BufferAttribute(new Type(size), size, name === "normal" || name === "dye")); g.setIndex(new BufferAttribute(new Uint16Array(3), 1)); return g; };
export const openLaid = (got) => { const bytes = new Uint8Array(got), long = new DataView(got).getUint32(0, true), start = 4 + long; file = { bytes, start, things: new Map(JSON.parse(new TextDecoder().decode(bytes.subarray(4, start))).map((one) => [one.name, one.finenesses])) }; return file; };
/** Whether they can be drawn yet. */
export const laidThere = () => Boolean(file);
export const loadLaid = async (url) => { if (file) return; const got = await fetch(url); if (!got.ok) throw new Error(`${url}: ${got.status}`); openLaid(await new Response(got.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()); };
/** As shapes of a kit: { name: [make, far, casts, block] }. `make(fine)`: 1, 0.5, 0.22 and 0.1 are their four finenesses. */
export const laidShapes = () => Object.fromEntries(Object.entries(LAID).map(([name, [far, casts, block]]) => [name, [(fine) => { const all = file?.things.get(name); return all ? shape(file.bytes, file.start, all[fine > 0.7 ? 0 : fine > 0.35 ? 1 : fine > 0.15 ? 2 : 3]) : none(); }, far, casts, block]]));
