import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { fileURLToPath } from "node:url"; import { Skeleton, Bone } from "three"; import { openPack } from "./data.js"; import { Figure } from "./figure.js"; import { Dark, darkAt } from "./dark.js";
const dir = fileURLToPath(new URL("../../../../public/scene-maker/assets/people/", import.meta.url)); globalThis.fetch = async (f) => new Response(fs.readFileSync(dir + f));
for (const who of ["her", "him"]) for (const shape of [{}, { weight: 1 }, { weight: -1 }]) test(`the dark inside a skirt spans the thighs, and stays inside the legs' own width: ${who} ${JSON.stringify(shape)}`, async () => {
  const f = new Figure(await openPack(`${who}.bin`)); f.set(shape); const o = f.meta.bones.indexOf("upperleg01.L") * 6, [x, y, z] = f.joints.subarray(o, o + 3); let widest = 0; for (let i = 0; i < f.pos.length; i += 3) if (Math.abs(f.pos[i + 1] - y + .10) < .04 && Math.abs(f.pos[i]) < x * 2.3) widest = Math.max(widest, Math.abs(f.pos[i]));
  for (const robe of [false, true]) {
    const rows = darkAt(f, robe); assert.equal(rows.length, 4); for (const r of rows) assert.ok(r.every(Number.isFinite)); for (const [w] of rows) assert.ok(w > x * .7 && w < widest + .004, `${w} ${x} ${widest}`);
    const depth = rows.map((r) => r[2]); for (let i = 1; i < 4; i++) assert.ok(depth[i] > depth[i - 1], `it goes up over the lap: ${depth}`); assert.ok(depth[0] < z - .04 && depth[3] > z + .08); for (const [, h] of rows) assert.ok(h < y && h > y - .16, "beside the hips, well behind the knees");
  }
  const bones = f.meta.bones.map(() => new Bone()), dark = new Dark(new Skeleton(bones), f.meta.bones), wear = { data: { meta: { slot: "onepiece" } }, mat: { userData: { u: { tint: { value: dark.mesh.material.color.clone().set("#ffffff") } } } } };
  assert.equal(dark.mesh.visible, false); dark.show(wear, f, 1); assert.equal(dark.mesh.visible, true); assert.ok(dark.mesh.material.color.r < .2); assert.ok(dark.mesh.geometry.attributes.position.array.some(Boolean)); dark.show(false, f, 1); assert.equal(dark.mesh.visible, false); dark.dispose();
});
