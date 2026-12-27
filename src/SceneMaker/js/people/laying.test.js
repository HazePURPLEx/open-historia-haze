import test from "node:test"; import assert from "node:assert/strict"; import { drape, following } from "./drape.js"; import { beside, laying } from "./laying.js";
// A wall of a chest at z = 0 with one bone, and three locks that hang into it.
const work = () => { const P = [], N = []; for (let x = -.2; x <= .2; x += .01) for (let y = 0; y <= .4; y += .01) { P.push(x, y, 0); N.push(0, 0, 1); } const hair = []; for (const x of [-.02, 0, .02]) for (let y = .5; y > .1; y -= .02) hair.push(x, y, -.004); const n = hair.length / 3, tris = []; for (let l = 0; l < 3; l++) for (let i = 0; i < n / 3 - 2; i++) tris.push(l * n / 3 + i, l * n / 3 + i + 1, l * n / 3 + i + 2);
  const body = { pos: Float32Array.from(P), nor: Float32Array.from(N) }, m = P.length / 3, I = new Uint8Array(m * 4), W = new Uint8Array(m * 4); for (let i = 0; i < m; i++) { I[i * 4] = 1; W[i * 4] = 255; } const hI = new Uint8Array(n * 4), hW = new Uint8Array(n * 4); for (let i = 0; i < n; i++) hW[i * 4] = 255;
  return { hair: Float32Array.from(hair), rests: new Float32Array(n), on: [body], top: .35, skins: [{ pos: body.pos, I, W }], I: hI, W: hW, as: [0, 1], tris: Uint16Array.from(tris), head: 0 }; };
const all = (g) => { let r = g.next(); while (!r.done) r = g.next(); return r.value; };
test("laying is the hair moved out and then hung on what it lies on, and nothing else", () => {
  const a = work(), b = work(), bones = all(laying(a)); drape(b.hair, b.on, b.top, b.rests, b.top, b.tris); assert.deepEqual(a.hair, b.hair); assert.deepEqual(a.rests, b.rests); assert.deepEqual(bones, all(following(b.hair, b.top, b.skins, b.I, b.W, b.as, b.tris, b.head)));
  assert.ok(a.hair.some((v, i) => i % 3 === 2 && v > .004), "it lies on her"); assert.ok([...bones.I].includes(1), "and goes with her");
});
test("where there is no worker the page does it", () => assert.equal(beside(work()), null));
test("the worker gives the same, leaves what is dropped, and says what went wrong", async () => {
  const told = []; let heard = null; const wait = (n) => new Promise((r) => { const see = () => (told.length >= n ? r() : heard = see); see(); });
  globalThis.postMessage = (d) => { told.push(d); heard?.(); }; await import("./laying-worker.js"); const say = (data) => globalThis.onmessage({ data }), a = work(), b = work(), bones = all(laying(b));
  const clock = performance.now; let t = 0; performance.now = () => (t += 30);   // (as slow as real hair: it stops for breath, and hears what is dropped)
  say({ id: 1, work: a }); say({ id: 2, work: work() }); say({ drop: 2 }); say({ id: 3, work: { hair: null } }); say({ id: 4, work: work() }); say({ id: 5, work: work() }); say({ drop: 5 }); await wait(3); performance.now = clock;
  assert.deepEqual(told.map((d) => d.id), [1, 3, 4]); assert.deepEqual(told[0].hair, b.hair); assert.deepEqual(told[0].bones, bones); assert.ok(told[1].error); assert.deepEqual(told[2].hair, b.hair);
});
test("a close cut lies on nothing: it stays where it is, with its own bones (a shirt's collar pushed the stubble at his nape out into the air)", () => {
  const a = { ...work(), on: [] }, was = a.hair.slice(), bones = all(laying(a)); assert.deepEqual(a.hair, was); assert.ok(a.rests.every((v) => !v)); assert.equal(bones.I, a.I); assert.equal(bones.W, a.W);
});
