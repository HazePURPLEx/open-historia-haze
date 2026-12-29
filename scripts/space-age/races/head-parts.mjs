// node scripts/space-age/races/head-parts.mjs <head.json> <head key> <out.bin>   Says of each point of a head of the scene maker's whether it is skin (100), hair (0) or a jewel (200), and what lies between.
// <head.json> is what the design's own-head.py and own-head-parts.py wrote down of the same Meshy file: `rest`, `skin`, `jewel`, `ix`.
import fs from "node:fs"; import { openPack } from "../../../src/SceneMaker/js/people/data.js";
const [from, key, out] = process.argv.slice(2), o = JSON.parse(fs.readFileSync(from)), dir = new URL("../../../public/scene-maker/assets/people/", import.meta.url), row = JSON.parse(fs.readFileSync(new URL("../../../tools/scene-maker-heads/heads.json", import.meta.url)))[key];
globalThis.fetch = async (url) => new Response(fs.readFileSync(url)); const H = await openPack(new URL(`${key}.head.bin`, dir)), n = H.pos.length / 3, [ex, ey] = row.eye, [, nz] = row.neck, mid = row.middle || 0;
const cell = 0.02, name = (x, y, z) => `${Math.floor(x / cell)},${Math.floor(y / cell)},${Math.floor(z / cell)}`, boxes = new Map(), gems = new Set(o.jewel.flatMap((f) => [o.ix[f * 3], o.ix[f * 3 + 1], o.ix[f * 3 + 2]]));
for (let k = 0; k < o.skin.length; k += 1) { const at = name(o.rest[k * 3], o.rest[k * 3 + 1], o.rest[k * 3 + 2]); if (!boxes.has(at)) boxes.set(at, []); boxes.get(at).push(k); }
// (The head counts in half the distance between the eyes, y up and z ahead; the design's file has z up and -y ahead.)
const parts = new Uint8Array(n); let lost = 0, far = 0;
for (let i = 0; i < n; i += 1) {
  const x = H.pos[i * 3] * ex + mid, z = H.pos[i * 3 + 1] * ex + ey, y = -(H.pos[i * 3 + 2] * ex + nz); let best = 1, at = -1;
  for (let a = -1; a < 2; a += 1) for (let b = -1; b < 2; b += 1) for (let c = -1; c < 2; c += 1) for (const k of boxes.get(name(x + a * cell, y + b * cell, z + c * cell)) || []) { const d = (o.rest[k * 3] - x) ** 2 + (o.rest[k * 3 + 1] - y) ** 2 + (o.rest[k * 3 + 2] - z) ** 2; if (d < best) { best = d; at = k; } }
  if (at < 0) lost += 1; else far = Math.max(far, best); parts[i] = at < 0 ? (z < -0.6 ? 100 : 0) : gems.has(at) ? 200 : Math.round(o.skin[at] * 100);
}
fs.writeFileSync(out, parts); console.log(n, "points,", lost, "found nowhere, farthest", Math.sqrt(far).toFixed(4));
