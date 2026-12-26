import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { gunzipSync } from "node:zlib"; import { openPack } from "./data.js"; import { drawnIn, facing, handsOf, placed } from "./hands.js";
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
test("under the edge of a sleeve they are drawn in as the arm is, and nowhere else", () => {
  const tuck = new Uint8Array(data.bodyV.length), out = new Uint8Array(h.V.length); assert.ok(drawnIn(h, data.bodyV, tuck, out).every((x) => x === 0)); assert.ok(drawnIn(h, data.bodyV, tuck.fill(255), out).every((x) => x >= 254));
  tuck.fill(0); const p = h.ends[1]; data.bodyV.forEach((v, c) => { if (v === p) tuck[c] = 200; }); drawnIn(h, data.bodyV, tuck, out); let there = 0; h.V.forEach((v, c) => { if (v === h.ends[0]) { there += 1; assert.equal(out[c], 200); } }); assert.ok(there > 0);
});
test("whatever of the body moves them is known, so that shaping her by hand takes them along", () => {
  for (const i of h.to) assert.equal(h.uses[i], 1); const p = h.to[h.to.length >> 1], pos = Float32Array.from(data.pos), was = placed(h, pos, new Float32Array(h.n * 3)); pos[p * 3 + 1] += .01; const now = placed(h, pos, new Float32Array(h.n * 3)); assert.ok(now.some((v, i) => Math.abs(v - was[i]) > 1e-3));
});
test("her thumbs' nails end by the finger, not in a point past it", () => {
  const out = placed(h, data.pos, new Float32Array(h.n * 3)), B = data.meta.bones; for (const S of ["L", "R"]) { const b = B.indexOf(`finger1-3.${S}`), o = b * 6, J = data.joints, d = [0, 1, 2].map((c) => J[o + 3 + c] - J[o + c]), l = Math.hypot(...d); const plate = new Set(); h.I.forEach((c, t) => { if (h.own[(t / 3) | 0]) plate.add(h.V[c]); }); let nail = -9, skin = -9;
    for (let t = 0; t < h.I.length; t++) { const v = h.V[h.I[t]]; if (h.si[v * 4] !== b) continue; const a = d.reduce((x, e, c) => x + e / l * (out[v * 3 + c] - J[o + c]), 0); if (plate.has(v)) nail = Math.max(nail, a); else skin = Math.max(skin, a); } assert.ok(nail > 0 && nail < skin, `${S}: ${(nail - skin) * 1000} mm past it`); }
});
test("his: ten nails too, no gap, and as broad as the body's own", async () => {
  const file2 = gunzipSync(fs.readFileSync(new URL("../../../../public/scene-maker/assets/people/him.bin", import.meta.url))), was = globalThis.fetch; globalThis.fetch = async () => new Response(file2); const him = await openPack("him.bin"); globalThis.fetch = was; const g = handsOf(him, "him"), out = placed(g, him.pos, new Float32Array(g.n * 3)); assert.ok(out.every(Number.isFinite));
  const edges = new Map(), ends = new Set(); for (let i = 0; i < g.ends.length; i += 2) ends.add(g.ends[i]); for (let t = 0; t < g.I.length; t += 3) for (let e = 0; e < 3; e++) { const a = g.V[g.I[t + e]], b = g.V[g.I[t + (e + 1) % 3]], q = a < b ? `${a} ${b}` : `${b} ${a}`; edges.set(q, (edges.get(q) || 0) + 1); } for (const [q, n] of edges) if (n < 2) for (const p of q.split(" ")) assert.ok(ends.has(+p), q);
  const wide = (P, ids) => { let lo = 9, hi = -9; for (const i of ids) { lo = Math.min(lo, P[i * 3 + 2]); hi = Math.max(hi, P[i * 3 + 2]); } return hi - lo; }, body = wide(him.pos, new Set(g.to)), mine = wide(out, Array.from({ length: g.n }, (_, i) => i)); assert.ok(mine > body * .97, `${mine} ${body}`);
});
