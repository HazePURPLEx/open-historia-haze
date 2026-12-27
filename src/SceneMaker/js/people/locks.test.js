// Run: node --test js/people/locks.test.js
import test from "node:test"; import assert from "node:assert/strict"; import { aside, atNape, following, throughNeck } from "./drape.js";
// Two locks, one down to her chest and one that ends beside her chin, over a flat chest that goes with bone 2 (bone 0 is her head, bone 1 her arm)
const lock = (x, low, high) => { const P = [], n = 20; for (let i = 0; i <= n; i++) for (const s of [0, .01]) P.push(x + s, high + (low - high) * i / n, .1); return P; }, tris = (from) => Array.from({ length: 20 }, (_, i) => [0, 1, 2, 1, 3, 2].map((v) => from + i * 2 + v)).flat();
const hair = Float32Array.from([...lock(0, 1.1, 1.7), ...lock(.1, 1.52, 1.7)]), T = Uint16Array.from([...tris(0), ...tris(42)]), chest = [], I = new Uint8Array(84 * 4), W = Uint8Array.from({ length: 84 * 4 }, (_, i) => (i % 4 ? 0 : 255)); for (let x = -.2; x < .3; x += .02) for (let y = 1; y < 1.46; y += .02) chest.push(x, y, .09);
const n = chest.length / 3, skin = { pos: Float32Array.from(chest), I: Uint8Array.from({ length: n * 4 }, (_, i) => (i % 4 ? 0 : 1)), W: Uint8Array.from({ length: n * 4 }, (_, i) => (i % 4 ? 0 : 255)) }, done = (g) => { let r = g.next(); while (!r.done) r = g.next(); return r.value; };
test("a lock that lies on her goes with what is under it, and a short one with her head", () => {
  const b = done(following(hair, 1.45, [skin], I, W, [0, 2, 2, 3], T, 0)), share = (v, bone) => [0, 1, 2, 3].reduce((s, e) => s + (b.I[v * 4 + e] === bone ? b.W[v * 4 + e] : 0), 0);
  assert.equal(share(0, 0), 255); assert.equal(share(40, 2), 255); for (let v = 2; v < 42; v += 2) assert.ok(share(v, 0) <= share(v - 2, 0)); for (let v = 42; v < 84; v++) assert.equal(share(v, 0), 255); for (let v = 0; v < 84; v++) assert.equal(share(v, 0) + share(v, 2), 255);
});
test("a lock that could only be laid far to the side is left out, whole", () => { const laid = hair.slice(); laid[40 * 3] += .07; const off = aside(hair, laid, T); assert.ok(off.slice(0, 42).every((v) => v === 1) && off.slice(42).every((v) => v === 0)); assert.equal(aside(hair, hair, T), null); });
test("a lock whose ends go that far out over her shoulder, above her chest, stays", () => { const laid = hair.slice(); laid[40 * 3] += .07; const y = hair[40 * 3 + 1]; assert.equal(aside(hair, laid, T, y - .001), null); assert.ok(aside(hair, laid, T, y + .001)); });
test("a lock that was grown through the inside of her neck is left out from there down, what covers her crown stays, and so does a lock beside it or behind it", () => {
  const pos = [], nor = []; for (let y = 1.4; y < 1.62; y += .01) for (let a = 0; a < 48; a++) { const t = a / 48 * Math.PI * 2; pos.push(Math.cos(t) * .05, y, Math.sin(t) * .05); nor.push(Math.cos(t), 0, Math.sin(t)); }
  const grown = Float32Array.from([...lock(0, 1.3, 1.7), ...lock(.06, 1.3, 1.7)]), body = { pos: Float32Array.from(pos), nor: Float32Array.from(nor) }, at = (z) => grown.map((v, i) => (i % 3 === 2 ? z : v));
  const off = throughNeck(at(.01), body, 1.5, T); for (let i = 0; i < 42; i++) assert.equal(off[i], grown[i * 3 + 1] < 1.56 ? 1 : 0); assert.ok(off.slice(42).every((v) => v === 0));
  assert.equal(throughNeck(at(-.07), body, 1.5, T), null); assert.equal(throughNeck(at(.045), body, 1.5, T), null);
});
test("a braid down her back that starts in the back half of her neck stays, and a short lock from there does not", () => {
  const pos = [], nor = []; for (let y = 1.4; y < 1.62; y += .01) for (let a = 0; a < 48; a++) { const t = a / 48 * Math.PI * 2; pos.push(Math.cos(t) * .05, y, Math.sin(t) * .05); nor.push(Math.cos(t), 0, Math.sin(t)); }
  const body = { pos: Float32Array.from(pos), nor: Float32Array.from(nor) }, at = (low) => Float32Array.from([...lock(-.005, low, 1.7), ...lock(.2, low, 1.7)]).map((v, i) => (i % 3 === 2 ? -.025 : v));
  assert.equal(throughNeck(at(1.2), body, 1.5, T), null); assert.ok(throughNeck(at(1.45), body, 1.5, T)?.some((v) => v));
});
test("short hair at the nape goes with the skin it lies on, and what stands off it or is higher up goes with the head", () => {
  const pos = [], SI = [], SW = []; for (let y = 1.5; y < 1.7; y += .01) for (let x = -.04; x <= .04; x += .01) { const neck = Math.round(255 * Math.min(1, Math.max(0, (1.62 - y) / .1))); pos.push(x, y, -.05); SI.push(9, 7, 0, 0); SW.push(255 - neck, neck, 0, 0); }
  const hair = [0, 1.56, -.053, 0, 1.56, -.085, 0, 1.68, -.053], I = [9, 0, 0, 0, 9, 0, 0, 0, 9, 0, 0, 0], W = [255, 0, 0, 0, 255, 0, 0, 0, 255, 0, 0, 0], got = atNape(hair, { pos, I: SI, W: SW }, I, W, 1.66), of = (i, b) => [0, 1, 2, 3].reduce((v, e) => v + (got.I[i * 4 + e] === b ? got.W[i * 4 + e] : 0), 0);
  assert.ok(Math.abs(of(0, 7) - 153) < 8, `${of(0, 7)}`); assert.equal(of(1, 9), 255); assert.equal(of(2, 9), 255); for (let i = 0; i < 3; i++) assert.equal([0, 1, 2, 3].reduce((v, e) => v + got.W[i * 4 + e], 0), 255);
});
