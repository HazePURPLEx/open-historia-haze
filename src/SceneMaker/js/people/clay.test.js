// Run: node --test src/SceneMaker/js/people/clay.test.js
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { fileURLToPath } from "node:url";
import { patchOf, withPatch } from "./clay.js"; import { openPack } from "./data.js"; import { Figure, Tie } from "./figure.js"; import { knit, under } from "./sculpt.js";
const dir = fileURLToPath(new URL("../../../../public/scene-maker/assets/people/", import.meta.url)); globalThis.fetch = async (f) => new Response(fs.readFileSync(dir + f));
const f = new Figure(await openPack("him.bin")); f.set({}); const worn = await openPack("him.trunks.bin"), n = f.n, patch = patchOf(f.data, worn, null, { I: new Uint8Array(worn.pos.length / 3 * 4), W: new Uint8Array(worn.pos.length / 3 * 4) }), both = withPatch(f, patch), all = both.data.pos;
const net = knit(all, Uint32Array.from([...f.tri, ...patch.tri.map((i) => i + n)]), n);

test("where the trunks stand in for his skin, the brush takes hold of every point", () => {
  assert.ok(patch.pts.length > 300); let some = 0;
  for (let t = 0; t < patch.tri.length; t += 3) { const from = [0, 1, 2].map((k) => patch.tri[t + k] + n), at = [0, 1, 2].map((c) => from.reduce((s, i) => s + all[i * 3 + c] / 3, 0)); if (t % 15) continue; some += 1; const { ids } = under(net, all, at, from, .05); assert.ok(from.every((i) => ids.includes(i)), String(at)); }
  assert.ok(some > 50);
});
test("lashes and teeth still only go along with the skin round them", () => assert.ok(net.riders.length > 50 && net.riders.every(({ i }) => i < n)));
for (const key of ["shirt", "jeans", "coat"]) test(`his ${key} can be tied to his body and that patch, and holds on to both`, async () => {
  const w = await openPack(`him.${key}.bin`), pts = [], nor = []; for (let i = 0; i < w.pos.length / 3; i += 1) if (w.pos[i * 3 + 1] > .74 && w.pos[i * 3 + 1] < 1.12) { pts.push(...w.pos.slice(i * 3, i * 3 + 3)); const [x, z] = [w.pos[i * 3], w.pos[i * 3 + 2]], l = Math.hypot(x, z) || 1; nor.push(x / l, 0, z / l); }
  const tie = new Tie(both, pts, nor, w.meta.tie); assert.equal(tie.n, pts.length / 3); assert.ok([...tie.ix].some((i) => i >= n) && [...tie.ix].some((i) => i < n)); assert.ok(tie.we.every(Number.isFinite));
});
