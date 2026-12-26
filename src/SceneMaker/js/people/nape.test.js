import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { fileURLToPath } from "node:url"; import { openPack, withFaces } from "./data.js"; import { Figure } from "./figure.js"; import { fitHead, WHOLE_HEADS } from "./heads.js";
const dir = fileURLToPath(new URL("../../../../public/scene-maker/assets/people/", import.meta.url)); globalThis.fetch = async (f) => new Response(fs.readFileSync(dir + f));
const body = async (who) => new Figure(withFaces(await openPack(`${who}.bin`), await openPack(`${who}.faces.bin`)));
const root = (f) => f.joints[f.data.meta.bones.indexOf("neck01") * 6 + 1];
/** How far out to the side somebody is at a height over the neck's lowest bone. */
const wide = (pos, y, ids = null) => { let out = 0; for (let k = 0; k < (ids ?? pos).length / (ids ? 1 : 3); k++) { const i = (ids ? ids[k] : k) * 3; if (Math.abs(pos[i + 1] - y) < .004) out = Math.max(out, Math.abs(pos[i])); } return out; };
for (const who of ["her", "him"]) test(`${who}: the neck slopes into the shoulders, the same on both sides, and the face and what is below the shoulders stay as they were`, async () => {
  const f = await body(who); for (const shape of [{}, { weight: 1 }, { weight: -1, muscle: -1 }]) {
    f.set(shape); const y = root(f), ids = [...new Set(f.data.bodyV)], at = [.030, .010, 0].map((v) => wide(f.pos, y + v, ids)); assert.ok(at[1] - at[0] > .004 && at[2] > at[1] && at[2] - at[0] > .015, `${JSON.stringify(shape)} ${at}`); }
  f.set({}); const { ids, go } = f.data.nape, P = f.data.pos, y = f.data.joints[f.data.meta.bones.indexOf("neck01") * 6 + 1]; let left = 0, right = 0;
  ids.forEach((i, k) => { const d = Math.hypot(go[k * 3], go[k * 3 + 1], go[k * 3 + 2]); assert.ok(d < .035 && P[i * 3 + 1] > y - .13 && P[i * 3 + 1] < y + .16); if (P[i * 3] > .005) left += d; if (P[i * 3] < -.005) right += d; }); assert.ok(Math.abs(left - right) < .06 * left, `${left} ${right}`);
  for (const i of ids) assert.ok(P[i * 3 + 2] < .09 || P[i * 3 + 1] < y + .05, `a point of the face moved: ${i}`);
});
for (const h of WHOLE_HEADS.filter((x) => x.who === "her")) test(`${h.name}: no step at the sides of the neck where the head and the body meet`, async () => {
  const f = await body(h.who), head = { data: await openPack(`${h.key}.head.bin`) }; f.set({}); const t = fitHead(f, head), y = t.cut + t.fade, all = []; for (let up = .002; up < .030; up += .004) all.push(wide(t.pos, y + up)); assert.ok(all.at(-1) - all[0] < .001, `${h.name}: ${all.map((v) => (v * 1e3).toFixed(1))}`);   // (upwards it gets narrower, or stays as it is: it never stands out over the body)
});
