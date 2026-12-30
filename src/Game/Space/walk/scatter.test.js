/*! Open Historia — rocks and trunks on ordinary worlds, and who walks among them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { createScatter } from "./scatter.js";
import { WIDE } from "./solid.js";
import { createWalker } from "./walker.js";

const TREES = ["tcrown", "tshell", "tshelf"], SOIL = { cliff: "#806040", dust: "#a08060", sand: "#c0a080" };
/** The thickest wood there can be (open/ordinary.js), with rocks between. */
const wood = (tree, rock = "darkrock", seed = 1) => { const it = createScatter({}, { things: [{ name: tree, much: 1.15, big: 1.35 }, { name: rock, much: 0.52, big: 1.35 }], soil: SOIL, bars: { air: 0.9, warmth: 0.6, water: 0.7, life: 0.8 } }); it.from({ height: () => 0, sea: () => -100, seed }); return it; };
/** Where its trees stand thickest, by what stops him there. */
const thick = (it) => { let best = null; it.near(0, 0, true); for (let x = -400; x <= 400; x += 80) for (let z = -400; z <= 400; z += 80) { let much = 0; for (let a = -40; a <= 40; a += 4) for (let b = -40; b <= 40; b += 4) if (it.inside(x + a, z + b, WIDE)) much += 1; if (!best || much > best.much) best = { x, z, much }; } it.near(best.x, best.z, true); return best; };
const same = (a, b) => Math.hypot(a.x - b.x, a.z - b.z) < 1e-6;

test("a trunk stops who walks, its crown doesn't, and a ship comes down as before", () => {
  for (const name of TREES) {
    const it = createScatter({}, { things: [{ name, much: 1.15, big: 1 }], soil: SOIL, bars: { life: 0.8, warmth: 0.6 } }); it.from({ height: () => 0, sea: () => -100, seed: 5 }); it.near(0, 0, true); let stopped = 0, all = 0;
    for (let x = -200; x <= 200; x += 1) for (let z = -200; z <= 200; z += 1) { all += 1; assert.equal(it.stands(x, z), 0); const to = it.clear(x, z, WIDE); if (same(to, { x, z })) continue; stopped += 1; assert.ok(Math.hypot(to.x - x, to.z - z) < 17 * 0.1 + WIDE + 0.01, `${name}: pushed too far`); }
    assert.ok(stopped > 10, `${name}: no trunk stops him`); assert.ok(stopped < all * 0.02, `${name}: ${stopped} of ${all}, more than the trunks`);
  }
});
test("in the thickest wood, with rocks between, he gets out from wherever he can stand", () => {
  for (const tree of TREES) for (const rock of ["darkrock", "sandstone"]) for (const seed of [2]) {
    const it = wood(tree, rock, seed), { x, z, much } = thick(it), side = 40, cell = 0.25, many = Math.round((2 * side) / cell), at = (n) => n * cell - side, free = new Uint8Array(many * many), seen = new Uint8Array(many * many), next = []; assert.ok(much > 5, `${tree}: no thick wood`);
    for (let i = 0; i < many; i += 1) for (let j = 0; j < many; j += 1) { const p = { x: x + at(i), z: z + at(j) }; free[i * many + j] = same(it.clear(p.x, p.z, WIDE), p) ? 1 : 0; if (free[i * many + j] && (!i || !j || i === many - 1 || j === many - 1)) { seen[i * many + j] = 1; next.push(i * many + j); } }
    while (next.length) { const n = next.pop(), i = Math.floor(n / many), j = n % many; for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (a >= 0 && b >= 0 && a < many && b < many && free[a * many + b] && !seen[a * many + b]) { seen[a * many + b] = 1; next.push(a * many + b); } }
    let shut = 0; for (let n = 0; n < free.length; n += 1) if (free[n] && !seen[n]) shut += 1; assert.ok(shut * cell * cell < 0.5, `${tree}, ${rock}, ${seed}: ${(shut * cell * cell).toFixed(1)} square metres he can't leave`);
  }
});
test("he walks on through the wood, along what he comes up against, and never stands in a trunk", () => {
  for (const tree of TREES) { const it = wood(tree), { x, z } = thick(it), solid = { clear: (a, b, size) => it.clear(a, b, size) }; let went = 0;
    for (let n = 0; n < 24; n += 1) { const from = it.clear(x + Math.cos(n) * n, z + Math.sin(n) * n, WIDE), walker = createWalker({ ...from, solid, turn: n * 0.7 }); let far = 0; for (let t = 0; t < 40 * 30; t += 1) { if (t % 90 === 60) { const was = far; far = Math.hypot(walker.me.x - from.x, walker.me.z - from.z); if (far - was < 1) walker.look(0.9, 0); } walker.step(1 / 30, { ahead: true, fast: n % 2 === 0 }); assert.ok(!it.inside(walker.me.x, walker.me.z, WIDE)); } if (walker.me.steps > 40) went += 1; }
    assert.equal(went, 24, `${tree}: somebody is stuck`); }
});
test("where a trunk is set down right on him he is told so, and can be put beside it", () => {
  const it = wood("tcrown"), { x, z } = thick(it); let found = 0; for (let a = -40; a <= 40; a += 1) for (let b = -40; b <= 40; b += 1) if (it.inside(x + a, z + b, WIDE)) { found += 1; const to = it.clear(x + a, z + b, WIDE); assert.ok(!it.inside(to.x, to.z, WIDE)); } assert.ok(found > 30);
});
