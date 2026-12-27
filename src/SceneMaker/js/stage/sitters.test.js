import test from "node:test"; import assert from "node:assert/strict"; import { Group, Vector3 } from "three"; import fs from "node:fs"; import zlib from "node:zlib"; import { boxesOf, createSitters, looseOf } from "./sitters.js";
// Somebody of about her size: hips at .55 m, thighs level (or straight down), a straight back. Turned by `yaw`.
const body = ({ standing = false, lying = false, yaw = 0, k = 1 } = {}) => {
  const root = new Group(), bones = {}, put = (n, x, y, z) => { const b = new Group(); b.position.set(x * k, lying ? .55 + z * k : .55 + y * k, lying ? -y * k : z * k); root.add(b); bones[n] = b; };
  for (const [s, x] of [["L", 1], ["R", -1]]) { put(`upperleg01.${s}`, .094 * x, 0, 0); put(`lowerleg01.${s}`, .12 * x, standing ? -.42 : -.03, standing ? 0 : .42); } put("spine01", 0, .40, -.02); root.rotation.y = yaw; root.updateMatrixWorld(true); return { root, bones };
};
const inside = (p, x, y, z) => { const at = new Vector3(x, .55 + y, z).applyAxisAngle(new Vector3(0, 1, 0), p.root.rotation.y); return boxesOf(p).some((m) => { const q = at.clone().applyMatrix4(m); return Math.max(Math.abs(q.x), Math.abs(q.y), Math.abs(q.z)) < 1; }); };
for (const yaw of [0, 1, -2.5]) test(`the cushion somebody sits in gives way inside them, and nowhere else, turned by ${yaw}`, () => {
  const p = body({ yaw }); for (const [x, y, z] of [[0, 0, 0], [0, 0, .25], [.1, -.05, .1], [-.1, 0, .1], [0, .2, 0], [0, -.15, .05]]) assert.ok(inside(p, x, y, z), `inside: ${x} ${y} ${z}`);
  for (const [x, y, z] of [[.19, 0, 0], [-.19, 0, .1], [0, -.19, 0], [0, -.19, .2], [0, .2, .16], [0, .2, -.11], [.13, .25, 0], [0, 0, .40], [0, .1, .25]]) assert.ok(!inside(p, x, y, z), `not inside: ${x} ${y} ${z}`);
});
test("only for somebody who sits, and is there", () => {
  assert.equal(boxesOf(body({ standing: true })).length, 0); assert.equal(boxesOf(body({ lying: true })).length, 0); assert.equal(boxesOf({ bones: {} }).length, 0);
  const s = createSitters(), p = body(); s.update([{ person: p, root: { visible: true } }, { person: body({ yaw: 1 }), root: { visible: false } }]); const one = s.uniforms.sitting.value; assert.equal(one, boxesOf(p).length); s.update([]); assert.equal(s.uniforms.sitting.value, 0);
  s.update(Array.from({ length: 9 }, () => ({ person: body(), root: { visible: true } }))); assert.equal(s.uniforms.sitting.value, s.uniforms.sitters.value.length, "no more than there is room for");
});
test("the loose cushions of the sofa and the armchair are found, and the sofa itself stays whole", () => {
  const dir = new URL("../../../../public/scene-maker/assets/", import.meta.url), { pieces } = JSON.parse(fs.readFileSync(new URL("rooms.json", dir))), raw = zlib.gunzipSync(fs.readFileSync(new URL("rooms.bin", dir)));
  for (const [name, many] of [["sofa", 2], ["armchair", 1]]) { const d = pieces[name], loose = looseOf(raw.subarray(d.c, d.c + d.n * 4), d.loose), n = loose.reduce((a, b) => a + b, 0); assert.equal(d.loose.length, many); assert.equal(n, many * 786, `${name}: ${n}`); }
});
