/*! Open Historia — made worlds, crowds: reads a people's light doubles © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The file comes from scripts/space-age/crowd (bake.mjs, pack.mjs): for each somebody a shape in four finenesses and one small picture, and what every bone does in every clip.
import { BufferAttribute, BufferGeometry, DataTexture, DataUtils, HalfFloatType, InterleavedBuffer, InterleavedBufferAttribute, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, SRGBColorSpace, Texture } from "three";

/** What the bones do as a picture, a row for each moment and three dots for each bone: the graphics card reads it there, for as many people as one likes. */
export const movesIn = (data, { bones, many, at }) => {
  const from = new Int16Array(data, at, many * bones * 7), wide = bones * 3, out = new Uint16Array(wide * many * 4), half = DataUtils.toHalfFloat;
  for (let n = 0; n < many * bones; n += 1) {
    const o = n * 7, l = Math.hypot(from[o], from[o + 1], from[o + 2], from[o + 3]) || 1, x = from[o] / l, y = from[o + 1] / l, z = from[o + 2] / l, w = from[o + 3] / l, t = n * 12;
    out[t] = half(1 - 2 * (y * y + z * z)); out[t + 1] = half(2 * (x * y - z * w)); out[t + 2] = half(2 * (x * z + y * w)); out[t + 3] = half(from[o + 4] / 4096);
    out[t + 4] = half(2 * (x * y + z * w)); out[t + 5] = half(1 - 2 * (x * x + z * z)); out[t + 6] = half(2 * (y * z - x * w)); out[t + 7] = half(from[o + 5] / 4096);
    out[t + 8] = half(2 * (x * z - y * w)); out[t + 9] = half(2 * (y * z + x * w)); out[t + 10] = half(1 - 2 * (x * x + y * y)); out[t + 11] = half(from[o + 6] / 4096);
  }
  // (Between two moments the card mixes by itself; between two bones never, since each is read in its middle.)
  const picture = new DataTexture(out, wide, many, RGBAFormat, HalfFloatType); picture.magFilter = picture.minFilter = LinearFilter; picture.generateMipmaps = false; picture.needsUpdate = true; return picture;
};
const shapeIn = (data, { many, at, count, order }) => { const g = new BufferGeometry(), b = new InterleavedBuffer(new Int16Array(data, at, many * 14), 14), bytes = new InterleavedBuffer(new Uint8Array(data, at, many * 28), 28), signed = new InterleavedBuffer(new Int8Array(data, at, many * 28), 28), words = new InterleavedBuffer(new Uint16Array(data, at, many * 14), 14); g.setAttribute("position", new InterleavedBufferAttribute(b, 3, 0)); g.setAttribute("heady", new InterleavedBufferAttribute(b, 1, 3)); g.setAttribute("normal", new InterleavedBufferAttribute(signed, 3, 8, true)); g.setAttribute("onto", new InterleavedBufferAttribute(words, 2, 6, true)); g.setAttribute("dyed", new InterleavedBufferAttribute(bytes, 4, 16, true)); g.setAttribute("bone", new InterleavedBufferAttribute(bytes, 4, 20)); g.setAttribute("much", new InterleavedBufferAttribute(bytes, 4, 24, true)); g.setIndex(new BufferAttribute(new Uint16Array(data, order, count), 1)); return g; };

const unpacked = async (file) => { const [a, b] = new Uint8Array(file, 0, 2); return a === 0x1f && b === 0x8b ? new Response(new Blob([file]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer() : file; }, headIn = (data) => { const long = new DataView(data).getUint32(0, true); return [JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, long))), 4 + long]; };
/** Only who is in it, in the same order: [{ name, kind, nth, drawn, … }]. */
export const whoIn = async (file) => headIn(await unpacked(file))[0].looks;

/** Settles with { moves: { name: { picture, bones, many, clips, neck, chest, hand, wrist } }, looks: [{ name, kind, nth, drawn, tall, top, moves, sheet, levels }], dispose }. `file`: as it lies there, packed by gzip or not. */
export const readPack = async (file) => {
  const data = await unpacked(file); /* (Packed they are little more than half as long.) */
  const [head, from] = headIn(data), body = data.slice(from), moves = {}, held = [];
  for (const [name, one] of Object.entries(head.moves)) { const picture = movesIn(body, one); held.push(picture); moves[name] = { ...one, name, picture, wide: one.bones * 3, turns: new Int16Array(body, one.at, one.many * one.bones * 7) }; }
  const looks = await Promise.all(head.looks.map(async (one) => {
    const image = await createImageBitmap(new Blob([new Uint8Array(body, one.picture.at, one.picture.long)], { type: "image/webp" })), sheet = new Texture(image); sheet.colorSpace = SRGBColorSpace; sheet.flipY = false; sheet.generateMipmaps = true; sheet.minFilter = LinearMipmapLinearFilter; sheet.magFilter = LinearFilter; sheet.anisotropy = 4; sheet.needsUpdate = true; const levels = one.levels.map((level) => shapeIn(body, level)); held.push(sheet, ...levels); return { ...one, moves: moves[one.moves], sheet, levels };
  }));
  return { moves, looks, dispose() { for (const it of held) it.dispose(); } };
};
