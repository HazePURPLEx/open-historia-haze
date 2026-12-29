/*! Open Historia — makes the cast iron and the rock of the Hurn's canyon city light enough for the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// npm i --no-save meshoptimizer && node scripts/space-age/hold/casts.mjs      Gives public/space-age/hold/casts.bin, which src/Game/Space/walk/hold/casts.js reads. Half a minute.
// Each net is worked out finely from its rule (faces.js) or from the plan (walls.js), then thinned to several finenesses: no point is moved, only left out, so that all of them share one list of points.
import fs from "node:fs";
import { MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";
import { Color } from "three";
import { CASTS, STRIDE } from "../../../src/Game/Space/walk/hold/casts.js";
import { HUES } from "../../../src/Game/Space/walk/hold/look.js";
import { pieces } from "../../../src/Game/Space/walk/many.js";
import { beast, helm, shoulder } from "./faces.js";
import { canyon } from "./walls.js";

await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
const hues = Object.keys(HUES), tones = hues.map((hue) => new Color(HUES[hue])), nets = [], blocks = []; let long = 0;
const put = (bytes) => { const at = long; blocks.push(Buffer.from(bytes)); long += bytes.length; return { at, long: bytes.length }; };
/** `wants`: for each fineness [how many triangles (0: as few as go), how many metres off it may be at most]; `own`: how much its corners' own directions count. */
const add = (name, net, wants, { edge = false, own = 0.5 } = {}) => {
  const { position, normal, tint, stuff } = net.attributes, many = position.count, index = net.index.array, how = new Float32Array(many * 6), hue = new Uint8Array(many), far = MeshoptSimplifier.getScale(position.array, 3);
  for (let n = 0; n < many; n += 1) { let least = 1e9; tones.forEach((t, k) => { const off = Math.abs(t.r - tint.array[n * 3]) + Math.abs(t.g - tint.array[n * 3 + 1]) + Math.abs(t.b - tint.array[n * 3 + 2]); if (off < least) { least = off; hue[n] = k; } }); how.set([normal.array[n * 3], normal.array[n * 3 + 1], normal.array[n * 3 + 2], hue[n] / 4, stuff.array[n * 4] / 4, stuff.array[n * 4 + 1]], n * 6); }
  let last = index; const levels = wants.map(([corners, off], k) => { const [thin] = MeshoptSimplifier.simplifyWithAttributes(last, position.array, 3, how, 6, [...Array(3).fill([own].flat()[k] ?? own), 1, 1, edge ? 0.5 : 0], null, Math.min(last.length, corners * 3), off / far, edge ? ["LockBorder"] : []); last = thin.length ? thin : last; return Uint32Array.from(last); });
  // (Only the points that the finest needs, in the order in which they are used.)
  const [order, used] = MeshoptEncoder.reorderMesh(levels[0], true, true), to = new Map(); for (let n = 0; n < order.length; n += 1) if (order[n] < used) to.set(n, order[n]);
  const from = levels[0], kept = new Int32Array(used); if (from.length) { for (const [n, m] of to) kept[m] = n; } const lists = levels.map((row, k) => { const own_ = Uint32Array.from(row); if (k) for (let n = 0; n < own_.length; n += 1) own_[n] = to.get(own_[n]); return own_; });
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], skin = [1e9, -1e9, 1e9, -1e9]; for (const n of kept) { for (let k = 0; k < 3; k += 1) { lo[k] = Math.min(lo[k], position.array[n * 3 + k]); hi[k] = Math.max(hi[k], position.array[n * 3 + k]); } const [u, v] = [stuff.array[n * 4 + 2], stuff.array[n * 4 + 3]]; skin[0] = Math.min(skin[0], u); skin[1] = Math.max(skin[1], u); skin[2] = Math.min(skin[2], v); skin[3] = Math.max(skin[3], v); }
  const size = hi.map((v, k) => v - lo[k] || 1), spread = [skin[0], skin[1] - skin[0] || 1, skin[2], skin[3] - skin[2] || 1], raw = new Uint8Array(used * STRIDE), see = new DataView(raw.buffer), part = (v, a, b) => Math.round(((v - a) / b) * 65535);
  kept.forEach((n, m) => { const o = m * STRIDE; for (let k = 0; k < 3; k += 1) { see.setUint16(o + k * 2, part(position.array[n * 3 + k], lo[k], size[k]), true); see.setInt8(o + 8 + k, Math.round(normal.array[n * 3 + k] * 127)); } raw[o + 6] = stuff.array[n * 4] - 200; raw[o + 7] = hue[n]; raw[o + 11] = Math.round(stuff.array[n * 4 + 1] * 255); see.setUint16(o + 12, part(stuff.array[n * 4 + 2], spread[0], spread[1]), true); see.setUint16(o + 14, part(stuff.array[n * 4 + 3], spread[2], spread[3]), true); });
  nets.push({ name, many: used, ...put(MeshoptEncoder.encodeVertexBuffer(raw, used, STRIDE)), lo, size, skin: spread, levels: lists.map((row) => ({ corners: row.length, ...put(MeshoptEncoder.encodeIndexBuffer(new Uint8Array(row.buffer), row.length, 4)) })) }); return [index.length / 3, ...lists.map((row) => row.length / 3)];
};
for (const [name, one] of Object.entries(CASTS)) {
  if (name === "beast") { const [head, fangs] = beast(0.08); console.log(name, add(name, head, [[15000, 0.03], [3600, 0.12], [700, 0.5]]), add(name, fangs, [[1500, 0.02], [420, 0.06], [110, 0.3]])); continue; }
  if (name === "helm") { const [head, teeth] = helm(0.62); console.log(name, add(name, head, [[52000, 0.25]]), add(name, teeth, [[2600, 0.1]])); continue; }
  const { rx, ry, rz, points = Math.max(3, Math.round(rx * 0.9)), lift = 0.18 + rx * 0.02, ...more } = one, great = name === "forge" || name === "hall", whole = name === "arm" || name === "elbow";
  console.log(name, add(name, shoulder({ rx, ry, rz, y0: 0, points, lift, cell: whole ? 0.32 : great ? 0.16 : 0.17 * Math.max(1, rx / 5), ...more }), great ? [[11000, 0.04], [2600, 0.15], [500, 0.6]] : whole ? [[7000, 0.12]] : [[4600, 0.05], [1200, 0.16], [260, 0.6]]));
}
const rock = canyon(); for (const [name, wants] of [["near", [[0, 0.14], [0, 0.5]]], ["far", [[0, 1.2]]]]) { const sum = [0, 0, 0]; for (const net of rock[name]) for (const one of name === "near" ? pieces(net, 60) : [net]) add(name, one, wants, { edge: true, own: [0.45, 0.25] }).forEach((v, k) => { sum[k] += v; }); console.log(name, sum); }
const head = Buffer.from(JSON.stringify({ hues, nets })), size = Buffer.alloc(4); size.writeUInt32LE(head.length); fs.writeFileSync(new URL("../../../public/space-age/hold/casts.bin", import.meta.url), Buffer.concat([size, head, ...blocks])); console.log(Math.round((head.length + long) / 1024), "KB");
