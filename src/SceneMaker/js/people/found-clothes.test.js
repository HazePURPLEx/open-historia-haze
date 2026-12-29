// Clothes from found models: who may be put in them by chance (nobody), and how they lie over and under others (layers.js overBelt, intoCuff).
import assert from "node:assert/strict"; import test from "node:test";
import { anybody } from "./anybody.js"; import { intoCuff, overBelt, pairUp } from "./layers.js"; import { WARDROBE } from "./names.js"; import { PORTRAIT_WARDROBE } from "../page/portrait.js";

const painted = ["him", "her"].flatMap((who) => Object.entries(WARDROBE[who]).flatMap(([kind, rows]) => rows.filter((r) => r.painted).map((r) => [who, kind, r.key])));
test("only the player puts them on somebody: not a name, not a portrait, not an AI", () => {
  assert.ok(painted.length >= 2); for (const [who, kind, key] of painted) { assert.ok(WARDROBE[who][kind].find((r) => r.key === key).late); assert.ok(!PORTRAIT_WARDROBE[who][kind].some((r) => r.key === key)); }
  const keys = painted.map(([, , key]) => key); for (let i = 0; i < 400; i += 1) for (const v of Object.values(anybody("her", `Somebody ${i}`).look.wear)) assert.ok(!keys.includes(v));
});
const tube = (rows, turns, at) => { const pos = []; for (let k = 0; k < rows; k += 1) for (let a = 0; a < turns; a += 1) pos.push(...at(k, a / turns * 2 * Math.PI)); return Float32Array.from(pos); };
test("a top goes out over a belt, level and no further than it must", () => {
  const jeans = tube(20, 60, (k, a) => { const r = .15 + (k === 15 && a < .3 ? .02 : 0); return [Math.sin(a) * r, .8 + k * .01, Math.cos(a) * r]; }), top = tube(20, 60, (k, a) => [Math.sin(a) * .14, .85 + k * .01, Math.cos(a) * .14]), was = top.slice(); assert.ok(overBelt(top, jeans, 0));
  for (let o = 0; o < top.length; o += 3) { const r = Math.hypot(top[o], top[o + 2]); assert.equal(top[o + 1], was[o + 1]); if (top[o + 1] < .985) assert.ok(r > .149 && r < .185, `${r} at ${top[o + 1]}`); if (top[o + 1] > 1.03) assert.ok(Math.abs(r - .14) < 1e-6); }
});
test("a wide sleeve goes into a coat's cuff, over the arm, and opens again past it; its lining stays inside it", () => {
  const A = [.3, 1.2, 0], B = [.3, .95, 0], along = (r) => (k, a) => [.3 + Math.cos(a) * r(k * .01), 1.2 - k * .01, Math.sin(a) * r(k * .01)], wide = (t) => .05 + t * .12, sleeve = tube(33, 40, along(wide)), lining = tube(33, 40, along((t) => wide(t) - .002)), coat = tube(24, 40, along(() => .05)), arm = tube(40, 40, along(() => .03));
  const all = Float32Array.from([...sleeve, ...lining]), on = new Uint8Array(all.length / 3).fill(1), freed = []; assert.ok(intoCuff(all, on, coat, new Uint8Array(coat.length / 3).fill(1), [[A, B]], arm, (i) => freed.push(i))); const n = sleeve.length / 3, r = (i) => Math.hypot(all[i * 3] - .3, all[i * 3 + 2]);
  for (let i = 0; i < n; i += 1) { const t = 1.2 - all[i * 3 + 1]; assert.ok(r(i) > r(i + n), "the lining came out"); assert.ok(r(i + n) > .03, "the arm came out"); if (t > .02 && t < .225) assert.ok(r(i) < .0495, `${r(i)} at ${t}`); if (t > .229) assert.ok(freed.includes(i)); } assert.ok(r(n - 1) > .075);
});
test("a lining is left out and drawn in as the cloth before it is", () => {
  const flat = (y, up) => ({ pos: Float32Array.from([0, y, 0, .02, y, 0, 0, y, .02]), nor: Float32Array.from([0, up, 0, 0, up, 0, 0, up, 0]) }), cloth = flat(0, 1), under = flat(-.002, -1), inner = { pos: Float32Array.from([...cloth.pos, ...under.pos]), nor: Float32Array.from([...cloth.nor, ...under.nor]), behind: Uint16Array.from([3, 0, 1, 2, 4, 1, 0, 2, 5, 2, 0, 1]), lined: Uint8Array.from([255, 0, 0, 255, 0, 0, 255, 0, 0]) }, over = { ...flat(.005, 1), rims: new Float32Array(3).fill(.08) };
  const p = pairUp(inner, over); assert.ok(p.draw[0] > 0 && p.deep[0] > 0); for (const [a, b] of [[3, 0], [4, 1], [5, 2]]) { assert.ok(Math.abs(p.draw[a] - p.draw[b]) < 1e-6); assert.ok(Math.abs(p.deep[a] - p.deep[b]) < 1e-6); }
});
