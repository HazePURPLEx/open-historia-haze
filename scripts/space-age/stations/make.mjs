/*! Open Historia — makes the stations of space light enough for the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The models the owner picked (docs/integration/space-stations/README.md: where they come from, and their licences) are two to three million triangles each. This gives public/space-age/stations/<look>.bin
// and its three pictures. Only run again for another model:   npm i --no-save meshoptimizer && node scripts/space-age/stations/make.mjs <a key of MODELS> <model.glb>
// In the file, metres: the axis of its ring along z (up), the middle of the ring at 0. Read by src/Game/Space/stations/models.js.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MeshoptSimplifier } from "meshoptimizer";
import sharp from "sharp";

const [size, from] = process.argv.slice(2), out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../public/space-age/stations"), soft = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, far = (v) => Math.hypot(v[0], v[2]);
// `scale`: metres in one of the model's own units, so that its ring is as large as the game says; `middle`: how high its ring lies; `turns`: what is farther out than this turns, the rest stands still.
// `leaves`: loose pieces left out, the largest being 0. `levels`: how many triangles near and far.
const MODELS = {
  // Its ring is a third as broad as the street in it: made broader, and its spokes and arms with it where they meet it.
  wheel: { scale: 180, middle: 0.2815, turns: 0.32, shape: (v) => { const r = far(v), y = v[1]; if (y < 0.2 || y > 0.36) return v; const k = 1 + 1.85 * soft(0.4, 0.58, r) * (1 - soft(0.77, 0.95, r) * 0.75); return [v[0], 0.2815 + (y - 0.2815) * k, v[2], v[3], v[4], v[5], v[6] / k, v[7]]; } },
  // The first and smallest, which lies along z; its two little ships are left out.
  outpost: { scale: 52, middle: 0, leaves: (n, { lo, hi }) => n > 0 && (hi[1] < -0.36 && lo[2] > 0.08 || lo[2] > 0.5), levels: [60000, 30000] },
  // A mouth in each of its four blocks: what stands in the way of a ship there is left out.
  twin: { scale: 303, middle: 0.137, keep: (t) => ![[45, 1], [135, -1], [225, 1], [315, -1]].some(([a, side]) => { const c = Math.cos((a * Math.PI) / 180), s = Math.sin((a * Math.PI) / 180); return t.some(([x, y, z]) => x * c + z * s > 1 && Math.hypot(z * c - x * s - side * 0.087, y - 0.14) < 23 / 303); }) },
};
const LEVELS = MODELS[size].levels || [110000, 36000], model = MODELS[size]; await MeshoptSimplifier.ready;

const file = fs.readFileSync(from), head = file.readUInt32LE(12), json = JSON.parse(file.subarray(20, 20 + head)), body = 20 + head + 8;
const viewOf = (n) => { const { byteOffset = 0, byteLength } = json.bufferViews[n]; return file.subarray(body + byteOffset, body + byteOffset + byteLength); };
const arrayOf = (n, Kind) => { const { bufferView, byteOffset = 0, count, type } = json.accessors[n], bytes = viewOf(bufferView), many = count * { SCALAR: 1, VEC2: 2, VEC3: 3 }[type]; return new Kind(bytes.buffer.slice(bytes.byteOffset + byteOffset, bytes.byteOffset + byteOffset + many * Kind.BYTES_PER_ELEMENT)); };
const { attributes, indices, material } = json.meshes[0].primitives[0], at = arrayOf(attributes.POSITION, Float32Array), normal = arrayOf(attributes.NORMAL, Float32Array), uv = arrayOf(attributes.TEXCOORD_0, Float32Array), side = new Float32Array((at.length / 3) * 5);
for (let n = 0; n < at.length / 3; n += 1) side.set([uv[n * 2], uv[n * 2 + 1], normal[n * 3], normal[n * 3 + 1], normal[n * 3 + 2]], n * 5);

// One triangle cut where it crosses the circle that parts what turns from what doesn't.
const cut = (triangle, r) => {
  const parts = [[], []]; triangle.forEach((a, n) => { const b = triangle[(n + 1) % 3], out_ = far(a) > r; parts[Number(out_)].push(a); if (out_ !== far(b) > r) { let low = 0, high = 1; const mix = (t) => a.map((v, k) => v + (b[k] - v) * t); for (let k = 0; k < 20; k += 1) { const t = (low + high) / 2; if (far(mix(t)) > r === out_) low = t; else high = t; } const edge = mix(high); parts[0].push(edge); parts[1].push(edge); } });
  return parts.map((ring) => Array.from({ length: Math.max(0, ring.length - 2) }, (_, n) => [ring[0], ring[n + 1], ring[n + 2]]));
};
// Its loose pieces, the largest first, and which of them are left out.
const loose = () => {
  const up = new Uint32Array(at.length / 3).map((_, n) => n), root = (n) => { while (up[n] !== n) { up[n] = up[up[n]]; n = up[n]; } return n; }, join = (a, b) => { const [p, q] = [root(a), root(b)]; if (p !== q) up[q] = p; }, all = arrayOf(indices, Uint32Array), spots = new Map(), found = new Map();
  for (let n = 0; n < all.length; n += 3) { join(all[n], all[n + 1]); join(all[n], all[n + 2]); } for (let n = 0; n < up.length; n += 1) { const key = `${Math.round(at[n * 3] * 1e5)},${Math.round(at[n * 3 + 1] * 1e5)},${Math.round(at[n * 3 + 2] * 1e5)}`; if (spots.has(key)) join(spots.get(key), n); else spots.set(key, n); }
  for (let n = 0; n < up.length; n += 1) { const id = root(n); if (!found.has(id)) found.set(id, { id, many: 0, lo: [9, 9, 9], hi: [-9, -9, -9] }); const one = found.get(id); one.many += 1; for (let k = 0; k < 3; k += 1) { one.lo[k] = Math.min(one.lo[k], at[n * 3 + k]); one.hi[k] = Math.max(one.hi[k], at[n * 3 + k]); } }
  const out_ = new Set([...found.values()].sort((a, b) => b.many - a.many).filter((one, n) => model.leaves(n, one)).map(({ id }) => id)); console.log(`${out_.size} of ${found.size} loose pieces left out`); return all.filter((_, n) => !out_.has(root(all[n - (n % 3)])));
};
const parts = [], blocks = []; let long = 0; const reach = model.scale * 1.25, put = (array) => { const bytes = Buffer.from(array.buffer, array.byteOffset, array.byteLength), pad = Buffer.alloc((4 - (bytes.length % 4)) % 4), from_ = long; blocks.push(bytes, pad); long += bytes.length + pad.length; return from_; };
let list = model.leaves ? loose() : arrayOf(indices, Uint32Array);
for (const [level, many] of LEVELS.entries()) {
  const [thin, off] = MeshoptSimplifier.simplifyWithAttributes(list, at, 3, side, 5, [0.5, 0.5, 0.25, 0.25, 0.25], null, many * 3, 0.05, []); list = thin;
  const triangles = [[], []]; for (let n = 0; n < thin.length; n += 3) { const one = [0, 1, 2].map((k) => { const v = thin[n + k]; return [at[v * 3], at[v * 3 + 1], at[v * 3 + 2], ...side.subarray(v * 5, v * 5 + 5)]; }); if (model.keep && !model.keep(one)) continue; if (model.turns) cut(one, model.turns).forEach((some, k) => triangles[k].push(...some)); else triangles[0].push(one); }
  for (const [turns, some] of triangles.entries()) {
    if (!some.length) continue; const had = new Map(), places = [], ways = [], spots = [], order = new Uint32Array(some.length * 3); let n = 0;
    for (const one of some) for (const v of one) {
      const [x, y, z, u, w, a, b, c] = model.shape ? model.shape(v) : v, l = Math.hypot(a, b, c) || 1, row = [x, -z, y - model.middle].map((q) => Math.round(((q * model.scale) / reach) * 32767)), way = [a, -c, b].map((q) => Math.round((q / l) * 127)), spot = [u, w].map((q) => Math.round(Math.min(1, Math.max(0, q)) * 65535)), key = [...row, ...way, ...spot].join();
      if (!had.has(key)) { had.set(key, had.size); places.push(...row); ways.push(...way, 0); spots.push(...spot); } order[n] = had.get(key); n += 1;
    }
    const kept = order.filter((_, k) => { const f = k - (k % 3); return order[f] !== order[f + 1] && order[f + 1] !== order[f + 2] && order[f] !== order[f + 2]; });
    parts.push({ level, turns: Boolean(turns), points: had.size, corners: kept.length, at: put(Int16Array.from(places)), way: put(Int8Array.from(ways)), spot: put(Uint16Array.from(spots)), order: put(kept) });
  }
  console.log(`${size}, level ${level}: ${thin.length / 3} triangles, at most ${(off * model.scale * 2).toFixed(2)} m off`);
}
const says = Buffer.from(JSON.stringify({ reach, parts })), begins = Buffer.alloc(4), blank = Buffer.alloc((4 - (says.length % 4)) % 4, " "); begins.writeUInt32LE(says.length + blank.length); fs.writeFileSync(path.join(out, `${size}.bin`), Buffer.concat([begins, says, blank, ...blocks]));
const stuff = json.materials[material], pictures = { skin: stuff.pbrMetallicRoughness.baseColorTexture, rough: stuff.pbrMetallicRoughness.metallicRoughnessTexture, bumps: stuff.normalTexture };
for (const [name, { index }] of Object.entries(pictures)) await sharp(viewOf(json.images[json.textures[index].source].bufferView)).resize(name === "rough" ? 1024 : 2048).webp({ quality: name === "bumps" ? 88 : 82 }).toFile(path.join(out, `${size}-${name}.webp`));
