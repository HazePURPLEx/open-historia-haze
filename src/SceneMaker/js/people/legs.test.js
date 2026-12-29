import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { fileURLToPath } from "node:url"; import { openPack } from "./data.js"; import { ownLegs } from "./people.js";
const dir = fileURLToPath(new URL("../../../../public/scene-maker/assets/people/", import.meta.url)); globalThis.fetch = async (f) => new Response(fs.readFileSync(dir + f));
for (const key of ["shorts", "swimshorts", "jeans"]) test(`each leg of his ${key} goes with his own leg, so that nothing hangs between the two when a knee goes out to the side`, async () => {
  const d = await openPack(`him.${key}.bin`), names = (await openPack("him.bin")).meta.bones, n = d.pos.length / 3; let low = 9; for (let i = 0; i < n; i++) low = Math.min(low, d.pos[i * 3 + 1]);
  let all = 0; for (let i = 0; i < n; i++) { if (d.pos[i * 3 + 1] > Math.max(low + .04, .70)) continue; let L = 0, R = 0; for (let c = i * 4; c < i * 4 + 4; c++) { if (/leg.*\.L$/.test(names[d.si[c]])) L += d.sw[c]; if (/leg.*\.R$/.test(names[d.si[c]])) R += d.sw[c]; } all++; assert.ok(Math.min(L, R) < 6, `${d.pos.slice(i * 3, i * 3 + 3)}: ${L} ${R}`); }
  assert.ok(all > 200, `${all}`);
});
test("each leg of a jumpsuit goes with her own leg too, and no weight is lost", async () => {
  const d = await openPack("her.jumpsuit.bin"), body = await openPack("her.bin"), names = body.meta.bones, crotch = body.joints[names.indexOf("upperleg01.L") * 6 + 1] - .09, sk = ownLegs({ data: body }, d, { I: d.si, W: d.sw }), sum = (W, i) => W[i * 4] + W[i * 4 + 1] + W[i * 4 + 2] + W[i * 4 + 3];
  let all = 0; for (let i = 0; i < d.pos.length / 3; i++) { assert.equal(sum(sk.W, i), sum(d.sw, i)); if (d.pos[i * 3 + 1] > crotch - .12) continue; let other = 0; for (let c = i * 4; c < i * 4 + 4; c++) if ((d.pos[i * 3] > 0 ? /leg.*\.R$/ : /leg.*\.L$/).test(names[sk.I[c]])) other += sk.W[c]; all++; assert.equal(other, 0); }
  assert.ok(all > 200, `${all}`);
});
