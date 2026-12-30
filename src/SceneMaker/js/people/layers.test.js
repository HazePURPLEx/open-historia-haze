import test from "node:test"; import assert from "node:assert/strict"; import { above, easeOut, endAt, hidden, inside, intoBoot, movesWith, pairUp, rims, hoodOf, movedOut, placesOn } from "./layers.js";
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
test("under a jacket a loose top goes in level, what looks out below goes in with it less and less, and it moves as the jacket does", () => {
  const inner = sheet(.02, .16), outer = sheet(0), n = inner.n, at = (y) => Math.round((y + .16) / .01) * n + (n - 1) / 2; for (let i = 0; i < outer.pos.length / 3; i++) { const a = Math.max(0, -.07 - outer.pos[i * 3 + 1]) / .05; outer.nor.set([0, -a, Math.sqrt(1 - a * a)], i * 3); outer.pos[i * 3 + 2] = .05 * (Math.sqrt(1 - a * a) - 1); }   // (its hem is rounded under)
  const p = pairUp(inner, outer), pos = inner.pos.slice(); inside(p, pos, outer.pos, outer.nor); easeOut(p, inner, inner.pos, pos, 9); const gone = (y) => .02 - pos[at(y) * 3 + 2];
  for (let i = 0; i < pos.length; i += 3) assert.ok(Math.abs(pos[i + 1] - inner.pos[i + 1]) < 1e-6, "nothing goes up or down"); assert.ok(gone(-.05) > .02 && gone(-.12) > .008 && gone(-.16) < gone(-.12)); for (let y = -.16; y < 0; y += .01) assert.ok(Math.abs(gone(y + .01) - gone(y)) < .012, `a step at ${y.toFixed(2)}`);
  const all = (n_, list) => { const I = new Uint8Array(n_ * 4), W = new Uint8Array(n_ * 4); for (let i = 0; i < n_; i++) list.forEach(([b, w], c) => { I[i * 4 + c] = b; W[i * 4 + c] = w; }); return { I, W }; }, m = all(pos.length / 3, [[1, 200], [2, 55]]), o = all(outer.pos.length / 3, [[3, 100], [4, 90], [5, 65]]), was = m.W.slice(), led = movesWith(p, inner, m, o, 9, [[4, 3]]);
  const share = (y, b) => { let s = 0; for (let c = 0; c < 4; c++) if (led.I[at(y) * 4 + c] === b) s += led.W[at(y) * 4 + c]; return s; }; assert.ok(share(-.05, 3) > 180 && share(-.05, 4) === 0 && share(-.05, 1) === 0); assert.ok(share(-.16, 1) > 30 && share(-.16, 3) > 30); assert.deepEqual(m.W, was, "its own bones stay as they were"); for (let i = 0; i < led.W.length; i += 4) assert.equal(led.W[i] + led.W[i + 1] + led.W[i + 2] + led.W[i + 3], 255);
});
test("a hood lies outside a coat, all its layers together; a collar is not a hood", () => {
  const pos = [], P = [], N = []; for (const z of [-.06, -.066]) for (let x = -.18; x < .181; x += .02) for (let y = 1.3; y < 1.45; y += .02) pos.push(x, y, z);   // (its two sides, 6 mm apart, both inside the coat)
  for (let x = -.24; x < .241; x += .02) for (let y = 1.1; y < 1.5; y += .02) { P.push(x, y, -.075); N.push(0, 0, -1); }
  const n = pos.length / 3, free = new Uint8Array(Math.ceil(n / 8)).fill(255), own = hoodOf({ pos, free }); assert.equal(own.length, n); assert.equal(hoodOf({ pos: pos.map((v, i) => (i % 3 ? v : v / 3)), free }), null); assert.equal(hoodOf({ pos }), null);
  const on = placesOn(own, pos, P, N, new Float32Array(P.length / 3).fill(.08)), now = Float32Array.from(pos); assert.ok(movedOut(on, now, P, N)); for (let i = 0; i < n; i++) { assert.ok(now[i * 3 + 2] < -.0795, `${now[i * 3 + 2]}`); assert.ok(Math.abs(now[i * 3] - pos[i * 3]) < 1e-6); if (i < n / 2) assert.ok(Math.abs(now[i * 3 + 2] - now[(i + n / 2) * 3 + 2] - .006) < 1e-5); }
  const once = now.slice(); movedOut(on, now, P, N); assert.ok(now.every((v, i) => Math.abs(v - once[i]) < 1e-5));
});
