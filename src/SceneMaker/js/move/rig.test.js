import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { createMover, blankPose } from "./move.js"; import { BONES, PARENT } from "./rig.js";
const sk = JSON.parse(fs.readFileSync(new URL("../../../../public/scene-maker/assets/skeleton.json", import.meta.url))), turned = ([x, y, z], [a, b, c, w]) => { const t = [2 * (b * z - c * y), 2 * (c * x - a * z), 2 * (a * y - b * x)]; return [x + w * t[0] + b * t[2] - c * t[1], y + w * t[1] + c * t[0] - a * t[2], z + w * t[2] + a * t[1] - b * t[0]]; }, apart = (p, q) => Math.hypot(...[0, 1, 2].map((i) => p[i] - q[i]));
const mover = () => createMover({ ground: () => 0, places: () => [] }).attach("him", sk.him).attach("her", sk.her);
test("an arm is where its bones draw it: every bone hangs from the one before as that one has turned", () => {
  const m = mover(); m.pose(blankPose()); for (const B of m.pair.b) for (const [out, up, fwd] of [[.1, -.8, .2], [.5, .3, .3], [.2, .1, .7], [.6, -.1, -.1]]) for (const k of [0, 1]) {
    const to = [B.sh[k][0] + B.a[k].out * out * B.a[k].len, B.sh[k][1] + up * B.a[k].len, B.sh[k][2] + fwd * B.a[k].len]; B.arm(k, to); assert.ok(apart(B.wrist[k], to) < .003, `the wrist is ${apart(B.wrist[k], to)} from where it was sent`);
    for (const id of B.a[k].ids) { const up_ = PARENT[id], o = turned(B.off[id], B.Q[up_]), at = [0, 1, 2].map((i) => B.P[up_][i] + o[i]); assert.ok(apart(at, B.P[id]) < 1e-4, `${BONES[id]} ${apart(at, B.P[id])}`); } }
});
