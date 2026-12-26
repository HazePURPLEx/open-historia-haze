import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { gunzipSync } from "node:zlib"; import { openPack } from "./data.js"; import { facing, handsOf, placed } from "./hands.js";
const file = gunzipSync(fs.readFileSync(new URL("../../../../public/scene-maker/assets/people/her.bin", import.meta.url))), real = globalThis.fetch; globalThis.fetch = async () => new Response(file); const data = await openPack("her.bin"); globalThis.fetch = real; const h = handsOf(data);
test("her hands have no gap: every edge has a triangle on both sides, but for the ring round each arm, which is the body's own", () => {
  const edges = new Map(), k = (a, b) => (a < b ? `${a} ${b}` : `${b} ${a}`); for (let t = 0; t < h.I.length; t += 3) for (let e = 0; e < 3; e++) { const q = k(h.V[h.I[t + e]], h.V[h.I[t + (e + 1) % 3]]); edges.set(q, (edges.get(q) || 0) + 1); }
  const body = new Set(); for (let k2 = 0; k2 < h.ends.length; k2 += 2) body.add(h.ends[k2]); for (const [q, n] of edges) { if (n > 1) continue; for (const p of q.split(" ")) assert.ok(body.has(+p), q); }
  const out = placed(h, data.pos, new Float32Array(h.n * 3)); for (let i = 0; i < h.ends.length; i += 2) for (let c = 0; c < 3; c++) assert.ok(Math.abs(out[h.ends[i] * 3 + c] - data.pos[h.ends[i + 1] * 3 + c]) < 1e-6);
});
test("ten nails; every point goes with its bones; nothing is lost in the sums", () => {
  const out = placed(h, data.pos, new Float32Array(h.n * 3)), nor = facing(h, out, new Float32Array(h.V.length * 3)); assert.ok(out.every(Number.isFinite) && nor.every(Number.isFinite)); for (let i = 0; i < h.sw.length; i += 4) assert.equal(h.sw[i] + h.sw[i + 1] + h.sw[i + 2] + h.sw[i + 3], 255);
  const next = new Map(); for (let t = 0; t < h.I.length; t += 3) if (h.own[t / 3]) for (let e = 0; e < 3; e++) { const a = h.I[t + e]; for (let f = 1; f < 3; f++) next.set(a, [...(next.get(a) || []), h.I[t + (e + f) % 3]]); } let many = 0; const left = new Set(next.keys()); while (left.size) { many++; const go = [left.values().next().value]; while (go.length) { const x = go.pop(); if (left.delete(x)) go.push(...next.get(x)); } } assert.equal(many, 10);
});
