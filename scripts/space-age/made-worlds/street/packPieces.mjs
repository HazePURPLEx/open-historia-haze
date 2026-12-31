/*! Open Historia — made worlds: puts the single things of the dusk street into one file for the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node packPieces.mjs <folder of pieces.py> <out.bin>      Needs meshoptimizer (MESHOPT: its node_modules folder). Each thing in up to four finenesses, its light with it. made/street/laid.js reads it.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";
import { stepped } from "../../../../src/Game/Space/made/street/laid.js";

const [folder, out] = process.argv.slice(2), { MeshoptSimplifier: simple } = await import(process.env.MESHOPT ? pathToFileURL(path.join(process.env.MESHOPT, "meshoptimizer/index.js")).href : createRequire(import.meta.url).resolve("meshoptimizer")); await simple.ready;
// What share of its triangles each has in its finenesses (how far each is seen: laid.js, LAID).
const AS = { shellseat: [1, 0.35, 0.10, 0.03], shell: [0.7, 0.18, 0.05, 0.008], stripend: [1, 0.4, 0.16, 0.12], strip: [0.5, 0.13, 0.036, 0.004], isle: [0.5, 0.16, 0.05, 0.008], cafe: [0.65, 0.22, 0.07, 0.014], coraltable: [1, 0.4, 0.12, 0.05], bellroof: [1, 0.4, 0.15, 0.06], seabell: [1, 0.45, 0.16, 0.06], lamppost: [1, 0.30, 0.09, 0.02], pillar: [1, 0.35, 0.09, 0.02], clampot: [1, 0.45, 0.16, 0.06], reeflanding: [1, 0.4, 0.12, 0.05], landbud: [1, 0.45, 0.16, 0.06], quaywall: [1, 0.4, 0.14, 0.05], lightveil: [1, 0.5, 0.2, 0.08], belltree: [1, 0.5, 0.22, 0.10], planter: [1, 0.35, 0.11, 0.03], boat: [1, 0.36, 0.10, 0.03] };
const LEAF = 3, GLOW = 2, KEYS = [["p", 3], ["n", 3], ["dye", 3], ["glow", 3], ["light", 3], ["open", 1], ["rough", 1], ["sway", 1], ["mat", 1]];
const read = (file) => { const b = fs.readFileSync(file), long = b.readUInt32LE(0), say = JSON.parse(b.subarray(4, 4 + long)), all = new Uint8Array(b).buffer; let at = 4 + long; const q = { ...say }; for (const [key, wide] of KEYS) { q[key] = new Float32Array(all, at, say.points * wide); at += say.points * wide * 4; } q.t = new Uint32Array(all, at, say.corners);
  // (A leaf right beside a lamp doesn't glare.)
  for (let n = 0; n < say.points; n += 1) if (q.mat[n] === LEAF) { const o = n * 3, m = Math.max(q.light[o], q.light[o + 1], q.light[o + 2]); if (m > 0.12) { const k = (0.12 + 0.08 * (1 - Math.exp((0.12 - m) / 0.4))) / m; for (let c = 0; c < 3; c += 1) q.light[o + c] *= k; } } return q;
};

/** Of what grows, every so many-th leaf, larger by as much (never by more than a third: these are big cups, not blades of grass); `parts`: which leaf each point belongs to. */
const thinned = (q, t, share) => {
  const up = Uint32Array.from({ length: q.points }, (_, n) => n), top = (n) => { while (up[n] !== n) { up[n] = up[up[n]]; n = up[n]; } return n; }; for (let n = 0; n < t.length; n += 3) { const a = top(t[n]); up[top(t[n + 1])] = a; up[top(t[n + 2])] = a; }
  const own = new Map(); for (let n = 0; n < t.length; n += 3) { const a = top(t[n]); if (!own.has(a)) own.set(a, []); own.get(a).push(t[n], t[n + 1], t[n + 2]); } const kept = [], grown = new Map(); let sum = 0; const wide = Math.min(1.33, share ** -0.5);
  for (const list of own.values()) { sum += share; if (sum < 1) continue; sum -= 1; const mid = [0, 1, 2].map((c) => list.reduce((s, i) => s + q.p[i * 3 + c], 0) / list.length); for (const i of new Set(list)) grown.set(i, mid.map((m, c) => m + (q.p[i * 3 + c] - m) * wide)); kept.push(...list); }
  return [kept, grown];
};
const level = (q, share) => {
  const kind = (n) => q.mat[q.t[n]], leaves = [], rest = []; for (let n = 0; n < q.t.length; n += 3) (kind(n) === LEAF ? leaves : rest).push(q.t[n], q.t[n + 1], q.t[n + 2]); let hard = rest, grown = new Map(), soft = leaves;
  if (share < 1) {
    // (Light and colour count as much as shape: else the glow of a shell would be torn where points go.)
    const with_ = new Float32Array(q.points * 10); for (let n = 0; n < q.points; n += 1) { for (let c = 0; c < 3; c += 1) { with_[n * 10 + c] = q.n[n * 3 + c]; with_[n * 10 + 3 + c] = Math.sqrt(q.light[n * 3 + c] + q.glow[n * 3 + c] * (q.mat[n] === GLOW)); with_[n * 10 + 6 + c] = Math.sqrt(q.dye[n * 3 + c]); } with_[n * 10 + 9] = q.open[n]; }
    const plainer = (list, many) => (list.length ? simple.simplifyWithAttributes(new Uint32Array(list), q.p, 3, with_, 10, [0.25, 0.25, 0.25, 0.8, 0.8, 0.8, 0.5, 0.5, 0.5, 0.5], null, Math.floor(many / 3) * 3, 1, ["Prune"])[0] : []); hard = plainer(rest, rest.length * share);
    [soft, grown] = thinned(q, leaves, share > 0.08 ? 1 : share > 0.015 ? 0.75 : 0.45); soft = plainer(soft, leaves.length * share);
  }
  // (Only the points that are still wanted, in the order in which they come.)
  const t = [...hard, ...soft], as = new Map(), order = []; const index = Uint32Array.from(t, (n) => { if (!as.has(n)) { as.set(n, order.length); order.push(n); } return as.get(n); }); return { order, index, at: (n) => grown.get(n) || q.p.subarray(n * 3, n * 3 + 3) };
};

const things = [], chunks = []; let from = 0; const byte = (v) => Math.max(0, Math.min(255, Math.round(v * 255)));
for (const name of fs.readdirSync(folder).filter((one) => one.endsWith(".bin")).sort()) {
  const q = read(path.join(folder, name)), as = AS[Object.keys(AS).find((key) => q.name.startsWith(key))], finenesses = [];
  for (const share of as) {
    const { order, index, at } = level(q, share), m = order.length, low = [1e9, 1e9, 1e9], high = [-1e9, -1e9, -1e9]; for (const n of order) at(n).forEach((v, c) => { low[c] = Math.min(low[c], v); high[c] = Math.max(high[c], v); }); const size = low.map((v, c) => Math.max(1e-3, high[c] - v));
    const place = new Uint16Array(m * 3), bytes = new Uint8Array(m * 16); order.forEach((n, i) => {
      at(n).forEach((v, c) => { place[i * 3 + c] = Math.round(((v - low[c]) / size[c]) * 65535); }); const o = i * 16, l = [0, 1, 2].map((c) => Math.sqrt(q.light[n * 3 + c])), most = Math.max(...l, 1e-3), s = Math.ceil(Math.min(1, most / 4) * 255) / 255, glows = q.mat[n] === GLOW, leaf = q.mat[n] === LEAF, grey = leaf ? 0.3 * q.dye[n * 3] + 0.6 * q.dye[n * 3 + 1] + 0.1 * q.dye[n * 3 + 2] : 0, hue = [0, 1, 2].map((c) => (glows ? q.glow[n * 3 + c] : leaf ? [0.50, 0.60, 0.80][c] * (0.68 * q.dye[n * 3 + c] + 0.32 * grey) : q.dye[n * 3 + c])), k = glows ? Math.max(...hue, 1e-3) : 1;
      for (let c = 0; c < 3; c += 1) { bytes[o + c] = Math.round(q.n[n * 3 + c] * 127) & 255; bytes[o + 4 + c] = byte(Math.sqrt(Math.min(1, hue[c] / k))); bytes[o + 8 + c] = byte(l[c] / (s * 4)); } bytes[o + 3] = q.mat[n]; bytes[o + 7] = byte(q.sway[n]); bytes[o + 11] = byte(s); bytes[o + 12] = byte(q.open[n]); bytes[o + 13] = byte(q.rough[n]);
    });
    const packed = [stepped(place, 3), stepped(bytes, 16), stepped(Uint16Array.from(index), 1)], big = m > 65535; if (big) packed.push(Uint8Array.from(index, (n) => n >> 16)); /* (Of more than 65,535 points: a third byte for each corner, behind the two others.) */ finenesses.push({ at: from, points: m, corners: index.length, ...(big && { big }), low: low.map((v) => +v.toFixed(4)), size: size.map((v) => +v.toFixed(4)) }); for (const c of packed) { chunks.push(c); from += c.length; }
  }
  things.push({ name: q.name, finenesses }); console.log(q.name, finenesses.map((f) => `${f.points} points ${f.corners / 3} triangles`).join(", "));
}
let head = Buffer.from(JSON.stringify(things)); head = Buffer.concat([head, Buffer.alloc((4 - (head.length % 4)) % 4, 32)]); const long = Buffer.alloc(4); long.writeUInt32LE(head.length); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, gzipSync(Buffer.concat([long, head, ...chunks]), { level: 9 })); console.log(out, (fs.statSync(out).size / 1e6).toFixed(2), "MB");
