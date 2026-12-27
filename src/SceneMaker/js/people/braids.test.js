import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { fileURLToPath } from "node:url"; import { openPack } from "./data.js";
const dir = fileURLToPath(new URL("../../../../public/scene-maker/assets/people/", import.meta.url)); globalThis.fetch = async (f) => new Response(fs.readFileSync(dir + f));
test("in front of her shoulder box braids hang side by side, not all in one place", async () => {
  const d = await openPack("her.hair-braids.bin"), f = await openPack("her.bin"), at = f.meta.bones.indexOf("upperarm01.L") * 6, [, y, z] = f.joints.subarray(at, at + 3);
  for (const side of [1, -1]) { let lo = 9, hi = -9; for (let i = 0; i < d.pos.length; i += 3) { const x = d.pos[i] * side, h = d.pos[i + 1]; if (x > 0 && d.pos[i + 2] > z + .04 && h < y - .02 && h > y - .10) { lo = Math.min(lo, x); hi = Math.max(hi, x); } } assert.ok(hi - lo > .035, `${side}: ${hi - lo}`); }
});
