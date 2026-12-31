/*! Open Historia — made worlds: things that bring the light of their own lamps with them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The dusk street's shell shops, planters and boats as shapes like all others (kit.js), for any place of a city. scripts/space-age/made-worlds/street/pieces.py works out, for each point of a thing that stands alone, how much light its own lamps
// send there and how open it lies to all around; packPieces.mjs makes one file of them. While drawing, the first is added when lamps burn, the second dims what sky, sun and city send (look.js, `vLit`): so they hold by day, at dusk and by night, and cost
// neither a lamp nor a call of their own. A world has them by `laid: "folder/pieces.bin"`; then `put("shellfood", x, z, turn)` puts one down. The opening of a shop looks to +z.
import { BufferAttribute, BufferGeometry } from "three";
import { OF } from "../net.js";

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
/** The shapes of an unpacked file, as kit.js has its own: { name: [make, far, casts, block] }. `make(fine)`: 1, 0.5, 0.22 and 0.1 are its four finenesses. */
export const thingsOf = (file) => { const bytes = new Uint8Array(file), long = new DataView(file).getUint32(0, true), start = 4 + long, all = JSON.parse(new TextDecoder().decode(bytes.subarray(4, start))); return Object.fromEntries(all.map(({ name, far, casts, stops, finenesses }) => [name, [(fine) => shape(bytes, start, finenesses[fine > 0.7 ? 0 : fine > 0.35 ? 1 : fine > 0.15 ? 2 : 3]), far, casts, stops.length ? stops : 0]])); };
export const loadLaid = async (url) => { const got = await fetch(url); if (!got.ok) throw new Error(`${url}: ${got.status}`); return thingsOf(await new Response(got.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()); };
