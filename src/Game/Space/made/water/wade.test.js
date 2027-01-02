import assert from "node:assert/strict";
import test from "node:test";
import { createSolid } from "../../walk/solid.js";
import { createWalker, EYE, RUN, WALK } from "../../walk/walker.js";
import { drives, FLOAT, slowed, SWIM } from "./wade.js";

const goes = (walker, seconds, held, see = () => {}) => { for (let n = 0; n < seconds * 60; n += 1) { walker.step(1 / 60, held); see(walker.me); } return walker.me; };
// (North the ground goes down one in ten, from 10 metres ahead on under water, to a lake 3 metres deep, and comes up again on the other side.)
const lake = (x, z) => { const t = -z; return t < 40 ? Math.max(-3, 1 - t * 0.1) : Math.min(1, -3 + (t - 60) * 0.25); }, made = (more = {}) => createWalker({ x: 0, z: 0, solid: createSolid(), ground: lake, sea: 0, wades: true, ...more });

test("without `wades` the water stops him as ever", () => { const me = goes(made({ wades: false }), 40, { ahead: true }); assert.ok(me.z > -15.3); assert.equal(me.swims, false); });
test("he wades in, is carried where it is too deep, and walks out on the other side", () => {
  const walker = made(); let swam = 0, low = 9, jolt = 0, was = walker.me.y; const me = goes(walker, 110, { ahead: true }, (m) => { if (m.swims) swam += 1; low = Math.min(low, m.y + EYE); jolt = Math.max(jolt, Math.abs(m.y - was)); was = m.y; });
  assert.ok(swam > 600, `swam ${swam}`); assert.ok(me.z < -76 && !me.swims, `stands at ${me.z}`); assert.ok(low > 0.2, `his eyes came to ${low}`); assert.ok(jolt < 0.035, `a jolt of ${jolt}`);
});
test("the deeper it is, the slower he goes, and never stops", () => { let was = [1, 1]; for (let d = 0.05; d < 1.5; d += 0.05) { const now = [slowed(d), slowed(d, true)]; assert.ok(now[0] <= was[0] && now[1] <= was[1] && now[1] > 0.2); assert.ok(RUN * now[1] > WALK * now[0], "a run is faster than a walk"); was = now; } assert.equal(slowed(0), 1); });
test("he swims as fast as it says, faster with Shift, and keeps his place with nothing held", () => {
  const at = { x: 0, z: -45 }; for (const [way, held] of [["breast", { ahead: true }], ["crawl", { ahead: true, fast: true }]]) { const walker = createWalker({ ...at, solid: createSolid(), ground: () => -4, sea: 0, wades: true }); goes(walker, 4, held); const from = walker.me.z; goes(walker, 20, held); assert.equal(walker.me.way, way); assert.ok(Math.abs((from - walker.me.z) / 20 - SWIM[way].speed) < 0.06, `${way} ${(from - walker.me.z) / 20}`); }
  const still = createWalker({ ...at, solid: createSolid(), ground: () => -4, sea: 0, wades: true }); goes(still, 5, {}); assert.equal(still.me.z, -45); assert.equal(still.me.way, "tread"); assert.ok(Math.abs(still.me.y + FLOAT) < 0.01);
  for (const way of ["breast", "crawl"]) { let sum = 0; for (let n = 0; n < 100; n += 1) sum += drives(way, n / 100); assert.ok(Math.abs(sum / 100 - 1) < 1e-9); }
});
test("whoever jumps or falls into deep water comes to rest in it, and it is said how hard he came down", () => {
  const walker = createWalker({ x: 0, z: 0, solid: createSolid(), ground: (x, z) => (z > -2 ? 4 : -5), sea: 0, wades: true }); let low = 9, fell = 0; goes(walker, 6, { ahead: true }, (me) => { low = Math.min(low, me.y); fell = Math.max(fell, me.fell); }); assert.ok(walker.me.swims); assert.ok(low >= -FLOAT - 1e-6); assert.ok(fell > 5 && fell < 12, `fell ${fell}`);
});
test("nobody is caught in a pool he could walk down into", () => { for (const steep of [0.5, 1, 1.8, 2.4]) { const ground = (x, z) => Math.min(1, -3 + Math.max(0, Math.hypot(x, z) - 4) * steep), walker = createWalker({ x: 0, z: 0, solid: createSolid(), ground, sea: 0, wades: true }); const me = goes(walker, 30, { ahead: true }); assert.ok(Math.hypot(me.x, me.z) > 4 + 3 / steep, `${steep}: ${me.z}`); } });
