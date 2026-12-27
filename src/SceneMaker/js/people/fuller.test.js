import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { fileURLToPath } from "node:url"; import { openPack } from "./data.js"; import { Figure, Tie, onPoints } from "./figure.js"; import { slanting } from "./layers.js";
const dir = fileURLToPath(new URL("../../../../public/scene-maker/assets/people/", import.meta.url)); globalThis.fetch = async (f) => new Response(fs.readFileSync(dir + f));
const wear = async (who, key, shape) => { const f = new Figure(await openPack(`${who}.bin`)), d = await openPack(`${who}.${key}.bin`), tri = onPoints(d.I, d.V), out = Float32Array.from(d.tn, (v) => v / 127), tie = new Tie(f, d.pos, out, d.meta.tie), pos = new Float32Array(d.pos.length); f.set(shape); tie.move(f, d.pos, pos); tie.ease(d.pos, pos, out, tri); const hip = [1, 2].map((c) => f.data.joints[f.data.meta.bones.indexOf("upperleg01.L") * 6 + c]); return { f, d, tri, tie, pos, hip }; };
const most = (a, b) => { let m = 0; for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i] - b[i])); return m; };
/** How far a garment comes in front at one height. */
const front = (g, y) => { let z = -9; for (let i = 0; i < g.pos.length; i += 3) if (Math.abs(g.d.pos[i + 1] - y) < .012 && Math.abs(g.d.pos[i]) < .05) z = Math.max(z, g.pos[i + 2]); return z; };

test("a skirt hangs on down from a belly, and on the usual body nothing moves", async () => {
  const usual = await wear("her", "pencilskirt", {}), was = usual.pos.slice(); Tie.hang(usual.d.pos, usual.pos, usual.hip[1], usual.hip[0] + .16); assert.ok(most(usual.pos, was) < 1e-6);
  const g = await wear("her", "pencilskirt", { weight: .8 }), before = front(g, g.hip[0] - .12), belly = front(g, g.hip[0] + .06); Tie.hang(g.d.pos, g.pos, g.hip[1], g.hip[0] + .16); assert.ok(g.pos.every(Number.isFinite));
  const after = front(g, g.hip[0] - .12); assert.ok(after >= before - .003, `never in: ${before} ${after}`); assert.ok(belly - after < .05, `not in again under the belly: ${belly} ${after}`);
});
test("what is sewn on goes with the cloth it is sewn to: her coat's belt lies on the coat with full hips", async () => {
  // how far each loose piece of the coat is from the big one, usual and full: the same, near enough
  const g = await wear("her", "coat", { hips: 1, weight: .3 }), n = g.pos.length / 3, on = Int32Array.from({ length: n }, (_, i) => i), top = (i) => { while (on[i] !== i) i = on[i] = on[on[i]]; return i; }; for (let t = 0; t < g.tri.length; t += 3) for (const e of [1, 2]) on[top(g.tri[t + e])] = top(g.tri[t]);
  const parts = new Map(); for (let i = 0; i < n; i++) { const k = top(i); if (!parts.has(k)) parts.set(k, []); parts.get(k).push(i); } const [cloth, ...sewn] = [...parts.values()].sort((a, b) => b.length - a.length); let seen = 0, worst = 0;
  for (const part of sewn) for (const i of part.filter((_, k) => k % 7 === 0)) { let b = -1, m = 9; const far = (P, j) => Math.hypot(P[i * 3] - P[j * 3], P[i * 3 + 1] - P[j * 3 + 1], P[i * 3 + 2] - P[j * 3 + 2]); for (const j of cloth) { const d = far(g.d.pos, j); if (d < m) { m = d; b = j; } } if (m > .02) continue; seen++; worst = Math.max(worst, Math.abs(far(g.pos, b) - m)); }
  assert.ok(seen > 5, `${seen}`); assert.ok(worst < .005, `stands off: ${worst}`);
});
for (const [who, key] of [["him", "chinos"], ["him", "jeans"], ["him", "trousers"], ["her", "jeans"]]) test(`${who}: ${key} go down in a slant from a belly, their legs stay as they are, and on the usual body nothing moves`, async () => {
  const usual = await wear(who, key, {}), was = usual.pos.slice(); slanting(usual.d.pos, usual.pos, usual.hip, Tie.hang); assert.ok(most(usual.pos, was) < 1e-6);
  const g = await wear(who, key, { weight: .9 }), old = g.pos.slice(), y = g.hip[0] - .06, before = front(g, y); slanting(g.d.pos, g.pos, g.hip, Tie.hang); const after = front(g, y); assert.ok(g.pos.every(Number.isFinite));
  assert.ok(after >= before - .003, `never in: ${before} ${after}`); let out = 0; for (let i = 0; i < old.length; i += 3) { const by = Math.hypot(g.pos[i] - old[i], g.pos[i + 2] - old[i + 2]); if (g.d.pos[i + 1] < g.hip[0] - .17) assert.equal(by, 0, "the legs"); else out = Math.max(out, by); } assert.ok(out > .008 && out < .07, `${out}`);
});
