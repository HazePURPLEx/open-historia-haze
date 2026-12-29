/*! Open Historia — cuts a model of many loose things into single light pieces © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The owner's crates and machines, and his small metal parts (docs/integration/space-stations/README.md: where they come from, and their licences). This gives public/space-age/parts/<set>.bin and its three
// pictures, read by src/Game/Space/parts/parts.js. Only run again for another model:   npm i --no-save meshoptimizer && node scripts/space-age/parts/make.mjs <crates | metal | wall | works | neon | power | guns | robots> <model.glb> [more of them, for "neon": one for each name]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MeshoptSimplifier } from "meshoptimizer";
import sharp from "sharp";

const [set, ...files] = process.argv.slice(2), out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../public/space-age/parts");
// `scale`: metres in one of the model's own units; `many`: triangles each has at most; `least`: a loose bit smaller than this (its share of the whole) goes with the piece it lies on; `stands`: its foot is at 0, or else its back is (z), for a wall;
// `apart`: its largest piece is two things that touch, a lamp with a crate on it: what of it is the crate, which comes last;
// `names`: the largest first, as the file has them. Those after the last name are the same thing again, and left out.
const SETS = {
  crates: { scale: 7, many: 3000, least: 0.004, stands: true, apart: ([x, y, z]) => z < -0.62 && (y > 0.047 || (y > 0.026 && Math.hypot(x + 0.184, z + 0.566) > 0.115)), names: "lamp-low lockers generator cells barrier engine radar pipe barrels dome gate tank arm cables ruin hut lamp-tall beam crates crate-rounds crate crate-large".split(" ") },
  metal: { scale: 4, many: 1500, least: 0.001, stands: false, names: "legs pipes arm-bent hub works-pipes arm-wheels cables-wide grille cup-cables arm-double shield egg works fan cables canister eye canister-dark valve plate-eight vent ring-bolts pyramid rod-coil lens nozzle capsule claw elbow rod ring plate-slant rod-step hatch lid knob shell".split(" ") },
  // (More for a wall or a hull, plain grey.)
  wall: { scale: 4, many: 1500, least: 0.001, stands: false, names: "fan-rim engine-block fan-round fan-square column dish tank-short gearbox nozzles engine-long hatch-wheel tank-long turret plate-pipes plate-works pump pipes-three hatch-round case plate-slope cog pipes-bent mesh louvre plate-lids computer".split(" ") },
  // (Machines that stand free. `sizes`: metres in a unit of each, for in the file all are about as large as each other. `joins`: pieces of one thing, [the thing, the piece]. `clean`: where a sign or writing is painted over, [the thing, from, to], as shares of its size, on what faces z, or with -1 on what faces away from it.)
  works: { sizes: [5, 4, 5, 5, 8, 5, 3.4, 4.6, 1.8, 8], many: [9000, 7000, 7000, 7000, 14000, 7000, 7000, 3000, 2000, 3000], least: 0.008, stands: true, joins: [[4, 7]], names: "aggregate grating stand-large stand-small crane cabin switches ladder tube mast".split(" "),
    clean: [[5, [0.27, 0.09, 0.8], [0.73, 0.43, 1]], [6, [0.45, 0.07, 0], [0.75, 0.16, 1]], [3, [0.36, 0.38, 0], [0.64, 0.53, 0.5], -1]] },
  // (A model for each: `single`. Their pictures lie side by side in one, two by two, and what shines in them is a fourth. `scales`: metres in a unit of each.)
  neon: { single: true, scales: [2.2, 1.35, 1.6, 1.05], many: 6000, least: 1, stands: true, names: ["light-gate", "neon-wall", "neon-low", "rack"] },
  // (A gun tower in five pieces that hang apart in the file: human/guns.js sets them on each other. `shines`: its blue lights have a picture of their own, as in "neon".)
  guns: { scale: 1.9, many: [7000, 3400, 1800, 4000, 1600], least: 0.02, stands: true, shines: true, names: "gun gun-base gun-ring gun-fork gun-neck".split(" ") },
  // (The patrol robot: its blue becomes white as the rest, its red lights orange, and its lettering and badges go. `plain`: where they were, in thousandths of the picture.)
  robots: { single: true, scales: [0.46], many: 12000, least: 1, stands: true, names: ["patrol"], plain: [[474, 646, 512, 730], [467, 852, 506, 934], [64, 362, 99, 442], [623, 920, 662, 1000], [2, 846, 22, 918], [111, 846, 133, 918], [138, 846, 160, 918], [243, 846, 264, 918], [553, 254, 582, 288], [555, 314, 594, 350], [228, 298, 261, 337], [186, 798, 217, 832], [48, 793, 84, 827]] },
  // (One thing in two pieces, so that its fire can flicker while the rest stands still. Both keep the middle of the whole, and the edge where they meet.)
  power: { single: true, scales: [3], many: [16000, 3000], least: 1, stands: true, together: true, apart: ([x, y, z]) => Math.abs(x) < 0.128 && y > -0.258 && y < 0.1 && z > 0.1 && z < 0.355, names: ["power-core", "power-fire"] },
};
const it = SETS[set], across = it.single && files.length > 1 ? 2 : 1; await MeshoptSimplifier.ready;
const blocks = [], parts = [], sheets = [], wipes_ = []; let long = 0; const put = (array) => { const bytes = Buffer.from(array.buffer, array.byteOffset, array.byteLength), pad = Buffer.alloc((4 - (bytes.length % 4)) % 4), from_ = long; blocks.push(bytes, pad); long += bytes.length + pad.length; return from_; };
files.forEach((from, turn) => {
const file = fs.readFileSync(from), head = file.readUInt32LE(12), json = JSON.parse(file.subarray(20, 20 + head)), body = 20 + head + 8;
const viewOf = (n) => { const { byteOffset = 0, byteLength } = json.bufferViews[n]; return file.subarray(body + byteOffset, body + byteOffset + byteLength); };
const arrayOf = (n, Kind) => { const { bufferView, byteOffset = 0, count, type } = json.accessors[n], bytes = viewOf(bufferView), many = count * { SCALAR: 1, VEC2: 2, VEC3: 3 }[type]; return new Kind(bytes.buffer.slice(bytes.byteOffset + byteOffset, bytes.byteOffset + byteOffset + many * Kind.BYTES_PER_ELEMENT)); };
const { attributes, indices, material } = json.meshes[0].primitives[0], at = arrayOf(attributes.POSITION, Float32Array), normal = arrayOf(attributes.NORMAL, Float32Array), uv = arrayOf(attributes.TEXCOORD_0, Float32Array), all = arrayOf(indices, Uint32Array), side = new Float32Array((at.length / 3) * 5);
for (let n = 0; n < at.length / 3; n += 1) side.set([uv[n * 2], uv[n * 2 + 1], normal[n * 3], normal[n * 3 + 1], normal[n * 3 + 2]], n * 5);

// --- Its loose pieces: joined by a triangle, or by lying at the same place
const up = new Uint32Array(at.length / 3).map((_, n) => n), root = (n) => { while (up[n] !== n) { up[n] = up[up[n]]; n = up[n]; } return n; }, join = (a, b) => { const p = root(a), q = root(b); if (p !== q) up[q] = p; }, spots = new Map();
if (!it.single) for (let n = 0; n < all.length; n += 3) { join(all[n], all[n + 1]); join(all[n], all[n + 2]); }
if (!it.single) for (let n = 0; n < up.length; n += 1) { const key = [0, 1, 2].map((k) => Math.round(at[n * 3 + k] * 1e5)).join(); if (spots.has(key)) join(spots.get(key), n); else spots.set(key, n); }
const found = new Map(); if (!it.single) for (let n = 0; n < all.length; n += 3) { const id = root(all[n]); if (!found.has(id)) found.set(id, { lo: [9, 9, 9], hi: [-9, -9, -9], list: [] }); const one = found.get(id); for (let k = 0; k < 3; k += 1) { const v = all[n + k]; one.list.push(v); for (let q = 0; q < 3; q += 1) { one.lo[q] = Math.min(one.lo[q], at[v * 3 + q]); one.hi[q] = Math.max(one.hi[q], at[v * 3 + q]); } } }
const pieces = it.single ? [{ lo: [0, 1, 2].map((k) => at.reduce((low, v, n) => (n % 3 === k && v < low ? v : low), 9)), hi: [0, 1, 2].map((k) => at.reduce((high, v, n) => (n % 3 === k && v > high ? v : high), -9)), list: all }] : [...found.values()].sort((a, b) => b.list.length - a.list.length), whole = pieces.filter(({ list }) => list.length >= all.length * it.least), away = (one, bit) => [0, 1, 2].reduce((sum, k) => sum + Math.max(0, one.lo[k] - bit.hi[k], bit.lo[k] - one.hi[k]) ** 2, 0);
for (const bit of pieces.slice(whole.length)) { const to = whole.reduce((best, one) => (away(one, bit) < away(best, bit) ? one : best)); to.list = to.list.concat(bit.list); for (let k = 0; k < 3; k += 1) { to.lo[k] = Math.min(to.lo[k], bit.lo[k]); to.hi[k] = Math.max(to.hi[k], bit.hi[k]); } }

for (const [to, bit] of it.joins || []) { const a = whole[to], b = whole[bit]; a.list = a.list.concat(b.list); for (let k = 0; k < 3; k += 1) { a.lo[k] = Math.min(a.lo[k], b.lo[k]); a.hi[k] = Math.max(a.hi[k], b.hi[k]); } b.list = null; } for (let n = whole.length - 1; n >= 0; n -= 1) if (!whole[n].list) whole.splice(n, 1);
if (it.apart) { const sized = (list) => { const lo = [9, 9, 9], hi = [-9, -9, -9]; for (const v of list) for (let k = 0; k < 3; k += 1) { lo[k] = Math.min(lo[k], at[v * 3 + k]); hi[k] = Math.max(hi[k], at[v * 3 + k]); } return { lo, hi, list }; }, both = [[], []], { list } = whole[0]; for (let n = 0; n < list.length; n += 3) { const three = list.slice(n, n + 3); both[Number(it.apart([0, 1, 2].map((k) => three.reduce((sum, v) => sum + at[v * 3 + k] / 3, 0))))].push(...three); } whole[0] = sized(both[0]); whole.push(sized(both[1])); }

// --- Signs and writing: whatever isn't the colour of the plate round it gets that colour, and lies flat
wipes_.push(...(it.clean || []).map(([n, from_, to_, way = 1]) => { const { lo, hi, list } = whole[n], in_ = []; for (let k = 0; k < list.length; k += 3) { const three = list.slice(k, k + 3), mid = [0, 1, 2].map((q) => (three.reduce((sum, v) => sum + at[v * 3 + q], 0) / 3 - lo[q]) / (hi[q] - lo[q])); if (normal[three[0] * 3 + 2] * way > -0.3 && mid.every((v, q) => v > from_[q] && v < to_[q])) in_.push(three.map((v) => [uv[v * 2], uv[v * 2 + 1]])); } return in_; }));

// --- Each made light, in metres, its middle at 0
const names = it.single && !it.together ? [it.names[turn]] : it.names, corner = [turn % 2, turn >> 1], all_ = it.together ? { lo: [0, 1, 2].map((k) => Math.min(...whole.map(({ lo }) => lo[k]))), hi: [0, 1, 2].map((k) => Math.max(...whole.map(({ hi }) => hi[k]))) } : null;
// (The points where two pieces of one thing meet stay where they are.)
const meet = it.together ? new Uint8Array(at.length / 3) : null; if (meet) { for (const v of whole[1].list) meet[v] = 1; for (const v of whole[0].list) if (meet[v]) meet[v] = 2; for (let n = 0; n < meet.length; n += 1) meet[n] = Number(meet[n] === 2); }
whole.slice(0, names.length).forEach(({ lo, hi, list }, n) => {
  const scale = it.sizes?.[n] || it.scales?.[turn] || it.scale, many = [it.many].flat()[n] || [it.many].flat()[0], mid = all_ || { lo, hi };
  const [thin] = MeshoptSimplifier.simplifyWithAttributes(Uint32Array.from(list), at, 3, side, 5, [0.5, 0.5, 0.25, 0.25, 0.25], meet, many * 3, it.single ? 0.2 : 0.05, []), zero = [(mid.lo[0] + mid.hi[0]) / 2, it.stands ? mid.lo[1] : (lo[1] + hi[1]) / 2, it.stands ? (mid.lo[2] + mid.hi[2]) / 2 : lo[2]], wide = hi.map((v, k) => (v - lo[k]) * scale), reach = Math.max(...wide, ...lo.map((v, k) => 2 * Math.max(Math.abs(v - zero[k]), Math.abs(hi[k] - zero[k])) * scale * (it.together ? 0.5 : 0))) * 1.01, had = new Map(), places = [], ways = [], spots_ = [];
  const order = Array.from(thin, (v) => { if (!had.has(v)) { had.set(v, had.size); const l = Math.hypot(...side.subarray(v * 5 + 2, v * 5 + 5)) || 1; for (let k = 0; k < 3; k += 1) { places.push(Math.round((((at[v * 3 + k] - zero[k]) * scale) / reach) * 32767)); ways.push(Math.round((side[v * 5 + 2 + k] / l) * 127)); } ways.push(0); for (let k = 0; k < 2; k += 1) spots_.push(Math.round((Math.min(1, Math.max(0, uv[v * 2 + k])) / across + corner[k] / across) * 65535)); } return had.get(v); });
  parts.push({ name: names[n], size: wide.map((v) => Number(v.toFixed(3))), reach, points: had.size, corners: order.length, at: put(Int16Array.from(places)), way: put(Int8Array.from(ways)), spot: put(Uint16Array.from(spots_)), order: put(Uint16Array.from(order)) });
});
const stuff = json.materials[material], pictures = { skin: stuff.pbrMetallicRoughness.baseColorTexture, rough: stuff.pbrMetallicRoughness.metallicRoughnessTexture, bumps: stuff.normalTexture }; sheets.push(Object.fromEntries(Object.entries(pictures).map(([name, { index }]) => [name, viewOf(json.images[json.textures[index].source].bufferView)])));
});
const says = Buffer.from(JSON.stringify({ parts })), begins = Buffer.alloc(4), blank = Buffer.alloc((4 - (says.length % 4)) % 4, " "); begins.writeUInt32LE(says.length + blank.length); fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, `${set}.bin`), Buffer.concat([begins, says, blank, ...blocks]));
const wiped = async (sheet, name, wide) => {
  const { data, info } = await sharp(sheet).removeAlpha().resize(wide).raw().toBuffer({ resolveWithObject: true }), { width: w, height: h } = info;
  for (const list of wipes_) {
    const spots_ = new Set(); for (const [a, b, c] of list) { const p = [a, b, c].map(([u, v]) => [u * w, v * h]), area = (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[2][0] - p[0][0]) * (p[1][1] - p[0][1]), low = [0, 1].map((k) => Math.floor(Math.min(...p.map((q) => q[k]))) - 1), high = [0, 1].map((k) => Math.ceil(Math.max(...p.map((q) => q[k]))) + 1); for (let y = low[1]; y <= high[1]; y += 1) for (let x = low[0]; x <= high[0]; x += 1) { const s = ((x + 0.5 - p[0][0]) * (p[2][1] - p[0][1]) - (p[2][0] - p[0][0]) * (y + 0.5 - p[0][1])) / area, t = ((p[1][0] - p[0][0]) * (y + 0.5 - p[0][1]) - (x + 0.5 - p[0][0]) * (p[1][1] - p[0][1])) / area; if (s > -0.15 && t > -0.15 && s + t < 1.15) spots_.add(y * w + x); } }
    const all_ = [...spots_], usual = [0, 1, 2].map((k) => all_.map((n) => data[n * 3 + k]).sort((a, b) => a - b)[all_.length >> 1]); for (const n of all_) if (name !== "skin" || Math.max(...usual.map((v, k) => Math.abs(v - data[n * 3 + k]))) > 12) for (let k = 0; k < 3; k += 1) data[n * 3 + k] = usual[k];
  }
  return sharp(data, { raw: info });
};
// (Repainted: see `plain`.)
const painted = async (sheet, name) => {
  if (!it.plain || name === "rough") return sheet; const { data, info: { width: w, height: h } } = await sharp(sheet).removeAlpha().raw().toBuffer({ resolveWithObject: true }), WHITE_ = [222, 226, 229];
  if (name === "skin") for (let n = 0; n < data.length; n += 3) { const [r, g, b] = [data[n], data[n + 1], data[n + 2]], blue = Math.min(1, Math.max(0, (b - r - 24) / 50)), red = Math.min(1, Math.max(0, (r - b - 50) / 50)), light = Math.min(1, b / 215); for (let k = 0; k < 3; k += 1) data[n + k] = Math.round(data[n + k] * (1 - blue - red) + WHITE_[k] * light * blue + [232, 119, 46][k] * red); }
  for (const [x0, y0, x1, y1] of it.plain) for (let y = Math.floor((y0 * h) / 1000); y < (y1 * h) / 1000; y += 1) for (let x = Math.floor((x0 * w) / 1000); x < (x1 * w) / 1000; x += 1) for (let k = 0; k < 3; k += 1) data[(y * w + x) * 3 + k] = name === "skin" ? WHITE_[k] : [128, 128, 255][k];
  return sharp(data, { raw: { width: w, height: h, channels: 3 } }).png().toBuffer();
};
const save = (picture, name) => picture.webp({ quality: name === "bumps" ? 88 : 82 }).toFile(path.join(out, `${set}-${name}.webp`));
const glow = async (sheet) => { const { data, info } = await sharp(sheet).resize(1024).raw().toBuffer({ resolveWithObject: true }); for (let n = 0; n < data.length; n += 3) { const high = Math.max(data[n], data[n + 1], data[n + 2]), strong = high - Math.min(data[n], data[n + 1], data[n + 2]), k = Math.min(1, Math.max(0, it.together ? (high - 90) / 110 : (strong - 90) / 80)); for (let q = 0; q < 3; q += 1) data[n + q] = Math.round(data[n + q] * k); } await save(sharp(data, { raw: info }), "glow"); };
for (const name of ["skin", "rough", "bumps"]) {
  const wide = name === "rough" ? 1024 : 2048; if (!it.single) { await save(wipes_.length ? await wiped(sheets[0][name], name, wide) : sharp(sheets[0][name]).resize(wide), name); if (it.shines && name === "skin") await glow(sheets[0][name]); continue; }
  const four = await Promise.all(sheets.map(async (one, n) => ({ input: await sharp(await painted(one[name], name)).resize(wide / across).removeAlpha().png().toBuffer(), left: ((n % 2) * wide) / across, top: ((n >> 1) * wide) / across }))), sheet = await sharp({ create: { width: wide, height: wide, channels: 3, background: "#000000" } }).composite(four).png().toBuffer(); await save(sharp(sheet), name);
  // (What shines: the bright and strong colours of the paint; of the power plant all that is bright, for only its fire shines.)
  if (name === "skin") await glow(sheet);
}
console.log(parts.map(({ name, size, corners }, n) => `${n + 1} ${name}: ${size.map((v) => v.toFixed(2)).join(" x ")} m, ${corners / 3} triangles`).join("\n"));
