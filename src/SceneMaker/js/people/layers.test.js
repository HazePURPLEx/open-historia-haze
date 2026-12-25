import test from "node:test"; import assert from "node:assert/strict"; import { above, endAt, hidden, inside, intoBoot, pairUp, rims } from "./layers.js";
// A square sheet of cloth a hand wide, facing +z, at a depth; its points 1 cm apart.
const sheet = (z, half = .10, step = .01) => { const n = Math.round(half * 2 / step) + 1, pos = [], nor = [], tri = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { pos.push(-half + i * step, -half + j * step, z); nor.push(0, 0, 1); if (i && j) { const a = j * n + i; tri.push(a - n - 1, a - n, a, a - n - 1, a, a - 1); } } const s = { pos: Float32Array.from(pos), nor: Float32Array.from(nor), tri: Uint32Array.from(tri), n }; s.rims = rims(s.pos, s.tri); return s; };
test("how far a point is from the open edge", () => { const s = sheet(0), mid = (s.n * s.n - 1) / 2; assert.ok(Math.abs(s.rims[mid] - .08) < 1e-6 || s.rims[mid] >= .079); assert.equal(s.rims[0], 0); assert.ok(Math.abs(s.rims[s.n * 10 + 3] - .03) < 1e-6); });
test("what is worn under something is kept inside it, and only there", () => {
  const inner = sheet(.02, .16), outer = sheet(0), p = pairUp(inner, outer), pos = inner.pos.slice(), mid = (inner.n * inner.n - 1) / 2; assert.ok(inside(p, pos, outer.pos, outer.nor)); assert.ok(pos[mid * 3 + 2] < 0, "the middle has gone behind"); assert.ok(Math.abs(pos[2] - .02) < 1e-6, "far outside its edge nothing moved");
});
test("what is well under is left out, what shows never is", () => {
  const inner = sheet(-.01, .16), outer = sheet(0), V = Uint32Array.from({ length: inner.pos.length / 3 }, (_, i) => i), { gone } = hidden(pairUp(inner, outer), V, inner.tri); assert.ok(gone.some(Boolean));
  for (let t = 0; t < gone.length; t++) if (gone[t]) for (let e = 0; e < 3; e++) { const i = inner.tri[t * 3 + e] * 3; assert.ok(Math.max(Math.abs(inner.pos[i]), Math.abs(inner.pos[i + 1])) <= .0801); }
});
test("a collar under a lapel is hardly drawn in, so it never sinks into its own shirt", () => {
  const inner = sheet(-.003, .16), outer = sheet(0), n = inner.pos.length / 3, mid = (inner.n * inner.n - 1) / 2, plain = pairUp(inner, outer).draw[mid], free = new Uint8Array((n + 7) >> 3).fill(255); assert.ok(plain > .9); assert.ok(pairUp({ ...inner, free }, outer).draw[mid] < plain * .2);
});
test("a tie goes in under a waistcoat with the shirt behind it", () => {
  const inner = sheet(-.003, .16), outer = sheet(0), n = inner.pos.length / 3, mid = (inner.n * inner.n - 1) / 2, free = new Uint8Array((n + 7) >> 3), tie = new Uint8Array(n); free[mid >> 3] |= 1 << (mid & 7); tie[mid] = 1;
  const { draw } = pairUp({ ...inner, free, tie, behind: [mid, mid - 1, mid + 1, mid + inner.n] }, outer); assert.ok(draw[mid] > .9); for (const i of [mid - 1, mid + 1, mid + inner.n]) assert.ok(draw[i] >= draw[mid]);
});

test("trousers close in evenly on a long boot, and stay as they are further up", () => {
  const ring = (side, r, y) => Array.from({ length: 48 }, (_, k) => [side * .1 + r * Math.cos(k / 48 * 6.2831853), y, r * Math.sin(k / 48 * 6.2831853)]);
  const boot = [-1, 1].flatMap((s) => [.30, .33, .36, .40, .43, .45].flatMap((y) => ring(s, .065, y))).flat();
  const heights = [.42, .45, .50, .55, .60], legs = Float32Array.from([-1, 1].flatMap((s) => heights.flatMap((y) => ring(s, .085, y))).flat());
  intoBoot(legs, boot, boot, .45);
  const wide = heights.map((_, h) => { const all = Array.from({ length: 48 }, (_, k) => { const o = (h * 48 + k) * 3; return Math.hypot(legs[o] + .1, legs[o + 2]); }); assert.ok(Math.max(...all) - Math.min(...all) < .002); return Math.max(...all); });
  assert.ok(wide[0] < .06 && wide[1] < .06); for (let h = 1; h < heights.length; h++) assert.ok(wide[h] >= wide[h - 1] - 1e-6); assert.ok(Math.abs(wide.at(-1) - .085) < 1e-6);
});

test("trousers in a long boot end inside it", () => {
  const rest = Float32Array.from([0, .6, 0, .1, .6, 0, 0, .1, 0]), pos = rest.slice(); assert.ok(endAt(rest, pos, [0, 1, 2], .4)); assert.ok(Math.abs(pos[7] - .4) < 1e-6 && pos[1] === rest[1]);
});

test("a shirt's collar comes up on to a waistcoat", () => {
  const pos = Float32Array.from([0, 0, -.01, 0, 0, .05]), P = [0, 0, 0], N = [0, 0, 1]; assert.ok(above({ over: [0, 0, 1, 0], sure: [1, 1] }, pos, P, N)); assert.ok(pos[2] > 0 && Math.abs(pos[5] - .05) < 1e-6);
});
