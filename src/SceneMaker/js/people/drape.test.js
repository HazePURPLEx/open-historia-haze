import { test } from "node:test"; import assert from "node:assert/strict"; import { drape, middles, standing, turned } from "./drape.js";
const wall = () => { const pos = [], nor = []; for (let x = -.1; x <= .1; x += .005) for (let y = 0; y <= .4; y += .005) { pos.push(x, y, 0); nor.push(0, 0, 1); } return { pos, nor }; };
test("hair inside a chest comes to lie on it, in the same order", () => { const h = [0, .2, -.02, 0, .2, -.005, 0, .2, .01, 0, .2, .2]; drape(h, [wall()], .35); assert.ok(h[2] >= .004 && h[2] <= h[5] + .001 && h[5] < h[8] && h[8] < .035); assert.equal(h[11], .2); });
test("what is above the neck stays as it was", () => { const h = [0, .39, -.02]; drape(h, [wall()], .35); assert.deepEqual(h, [0, .39, -.02]); });
test("a whole width of a plait asks at its own middle, and what is no plait where it is", () => {
  const hair = [], of = []; for (const [l, x] of [[0, .10], [1, -.10]]) for (let y = 0; y <= .4; y += .01) for (const w of [-.015, .015]) { hair.push(x + w, y, .05 + w); of.push(l * 2); }
  const fringe = hair.length / 3; hair.push(.03, .5, .1, .04, .45, .1); of.push(1, 1); const got = middles(hair, of);
  for (let i = 0; i < fringe; i++) { assert.ok(Math.abs(got[i * 3] - (of[i] ? -.10 : .10)) < .002 && Math.abs(got[i * 3 + 2] - .05) < .002, `${[...got.slice(i * 3, i * 3 + 3)]}`); assert.equal(got[i * 3 + 1], Math.fround(hair[i * 3 + 1])); }
  assert.deepEqual([...got.slice(fringe * 3)], [...Float32Array.from(hair.slice(fringe * 3))]);
});
// A round neck, 5 cm wide, with cloth round it 2 cm further out that has an inside and an outside and comes up to `tall`
const ring = (r, from, to, out) => { const pos = [], nor = []; for (let y = from; y <= to; y += .01) for (let a = 0; a < 60; a++) { const t = a / 30 * Math.PI, x = Math.sin(t), z = Math.cos(t); pos.push(x * r, y, z * r); nor.push(x * out, 0, z * out); } return { pos, nor }; }, both = (a, b) => ({ pos: [...a.pos, ...b.pos], nor: [...a.nor, ...b.nor] }), neck = ring(.05, 1, 1.6, 1), roll = (tall) => both(ring(.07, 1.15, tall, 1), ring(.067, 1.15, tall, -1));
test("the inside of cloth round the neck is nothing for hair to lie on, and what stands up there has hair laid on it from higher up", () => {
  const low = standing([neck, roll(1.35)], 1.4), tall = standing([neck, roll(1.45)], 1.4); assert.equal(low.high, 1.4); assert.ok(tall.high > 1.5); assert.equal(low.on[0], neck); assert.equal(tall.on[1].pos.length * 2, roll(1.45).pos.length);
  for (let i = 0; i < tall.on[1].pos.length; i += 3) assert.ok(tall.on[1].pos[i] * tall.on[1].nor[i] + tall.on[1].pos[i + 2] * tall.on[1].nor[i + 2] > 0);
  const h = [0, 1.41, -.055, 0, 1.3, -.055]; drape(h, tall.on, 1.4, null, tall.high); assert.ok(h[2] < -.07 && h[5] < -.07, `${h}`);   // (behind her: out of the roll neck, above `top` too)
});
test("over a hood, hair lies on the hood and not on her back under it", () => {
  const back = ring(.06, 1, 1.38, 1), hood = { pos: [], nor: [] }; for (let x = -.1; x <= .1; x += .01) for (let y = 1.15; y <= 1.45; y += .01) { hood.pos.push(x, y, -.11); hood.nor.push(0, 0, -1); }
  const { on, high } = standing([neck, both(back, hood)], 1.4), h = [0, 1.3, -.075]; drape(h, on, 1.4, null, high); assert.ok(h[2] < -.11, `${h}`); const was = [0, 1.3, -.075]; drape(was, [neck, both(back, hood)], 1.4); assert.ok(was[2] > -.1);
});
// A lock 1 cm wide that hangs down from 1.6 at the side of her neck and turns forwards over a shoulder (`way`: 1) or backwards over it (-1); and that shoulder, a round one, with her neck beside it
const strand = (way) => { const hair = [], tris = []; let y = 1.6, z = .01 * way; for (let i = 0; i < 40; i++) { hair.push(.07, y, z, .08, y, z); if (i) tris.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); if (y > 1.385) y -= .01; else { y -= .005; z += .009 * way; } } return { hair: Float32Array.from(hair), tris: Uint32Array.from(tris) }; };
const shoulder = () => { const pos = [], nor = []; for (let x = -.05; x <= .05; x += .01) { pos.push(x, 1.4, 0); nor.push(0, 0, 1); } for (let x = .03; x < .13; x += .006) for (let a = -20; a <= 200; a += 4) { const t = a * Math.PI / 180; pos.push(x, 1.31 + Math.sin(t) * .06, Math.cos(t) * .06); nor.push(0, Math.sin(t), Math.cos(t)); } return { pos, nor }; };
const corner = (hair) => { let most = 0; for (let i = 6; i < 34; i++) { const at = (k) => [hair[k * 6 + 1], hair[k * 6 + 2]], [a, b, c] = [at(i - 1), at(i), at(i + 1)], u = Math.atan2(b[1] - a[1], a[0] - b[0]), v = Math.atan2(c[1] - b[1], b[0] - c[0]); most = Math.max(most, Math.abs(v - u) * 180 / Math.PI); } return most; };
test("a lock that turns forwards over the shoulder does so in a bend and not in a corner, and stays out of it; one down her back hangs as it did", () => {
  const plain = strand(1), soft_ = strand(1); drape(plain.hair, [shoulder()], 1.4); drape(soft_.hair, [shoulder()], 1.4, null, 1.4, soft_.tris); assert.ok(corner(soft_.hair) < corner(plain.hair) * .9, `${corner(soft_.hair)} ${corner(plain.hair)}`);
  for (let i = 0; i < soft_.hair.length; i += 3) assert.ok(Math.hypot(soft_.hair[i + 1] - 1.31, soft_.hair[i + 2]) > .06, "not in her shoulder");
  const back = strand(-1), as = strand(-1), only = shoulder(); drape(back.hair, [only], 1.4, null, 1.4, back.tris); drape(as.hair, [only], 1.4); const low = (h) => [...h].filter((_, i) => h[i - i % 3 + 2] < -.03); assert.deepEqual(low(back.hair).length, low(as.hair).length);
});
test("laid hair runs and faces the way it lies: turned where it is turned, and as it was where nothing moved", () => {
  const { hair, tris } = strand(1), n = hair.length / 3, tan = new Int8Array(n * 3), nor = new Int8Array(n * 3), hung = new Float32Array(n * 3); for (let i = 0; i < n; i++) { hung.set([hair[i * 3], 1.6 - (i >> 1) * .01, 0], i * 3); tan[i * 3 + 1] = -127; nor[i * 3 + 2] = 127; }
  const same = turned(tris, hung, hung, tan, nor); assert.deepEqual(same.tan, tan); assert.deepEqual(same.nor, nor); const laid = hung.slice(); for (let i = 0; i < n; i++) { const d = (i >> 1) * .01; laid[i * 3 + 1] = 1.6 - d * Math.SQRT1_2; laid[i * 3 + 2] = d * Math.SQRT1_2; }
  const { tan: T, nor: N } = turned(tris, hung, laid, tan, nor); for (let i = 0; i < n; i++) { assert.ok(Math.abs(T[i * 3 + 1] + 90) < 3 && Math.abs(T[i * 3 + 2] - 90) < 3, `${T.slice(i * 3, i * 3 + 3)}`); assert.ok(Math.abs(N[i * 3 + 1] - 90) < 3 && Math.abs(N[i * 3 + 2] - 90) < 3, `${N.slice(i * 3, i * 3 + 3)}`); }
});
