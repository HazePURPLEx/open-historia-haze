// Run: node --test js/move/feet.test.js
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { createMover, blankAnimation } from "./move.js"; import { FX, FZ, FDIR, LEG } from "./rig.js";
const sk = JSON.parse(fs.readFileSync(["../../assets/skeleton.json", "../../../../public/scene-maker/assets/skeleton.json"].map((at) => new URL(at, import.meta.url)).find((at) => fs.existsSync(at)))), two = () => createMover({ ground: () => 0, places: () => [] }).attach("him", sk.him).attach("her", sk.her);
test("a heel that comes up leaves the toes flat where they are", () => {
  const m = two(); m.pose(null); const B = m.pair.b[0], toe = B.l[0].ids[5]; const flat = [...B.P[toe]]; m.set("him", "footL", "lift", 30); const up = [...B.P[toe]]; assert.ok(Math.hypot(...flat.map((v, c) => v - up[c])) < .006, `${flat} ${up}`); assert.ok(B.ankle[0][1] > .12, String(B.ankle[0][1]));
});
test("in a dance no foot comes down on the other one's", () => {
  const m = two(); m.pose(null); m.together({ gap: .3 }); const clip = m.compile({ ...blankAnimation(), poses: [{ ...m.current(), hold: 14, time: 1, act: { key: "dance", steps: "box", holding: "own", tempo: 76, size: .6, hips: .5, near: .8, between: true, spin: .5, bounce: .15 } }], loop: false, life: 0 }); clip.prepare(); let least = 9;
  const at = (B, k, u) => { const o = LEG[k], d = B.x[o + FDIR]; return [B.x[o + FX] + Math.sin(d) * u, B.x[o + FZ] + Math.cos(d) * u]; }, along = [0, .09, .17]; for (let t = .5; t < 13.5; t += .1) { clip.set(t); const [A, B] = m.pair.b; for (const i of [0, 1]) for (const j of [0, 1]) for (const u of along) for (const v of along) { const p = at(A, i, u), q = at(B, j, v); least = Math.min(least, Math.hypot(p[0] - q[0], p[1] - q[1])); } } assert.ok(least > .065, String(least));
});
test("somebody new, with longer or shorter legs, stands at once as they go on standing, and not on the legs of whoever was there", () => {
  for (const k of [1.12, .9]) {
    const her = JSON.parse(JSON.stringify(sk.her)), m = createMover({ ground: () => 0, places: () => [] }).attach("him", sk.him).attach("her", her); m.pose(null); const B = m.pair.b[1], knee = () => [...B.knee[0], B.H[1]];
    for (const r of Object.values(her.rest)) for (const end of ["head", "tail"]) if (r[end]) r[end] = r[end].map((v) => v * k); her.version = (her.version || 0) + 1; m.pose(null); const first = knee(); m.pose(null); knee().forEach((v, c) => assert.ok(Math.abs(v - first[c]) < 1e-4, `${k}: ${first} ${knee()}`));
  }
});
