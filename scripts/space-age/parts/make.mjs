/*! Open Historia — cuts a model of many loose things into single light pieces © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The owner's crates and machines, and his small metal parts (docs/integration/space-stations/README.md: where they come from, and their licences). This gives public/space-age/parts/<set>.bin and its three
// pictures, read by src/Game/Space/parts/parts.js. Only run again for another model:   npm i --no-save meshoptimizer && node scripts/space-age/parts/make.mjs <crates | metal> <model.glb>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MeshoptSimplifier } from "meshoptimizer";
import sharp from "sharp";

const [set, from] = process.argv.slice(2), out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../public/space-age/parts");
// `scale`: metres in one of the model's own units; `many`: triangles each has at most; `least`: a loose bit smaller than this (its share of the whole) goes with the piece it lies on; `stands`: its foot is at 0, or else its back is (z), for a wall;
// `apart`: its largest piece is two things that touch, a lamp with a crate on it: what of it is the crate, which comes last;
// `names`: the largest first, as the file has them. Those after the last name are the same thing again, and left out.
const SETS = {
  crates: { scale: 7, many: 3000, least: 0.004, stands: true, apart: ([x, y, z]) => z < -0.62 && (y > 0.047 || (y > 0.026 && Math.hypot(x + 0.184, z + 0.566) > 0.115)), names: "lamp-low lockers generator cells barrier engine radar pipe barrels dome gate tank arm cables ruin hut lamp-tall beam crates crate-rounds crate crate-large".split(" ") },
  metal: { scale: 4, many: 1500, least: 0.001, stands: false, names: "legs pipes arm-bent hub works-pipes arm-wheels cables-wide grille cup-cables arm-double shield egg works fan cables canister eye canister-dark valve plate-eight vent ring-bolts pyramid rod-coil lens nozzle capsule claw elbow rod ring plate-slant rod-step hatch lid knob shell".split(" ") },
};
const it = SETS[set]; await MeshoptSimplifier.ready;
const file = fs.readFileSync(from), head = file.readUInt32LE(12), json = JSON.parse(file.subarray(20, 20 + head)), body = 20 + head + 8;
const viewOf = (n) => { const { byteOffset = 0, byteLength } = json.bufferViews[n]; return file.subarray(body + byteOffset, body + byteOffset + byteLength); };
const arrayOf = (n, Kind) => { const { bufferView, byteOffset = 0, count, type } = json.accessors[n], bytes = viewOf(bufferView), many = count * { SCALAR: 1, VEC2: 2, VEC3: 3 }[type]; return new Kind(bytes.buffer.slice(bytes.byteOffset + byteOffset, bytes.byteOffset + byteOffset + many * Kind.BYTES_PER_ELEMENT)); };
const { attributes, indices, material } = json.meshes[0].primitives[0], at = arrayOf(attributes.POSITION, Float32Array), normal = arrayOf(attributes.NORMAL, Float32Array), uv = arrayOf(attributes.TEXCOORD_0, Float32Array), all = arrayOf(indices, Uint32Array), side = new Float32Array((at.length / 3) * 5);
for (let n = 0; n < at.length / 3; n += 1) side.set([uv[n * 2], uv[n * 2 + 1], normal[n * 3], normal[n * 3 + 1], normal[n * 3 + 2]], n * 5);

// --- Its loose pieces: joined by a triangle, or by lying at the same place
const up = new Uint32Array(at.length / 3).map((_, n) => n), root = (n) => { while (up[n] !== n) { up[n] = up[up[n]]; n = up[n]; } return n; }, join = (a, b) => { const p = root(a), q = root(b); if (p !== q) up[q] = p; }, spots = new Map();
for (let n = 0; n < all.length; n += 3) { join(all[n], all[n + 1]); join(all[n], all[n + 2]); }
for (let n = 0; n < up.length; n += 1) { const key = [0, 1, 2].map((k) => Math.round(at[n * 3 + k] * 1e5)).join(); if (spots.has(key)) join(spots.get(key), n); else spots.set(key, n); }
const found = new Map(); for (let n = 0; n < all.length; n += 3) { const id = root(all[n]); if (!found.has(id)) found.set(id, { lo: [9, 9, 9], hi: [-9, -9, -9], list: [] }); const one = found.get(id); for (let k = 0; k < 3; k += 1) { const v = all[n + k]; one.list.push(v); for (let q = 0; q < 3; q += 1) { one.lo[q] = Math.min(one.lo[q], at[v * 3 + q]); one.hi[q] = Math.max(one.hi[q], at[v * 3 + q]); } } }
const pieces = [...found.values()].sort((a, b) => b.list.length - a.list.length), whole = pieces.filter(({ list }) => list.length >= all.length * it.least), away = (one, bit) => [0, 1, 2].reduce((sum, k) => sum + Math.max(0, one.lo[k] - bit.hi[k], bit.lo[k] - one.hi[k]) ** 2, 0);
for (const bit of pieces.slice(whole.length)) { const to = whole.reduce((best, one) => (away(one, bit) < away(best, bit) ? one : best)); to.list = to.list.concat(bit.list); for (let k = 0; k < 3; k += 1) { to.lo[k] = Math.min(to.lo[k], bit.lo[k]); to.hi[k] = Math.max(to.hi[k], bit.hi[k]); } }

if (it.apart) { const sized = (list) => { const lo = [9, 9, 9], hi = [-9, -9, -9]; for (const v of list) for (let k = 0; k < 3; k += 1) { lo[k] = Math.min(lo[k], at[v * 3 + k]); hi[k] = Math.max(hi[k], at[v * 3 + k]); } return { lo, hi, list }; }, both = [[], []], { list } = whole[0]; for (let n = 0; n < list.length; n += 3) { const three = list.slice(n, n + 3); both[Number(it.apart([0, 1, 2].map((k) => three.reduce((sum, v) => sum + at[v * 3 + k] / 3, 0))))].push(...three); } whole[0] = sized(both[0]); whole.push(sized(both[1])); }

// --- Each made light, in metres, its middle at 0
const blocks = [], parts = []; let long = 0; const put = (array) => { const bytes = Buffer.from(array.buffer, array.byteOffset, array.byteLength), pad = Buffer.alloc((4 - (bytes.length % 4)) % 4), from_ = long; blocks.push(bytes, pad); long += bytes.length + pad.length; return from_; };
whole.slice(0, it.names.length).forEach(({ lo, hi, list }, n) => {
  const [thin] = MeshoptSimplifier.simplifyWithAttributes(Uint32Array.from(list), at, 3, side, 5, [0.5, 0.5, 0.25, 0.25, 0.25], null, it.many * 3, 0.05, []), zero = [(lo[0] + hi[0]) / 2, it.stands ? lo[1] : (lo[1] + hi[1]) / 2, it.stands ? (lo[2] + hi[2]) / 2 : lo[2]], wide = hi.map((v, k) => (v - lo[k]) * it.scale), reach = Math.max(...wide) * 1.01, had = new Map(), places = [], ways = [], spots_ = [];
  const order = Array.from(thin, (v) => { if (!had.has(v)) { had.set(v, had.size); const l = Math.hypot(...side.subarray(v * 5 + 2, v * 5 + 5)) || 1; for (let k = 0; k < 3; k += 1) { places.push(Math.round((((at[v * 3 + k] - zero[k]) * it.scale) / reach) * 32767)); ways.push(Math.round((side[v * 5 + 2 + k] / l) * 127)); } ways.push(0); for (let k = 0; k < 2; k += 1) spots_.push(Math.round(Math.min(1, Math.max(0, uv[v * 2 + k])) * 65535)); } return had.get(v); });
  parts.push({ name: it.names[n], size: wide.map((v) => Number(v.toFixed(3))), reach, points: had.size, corners: order.length, at: put(Int16Array.from(places)), way: put(Int8Array.from(ways)), spot: put(Uint16Array.from(spots_)), order: put(Uint16Array.from(order)) });
});
const says = Buffer.from(JSON.stringify({ parts })), begins = Buffer.alloc(4), blank = Buffer.alloc((4 - (says.length % 4)) % 4, " "); begins.writeUInt32LE(says.length + blank.length); fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, `${set}.bin`), Buffer.concat([begins, says, blank, ...blocks]));
const stuff = json.materials[material], pictures = { skin: stuff.pbrMetallicRoughness.baseColorTexture, rough: stuff.pbrMetallicRoughness.metallicRoughnessTexture, bumps: stuff.normalTexture };
for (const [name, { index }] of Object.entries(pictures)) await sharp(viewOf(json.images[json.textures[index].source].bufferView)).resize(name === "rough" ? 1024 : 2048).webp({ quality: name === "bumps" ? 88 : 82 }).toFile(path.join(out, `${set}-${name}.webp`));
console.log(parts.map(({ name, size, corners }, n) => `${n + 1} ${name}: ${size.map((v) => v.toFixed(2)).join(" x ")} m, ${corners / 3} triangles`).join("\n"));
