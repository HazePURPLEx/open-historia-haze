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
