import { test } from "node:test"; import assert from "node:assert/strict"; import { drape } from "./drape.js";
const wall = () => { const pos = [], nor = []; for (let x = -.1; x <= .1; x += .005) for (let y = 0; y <= .4; y += .005) { pos.push(x, y, 0); nor.push(0, 0, 1); } return { pos, nor }; };
test("hair inside a chest comes to lie on it, in the same order", () => { const h = [0, .2, -.02, 0, .2, -.005, 0, .2, .01, 0, .2, .2]; drape(h, [wall()], .35); assert.ok(h[2] >= .004 && h[2] <= h[5] + .001 && h[5] < h[8] && h[8] < .035); assert.equal(h[11], .2); });
test("what is above the neck stays as it was", () => { const h = [0, .39, -.02]; drape(h, [wall()], .35); assert.deepEqual(h, [0, .39, -.02]); });
