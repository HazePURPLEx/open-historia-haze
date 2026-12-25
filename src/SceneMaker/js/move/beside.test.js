// Run: node --test js/move/beside.test.js
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { blankAnimation, createMover } from "./move.js";
const sk = JSON.parse(fs.readFileSync(["../../assets/skeleton.json", "../../../../public/scene-maker/assets/skeleton.json"].map((at) => new URL(at, import.meta.url)).find((at) => fs.existsSync(at))));
// How far into the other one a forearm or a hand is that holds nothing (m)
const deepest = (pair, b, k) => { const B = pair.b[b], O = pair.b[1 - b].cover; if (pair.holds[b][k] > .6) return 0; let deep = 0; for (let u = 0; u <= 1.6; u += .2) { const at = [0, 1, 2].map((i) => (u <= 1 ? B.elbow[k][i] + (B.wrist[k][i] - B.elbow[k][i]) * u : B.wrist[k][i] + B.palmD[k][i] * B.a[k].handLong * (u - 1) * 2)); deep = Math.max(deep, O.depth(at, null, 0, .1)); } return deep; };
// They sit close on a sofa, hands in their laps, and get up. (A hand that let go used to be sent outwards whatever was there: 141 mm into her. There is little room as they pass, so a few centimetres are let be.)
const sofa = { id: "sofa-middle", yaw: 0, at: [.15, .43, -1.52], kind: "seat" }, ground = (x, z) => (x > -.9 && x < 1.2 && z > -1.88 && z < -1.16 ? .43 : 0);
test("two who sit side by side get up without an arm going through the other", () => {
  const m = createMover({ ground, places: () => [{ id: "living", spots: [sofa] }] }).attach("him", sk.him).attach("her", sk.her), poses = [];
  m.pose(null); m.place("both", sofa); m.together({ gap: .72 }); for (const w of ["him", "her"]) m.ready("sitlegs", w); poses.push({ ...m.current(), hold: .5, time: 1 }); m.pose(null); m.together({ gap: 1 + Math.max(0, m.touch() - .24) }); m.together({ move: [.15, .1] }); poses.push({ ...m.current(), hold: .3, time: 1 });
  const clip = m.compile({ ...blankAnimation(), poses, loop: false }); clip.prepare(); let deep = 0, when = "";
  for (let t = 0; t < clip.length; t += 1 / 30) { clip.set(t, false); for (const b of [0, 1]) for (const k of [0, 1]) { const d = deepest(m.pair, b, k); if (d > deep) { deep = d; when = `${b ? "her" : "his"} ${k ? "right" : "left"} at ${t.toFixed(2)} s`; } } }
  assert.ok(deep < .05, `${(deep * 1000).toFixed(0)} mm, ${when}`);
});
test("an arm that goes round their shoulders goes up and over, there and back, never across in front of them", () => {
  const m = createMover({ ground, places: () => [{ id: "living", spots: [sofa] }] }).attach("him", sk.him).attach("her", sk.her), poses = [], sit = (o) => { m.pose(null); m.place("both", sofa); if (o) m.link("around", "him", { stay: false }); poses.push({ ...m.current(), hold: .5, time: 1.5 }); };
  sit(false); sit(true); sit(false); const k = poses[1].links.find((l) => l.key === "around").part === "handR" ? 1 : 0, clip = m.compile({ ...blankAnimation(), poses, loop: false }); clip.prepare(); let across = 0, held = false; const [P, Q] = m.pair.b, at = (p) => { const [x, y, z, w] = Q.Q[5], v = [0, 1, 2].map((i) => p[i] - Q.P[5][i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; return [[1 - 2 * (y * y + z * z), 2 * (x * y + w * z), 2 * (x * z - w * y)], [2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x)], [2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y)]].map((axis) => dot(axis, v)); };
  for (let t = 0; t < clip.length; t += 1 / 30) { clip.set(t, false); held ||= m.pair.holds[0][k] > .99; for (const u of [.4, .7, 1]) { const [x, y, z] = at(P.wrist[k].map((v, i) => P.elbow[k][i] + (v - P.elbow[k][i]) * u)); if (Math.abs(x) < .15 && y > -.2 && y < .4 && z > .03 && z < .4) across += 1; } } assert.ok(held); assert.equal(across, 0);
});
