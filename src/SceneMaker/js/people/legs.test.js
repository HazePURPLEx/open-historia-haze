import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { fileURLToPath } from "node:url"; import { openPack } from "./data.js";
const dir = fileURLToPath(new URL("../../../../public/scene-maker/assets/people/", import.meta.url)); globalThis.fetch = async (f) => new Response(fs.readFileSync(dir + f));
for (const key of ["shorts", "swimshorts", "jeans"]) test(`each leg of his ${key} goes with his own leg, so that nothing hangs between the two when a knee goes out to the side`, async () => {
  const d = await openPack(`him.${key}.bin`), names = (await openPack("him.bin")).meta.bones, n = d.pos.length / 3; let low = 9; for (let i = 0; i < n; i++) low = Math.min(low, d.pos[i * 3 + 1]);
  let all = 0; for (let i = 0; i < n; i++) { if (d.pos[i * 3 + 1] > Math.max(low + .04, .70)) continue; let L = 0, R = 0; for (let c = i * 4; c < i * 4 + 4; c++) { if (/leg.*\.L$/.test(names[d.si[c]])) L += d.sw[c]; if (/leg.*\.R$/.test(names[d.si[c]])) R += d.sw[c]; } all++; assert.ok(Math.min(L, R) < 6, `${d.pos.slice(i * 3, i * 3 + 3)}: ${L} ${R}`); }
  assert.ok(all > 200, `${all}`);
});
