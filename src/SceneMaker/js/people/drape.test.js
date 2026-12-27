import { test } from "node:test"; import assert from "node:assert/strict"; import { drape, middles, standing } from "./drape.js";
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
