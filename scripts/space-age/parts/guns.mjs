/*! Open Historia — makes the owner's turrets and his guard drone light, and cuts them where they turn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Out of models of one piece and a million triangles or more (docs/integration/space-age/next/turrets.md: where they come from, and their licences) come public/space-age/parts/gun-<name>.bin and its three pictures, read by
// src/Game/Space/parts/parts.js as every other set. Each piece has the place it turns about at 0, its muzzle to -z, y up; how far that lies from the foot is printed, for src/Game/Space/guns/looks.js.
//   npm i --no-save meshoptimizer && node scripts/space-age/parts/guns.mjs <gatling | arc | siege | clock | drone> <model.glb>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MeshoptSimplifier } from "meshoptimizer";
import sharp from "sharp";

const [name, from] = process.argv.slice(2), out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../public/space-age/parts");
// `way`: from the model's places to ours; `long`: metres from its muzzle to its back; `part`: which piece a triangle belongs to, by its middle in the model; `at`: where each piece turns, in the model;
// `white`: whatever is drawn on it in white (letters, and discs in its barrels) is painted over; `blank`: round places [x, y, r] on both of its sides whose drawing is painted over: signs, letters and skulls that are nobody's here.
const west = ([x, y, z]) => [-z, y, x], south = ([x, y, z]) => [-x, y, -z];
const GUNS = {
  gatling: { long: 25, way: west, part: ([x, y]) => (x < -0.1 && y > 0.12 ? "barrels" : y > 0 || (x > 0.57 && y > -0.08) ? "head" : "foot"), at: { foot: [0.43, -0.6702, 0], head: [0.43, 0.2, 0], barrels: [-0.1, 0.404, 0] }, many: { foot: 2600, head: 3600, barrels: 3400 }, white: true },
  arc: { long: 23, way: west, part: ([x, y]) => (x < -0.13 && y > 0.06 ? "barrels" : y > 0.078 || (x > 0.52 && y > -0.01) ? "head" : "foot"), at: { foot: [0.36, -0.3744, 0], head: [0.48, 0.17, 0], barrels: [-0.13, 0.224, 0] }, many: { foot: 2600, head: 3600, barrels: 3000 } },
  siege: { long: 27, way: south, part: ([, y, z]) => (z > 0.19 && y > 0.05 ? "barrels" : y > -0.01 ? "head" : "foot"), at: { foot: [0, -0.4442, -0.04], head: [0, 0.05, -0.04], barrels: [0, 0.2, 0.19] }, many: { foot: 2600, head: 4200, barrels: 1800 } },
  clock: { long: 27, way: west, part: ([x, y]) => (y > 0.19 || (x > 0.5 && y > 0) || (x < 0.2 && y > 0.09) ? "head" : "foot"), at: { foot: [0.3, -0.639, 0], head: [0.354, 0.1, 0] }, many: { foot: 3600, head: 5200 }, blank: [[0.554, 0.344, 0.155], [0.354, 0.1, 0.062], [-0.892, 0.445, 0.05], [-0.892, 0.285, 0.05], [-0.01, -0.482, 0.045], [-0.07, 0.355, 0.05], [0.12, 0.345, 0.05]] },
  drone: { long: 9, way: south, part: ([x, y]) => (x > 0.36 ? (y > 0.05 ? "blade" : "") : x < -0.36 ? "" : "body"), at: { body: [0, 0.05, 0], blade: [0.36, 0.05, 0] }, many: { body: 3400, blade: 1500 } },
};
const it = GUNS[name]; await MeshoptSimplifier.ready;
const file = fs.readFileSync(from), head = file.readUInt32LE(12), json = JSON.parse(file.subarray(20, 20 + head)), body = 20 + head + 8;
const viewOf = (n) => { const { byteOffset = 0, byteLength } = json.bufferViews[n]; return file.subarray(body + byteOffset, body + byteOffset + byteLength); };
const arrayOf = (n, Kind) => { const { bufferView, byteOffset = 0, count, type } = json.accessors[n], bytes = viewOf(bufferView), many = count * { SCALAR: 1, VEC2: 2, VEC3: 3 }[type]; return new Kind(bytes.buffer.slice(bytes.byteOffset + byteOffset, bytes.byteOffset + byteOffset + many * Kind.BYTES_PER_ELEMENT)); };
const { attributes, indices, material } = json.meshes[0].primitives[0], at = arrayOf(attributes.POSITION, Float32Array), normal = arrayOf(attributes.NORMAL, Float32Array), uv = arrayOf(attributes.TEXCOORD_0, Float32Array), all = arrayOf(indices, Uint32Array), side = new Float32Array((at.length / 3) * 5);
for (let n = 0; n < at.length / 3; n += 1) side.set([uv[n * 2], uv[n * 2 + 1], normal[n * 3], normal[n * 3 + 1], normal[n * 3 + 2]], n * 5);
const { min, max } = json.accessors[attributes.POSITION], deep = it.way === west ? 0 : 2, scale = it.long / (max[deep] - min[deep]);

// --- Which piece each triangle is of, and which of them carry a sign
const lists = {}, signs = []; for (let n = 0; n < all.length; n += 3) { const three = [all[n], all[n + 1], all[n + 2]], mid = [0, 1, 2].map((k) => three.reduce((sum, v) => sum + at[v * 3 + k] / 3, 0)), key = it.part(mid); if (key) (lists[key] ||= []).push(...three); if (it.blank?.some(([x, y, r]) => Math.hypot(mid[0] - x, mid[1] - y) < r) && Math.abs(normal[three[0] * 3 + 2]) > 0.3) signs.push(three); }

// --- Each made light, in metres, the place it turns about at 0
const blocks = [], parts = []; let long = 0; const put = (array) => { const bytes = Buffer.from(array.buffer, array.byteOffset, array.byteLength), pad = Buffer.alloc((4 - (bytes.length % 4)) % 4), from_ = long; blocks.push(bytes, pad); long += bytes.length + pad.length; return from_; };
for (const [key, list] of Object.entries(lists)) {
  const [thin] = MeshoptSimplifier.simplifyWithAttributes(Uint32Array.from(list), at, 3, side, 5, [0.5, 0.5, 0.25, 0.25, 0.25], null, it.many[key] * 3, 0.05, []), had = new Map(), flat = [], ways = [], spots = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  const order = Array.from(thin, (v) => { if (!had.has(v)) { had.set(v, had.size); const p = it.way([0, 1, 2].map((k) => (at[v * 3 + k] - it.at[key][k]) * scale)), n = [...side.subarray(v * 5 + 2, v * 5 + 5)], l = Math.hypot(...n) || 1, w = it.way(n); p.forEach((c, k) => { flat.push(c); lo[k] = Math.min(lo[k], c); hi[k] = Math.max(hi[k], c); }); ways.push(...w.map((c) => Math.round((c / l) * 127)), 0); for (let k = 0; k < 2; k += 1) spots.push(Math.round(Math.min(1, Math.max(0, uv[v * 2 + k])) * 65535)); } return had.get(v); }), reach = Math.max(...lo.map(Math.abs), ...hi.map(Math.abs)) * 1.001;
  parts.push({ name: key, size: hi.map((v, k) => Number((v - lo[k]).toFixed(3))), reach, points: had.size, corners: order.length, at: put(Int16Array.from(flat, (v) => Math.round((v / reach) * 32767))), way: put(Int8Array.from(ways)), spot: put(Uint16Array.from(spots)), order: put(Uint16Array.from(order)) });
}
const says = Buffer.from(JSON.stringify({ parts })), begins = Buffer.alloc(4), blank = Buffer.alloc((4 - (says.length % 4)) % 4, " "); begins.writeUInt32LE(says.length + blank.length); fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, `gun-${name}.bin`), Buffer.concat([begins, says, blank, ...blocks]));

const unwhite = (data, W, H) => { const out_ = Buffer.from(data), wide = Math.max(1, Math.round(W / 500)); for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) { const n = (y * W + x) * 3; if (Math.min(data[n], data[n + 1], data[n + 2]) < 95) continue; for (let v = -wide; v <= wide; v += 1) for (let u = -wide; u <= wide; u += 1) { const m = (Math.min(H - 1, Math.max(0, y + v)) * W + Math.min(W - 1, Math.max(0, x + u))) * 3; out_[m] = 40; out_[m + 1] = 37; out_[m + 2] = 34; } } return out_; };

// --- Its pictures; where a sign was, plain dark metal, lit and shaped as if nothing had been cut into it
const stuff = json.materials[material], pictures = { skin: stuff.pbrMetallicRoughness.baseColorTexture, rough: stuff.pbrMetallicRoughness.metallicRoughnessTexture, bumps: stuff.normalTexture }, PLAIN = { skin: [34, 33, 32], rough: [255, 120, 210], bumps: [128, 128, 255] };
for (const [what, { index }] of Object.entries(pictures)) {
  const { data, info } = await sharp(viewOf(json.images[json.textures[index].source].bufferView)).removeAlpha().raw().toBuffer({ resolveWithObject: true }), { width: W, height: H } = info;
  for (const three of signs) { const p = three.map((v) => [uv[v * 2] * W, uv[v * 2 + 1] * H]), x0 = Math.floor(Math.min(...p.map((q) => q[0]))) - 1, x1 = Math.ceil(Math.max(...p.map((q) => q[0]))) + 1, y0 = Math.floor(Math.min(...p.map((q) => q[1]))) - 1, y1 = Math.ceil(Math.max(...p.map((q) => q[1]))) + 1; if (x1 - x0 > 200 || y1 - y0 > 200) continue; for (let y = Math.max(0, y0); y <= Math.min(H - 1, y1); y += 1) for (let x = Math.max(0, x0); x <= Math.min(W - 1, x1); x += 1) for (let k = 0; k < 3; k += 1) data[(y * W + x) * 3 + k] = PLAIN[what][k]; }
  // (Every white spot, and what is just round it.)
  if (it.white && what === "skin") data.set(unwhite(data, W, H));
  await sharp(data, { raw: { width: W, height: H, channels: 3 } }).resize(what === "rough" ? 512 : 1024).webp({ quality: what === "bumps" ? 86 : 82 }).toFile(path.join(out, `gun-${name}-${what}.webp`));
}
const seat = (a, b) => (it.at[a] && it.at[b] ? it.way(it.at[b].map((v, k) => Number(((v - it.at[a][k]) * scale).toFixed(2)))) : null);
console.log(name, parts.map(({ name: key, size, corners }) => `${key} ${size.join(" x ")} m, ${corners / 3} triangles`).join("; "), JSON.stringify({ head: seat("foot", "head"), barrels: seat("head", "barrels"), blade: seat("body", "blade") }), signs.length, "triangles with signs");
