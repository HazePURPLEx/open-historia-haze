/*! Open Historia — packs free models of barrels, crates, tools and bottles into one light set © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// All of them from Poly Haven, CC0; who made each: docs/integration/space-age/next/hideout.md. Gives public/space-age/parts/goods.bin and its three pictures, read by src/Game/Space/parts/parts.js as every other set:
// in metres, the middle of a piece's foot at 0. Only run again for other models:   npm i --no-save meshoptimizer && node scripts/space-age/parts/goods.mjs <folder of .glb files>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MeshoptSimplifier } from "meshoptimizer";
import sharp from "sharp";
import { Matrix3, Matrix4, Quaternion, Vector3 } from "three";

const from = process.argv[2], out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../public/space-age/parts"), CELL = 512, ACROSS = 6, EDGE = 5;
// [file, what its piece is called, triangles at most, the colour of its glass, which its picture leaves clear]; an array of names: its loose things, each a piece of its own.
const LIST = [["Barrel_01", "barrel-red", 700], ["barrel_03", "drum", 700], ["Barrel_02", "barrel-blue", 700], ["barrel_stove", "stove", 1500], ["wooden_crate_01", "box-wood", 900], ["wooden_crate_02", "box-long", 900], ["wooden_military_crate", "box-arms", 1500], ["ammo_box", "ammo", 700], ["plastic_crate_02", "basket", 1500], ["metal_jerrycan_green", "can", 900], ["propane_tank", "gas", 900], ["wine_barrel_01", "cask", 6000], ["treasure_chest", "chest", 2600], ["worn_metal_rack", "rack", 1200], ["tool_cart", "cart", 2600], ["wooden_table_02", "table", 200], ["folding_wooden_stool", "stool-fold", 1100], ["metal_toolbox", "toolbox", 1600], ["metal_stool_01", "stool", 1500], ["old_gas_mask", "mask", 2200], ["hand_truck", "truck", 2200], ["trashbag", "bag", 900], ["round_wooden_table_02", "table-round", 900], ["portable_welding_cart", "welder", 3000], ["old_military_compressor", "compressor", 3000], ["boombox", "music", 1500], ["long_life_food", ["food-1", "food-2", "food-3", "food-4"], 500], ["brass_goblets", ["goblet-1", "goblet-2", "goblet-3"], 700], ["wine_bottles_01", ["bottle-1", "bottle-2", "bottle-3", "bottle-4"], 700, [0.13, 0.2, 0.1]]];
await MeshoptSimplifier.ready;

const cells = [], parts = [], blocks = []; let long = 0; const put = (array) => { const bytes = Buffer.from(array.buffer, array.byteOffset, array.byteLength), pad = Buffer.alloc((4 - (bytes.length % 4)) % 4), at = long; blocks.push(bytes, pad); long += bytes.length + pad.length; return at; };
for (const [name, called, most, glass = null] of LIST) {
  const file = fs.readFileSync(path.join(from, `${name}.glb`)), head = file.readUInt32LE(12), json = JSON.parse(file.subarray(20, 20 + head)), body = 20 + head + 8;
  const viewOf = (n) => { const { byteOffset = 0, byteLength } = json.bufferViews[n]; return file.subarray(body + byteOffset, body + byteOffset + byteLength); };
  const arrayOf = (n) => { const { bufferView, byteOffset = 0, count, type, componentType } = json.accessors[n], Kind = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[componentType], wide = { SCALAR: 1, VEC2: 2, VEC3: 3 }[type], view = json.bufferViews[bufferView], step = view.byteStride || wide * Kind.BYTES_PER_ELEMENT, bytes = viewOf(bufferView), all = new Kind(count * wide); for (let k = 0; k < count; k += 1) for (let q = 0; q < wide; q += 1) { const at = byteOffset + k * step + q * Kind.BYTES_PER_ELEMENT; all[k * wide + q] = Kind === Float32Array ? bytes.readFloatLE(at) : Kind === Uint32Array ? bytes.readUInt32LE(at) : Kind === Uint16Array ? bytes.readUInt16LE(at) : bytes[at]; } return all; };
  // One square of the picture for each paint it has; one that is only a colour takes a square of that.
  const pictureOf = (one) => { if (!one) return null; return viewOf(json.images[imageOf(one)].bufferView); }, imageOf = (one) => { const { source, extensions } = json.textures[one.index]; return extensions?.EXT_texture_webp?.source ?? source; }, had = new Map();
  const cellOf = (material) => { const m = json.materials[material] || {}, p = m.pbrMetallicRoughness || {}, key = p.baseColorTexture ? `t${imageOf(p.baseColorTexture)}` : `c${p.baseColorFactor}`; if (!had.has(key)) { had.set(key, cells.length); cells.push({ skin: pictureOf(p.baseColorTexture), rough: pictureOf(p.metallicRoughnessTexture), bumps: pictureOf(m.normalTexture), glass, tint: p.baseColorFactor || [0.5, 0.5, 0.5], how: [p.roughnessFactor ?? 0.6, p.metallicFactor ?? 0] }); } return had.get(key); };
  const pieces = []; const walk = (n, above) => { const { translation = [0, 0, 0], rotation = [0, 0, 0, 1], scale = [1, 1, 1], matrix, mesh, children = [] } = json.nodes[n], m = above.clone().multiply(matrix ? new Matrix4().fromArray(matrix) : new Matrix4().compose(new Vector3(...translation), new Quaternion(...rotation), new Vector3(...scale))); if (mesh !== undefined) pieces.push({ m, mesh }); for (const one of children) walk(one, m); };
  for (const n of json.scenes[json.scene || 0].nodes) walk(n, new Matrix4());
  const groups = Array.isArray(called) ? called.map((title, k) => [title, [pieces[k]]]) : [[called, pieces]];
  for (const [title, list] of groups) {
    const at = [], side = [], order = [], v = new Vector3(), turn = new Matrix3();
    for (const { m, mesh } of list) for (const { attributes, indices, material } of json.meshes[mesh].primitives) {
      // (Labels are cut out of clear foil: left off.)
      if (json.materials[material]?.alphaMode === "MASK") continue;
      const p = arrayOf(attributes.POSITION), normal = arrayOf(attributes.NORMAL), uv = arrayOf(attributes.TEXCOORD_0), tri = indices === undefined ? Uint32Array.from({ length: p.length / 3 }, (_, k) => k) : arrayOf(indices), cell = cellOf(material), plain = !cells[cell].skin, first = at.length / 3, x0 = (cell % ACROSS) * CELL + EDGE, y0 = Math.floor(cell / ACROSS) * CELL + EDGE, room = CELL - EDGE * 2; turn.getNormalMatrix(m);
      for (let k = 0; k < p.length / 3; k += 1) { v.fromArray(p, k * 3).applyMatrix4(m); at.push(v.x, v.y, v.z); v.fromArray(normal, k * 3).applyMatrix3(turn).normalize(); const u = plain ? 0.5 : uv[k * 2], w = plain ? 0.5 : uv[k * 2 + 1]; side.push((x0 + Math.min(1, Math.max(0, u)) * room) / (CELL * ACROSS), (y0 + Math.min(1, Math.max(0, w)) * room) / (CELL * ACROSS), v.x, v.y, v.z); }
      for (const k of tri) order.push(first + k);
    }
    const lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9]; for (let k = 0; k < at.length; k += 1) { lo[k % 3] = Math.min(lo[k % 3], at[k]); hi[k % 3] = Math.max(hi[k % 3], at[k]); } const zero = [(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2];
    const [thin] = MeshoptSimplifier.simplifyWithAttributes(Uint32Array.from(order), Float32Array.from(at), 3, Float32Array.from(side), 5, [2, 2, 0.3, 0.3, 0.3], null, Math.min(order.length, most * 3), 0.05, []), kept = new Map(), flat = [], ways = [], spots = [];
    const lines = Array.from(thin, (n) => { if (!kept.has(n)) { kept.set(n, kept.size); for (let k = 0; k < 3; k += 1) { flat.push(at[n * 3 + k] - zero[k]); ways.push(Math.round(side[n * 5 + 2 + k] * 127)); } ways.push(0); spots.push(Math.round(side[n * 5] * 65535), Math.round(side[n * 5 + 1] * 65535)); } return kept.get(n); }), reach = flat.reduce((most_, one) => Math.max(most_, Math.abs(one)), 0) * 1.001;
    parts.push({ name: title, size: hi.map((one, k) => Number((one - lo[k]).toFixed(3))), reach, points: kept.size, corners: lines.length, at: put(Int16Array.from(flat, (one) => Math.round((one / reach) * 32767))), way: put(Int8Array.from(ways)), spot: put(Uint16Array.from(spots)), order: put(Uint16Array.from(lines)) });
  }
}
if (cells.length > ACROSS * ACROSS) throw new Error(`${cells.length} paints, and room for ${ACROSS * ACROSS}`);
const says = Buffer.from(JSON.stringify({ parts })), begins = Buffer.alloc(4), blank = Buffer.alloc((4 - (says.length % 4)) % 4, " "); begins.writeUInt32LE(says.length + blank.length); fs.writeFileSync(path.join(out, "goods.bin"), Buffer.concat([begins, says, blank, ...blocks]));
const gamma = (c) => Math.round(255 * Math.min(1, c) ** (1 / 2.2));
for (const what of ["skin", "rough", "bumps"]) {
  const rows = await Promise.all(cells.map(async (cell, n) => ({ left: (n % ACROSS) * CELL, top: Math.floor(n / ACROSS) * CELL, input: await (cell[what] ? sharp(cell[what]).removeAlpha().resize(CELL - EDGE * 2, CELL - EDGE * 2, { fit: "fill" }).linear(what === "skin" && cell.glass ? cell.glass.map((v) => v ** (1 / 2.2)) : [1, 1, 1], [0, 0, 0]).extend({ top: EDGE, bottom: EDGE, left: EDGE, right: EDGE, extendWith: "copy" }) : sharp({ create: { width: CELL, height: CELL, channels: 3, background: what === "skin" ? { r: gamma(cell.tint[0]), g: gamma(cell.tint[1]), b: gamma(cell.tint[2]) } : what === "rough" ? { r: 255, g: Math.round(cell.how[0] * 255), b: Math.round(cell.how[1] * 255) } : { r: 128, g: 128, b: 255 } } })).png().toBuffer() })));
  await sharp({ create: { width: CELL * ACROSS, height: CELL * ACROSS, channels: 3, background: { r: 128, g: 128, b: what === "bumps" ? 255 : 128 } } }).composite(rows).webp({ quality: what === "bumps" ? 82 : 78 }).toFile(path.join(out, `goods-${what}.webp`));
}
console.log(cells.length, "paints;", parts.map(({ name, size, corners }) => `${name} ${size.join("x")} ${corners / 3}`).join("; "));
