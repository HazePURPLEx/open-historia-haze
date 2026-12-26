import { test } from "node:test"; import assert from "node:assert/strict"; import { drape, middles } from "./drape.js";
const wall = () => { const pos = [], nor = []; for (let x = -.1; x <= .1; x += .005) for (let y = 0; y <= .4; y += .005) { pos.push(x, y, 0); nor.push(0, 0, 1); } return { pos, nor }; };
test("hair inside a chest comes to lie on it, in the same order", () => { const h = [0, .2, -.02, 0, .2, -.005, 0, .2, .01, 0, .2, .2]; drape(h, [wall()], .35); assert.ok(h[2] >= .004 && h[2] <= h[5] + .001 && h[5] < h[8] && h[8] < .035); assert.equal(h[11], .2); });
test("what is above the neck stays as it was", () => { const h = [0, .39, -.02]; drape(h, [wall()], .35); assert.deepEqual(h, [0, .39, -.02]); });
test("a whole width of a plait asks at its own middle, and what is no plait where it is", () => {
  const hair = [], of = []; for (const [l, x] of [[0, .10], [1, -.10]]) for (let y = 0; y <= .4; y += .01) for (const w of [-.015, .015]) { hair.push(x + w, y, .05 + w); of.push(l * 2); }
  const fringe = hair.length / 3; hair.push(.03, .5, .1, .04, .45, .1); of.push(1, 1); const got = middles(hair, of);
  for (let i = 0; i < fringe; i++) { assert.ok(Math.abs(got[i * 3] - (of[i] ? -.10 : .10)) < .002 && Math.abs(got[i * 3 + 2] - .05) < .002, `${[...got.slice(i * 3, i * 3 + 3)]}`); assert.equal(got[i * 3 + 1], Math.fround(hair[i * 3 + 1])); }
  assert.deepEqual([...got.slice(fringe * 3)], [...Float32Array.from(hair.slice(fringe * 3))]);
});
