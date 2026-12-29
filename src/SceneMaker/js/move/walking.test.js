// Run: node --test js/move/walking.test.js
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { blankAnimation, createMover } from "./move.js";
const sk = JSON.parse(fs.readFileSync(["../../assets/skeleton.json", "../../../../public/scene-maker/assets/skeleton.json"].map((at) => new URL(at, import.meta.url)).find((at) => fs.existsSync(at))));
// How far `p` is in front of `o`, the way they face (m)
const ahead = (B, p, o) => (p[0] - o[0]) * Math.sin(B.x[3]) + (p[2] - o[2]) * Math.cos(B.x[3]);
test("walking, each arm goes with the other side's foot, and nobody crouches on the way", () => {
  const m = createMover({ ground: () => 0 }).attach("him", sk.him).attach("her", sk.her), poses = []; m.pose(null); m.together({ gap: .95 }); const p = m.current(); for (const w of ["him", "her"]) p[w].hips.yaw = 0; m.pose(p); for (const w of ["him", "her"]) m.ready("stand", w); m.together({ move: [0, -1.6] }); poses.push({ ...m.current(), hold: .3, time: 3.6 }); m.together({ move: [0, 3.4] }); poses.push({ ...m.current(), hold: .6, time: 1 });
  const clip = m.compile({ ...blankAnimation(), poses, loop: false }); clip.prepare(); const sums = [0, 1].map(() => ({ same: 0, feet: 0, arms: 0, most: 0, low: 0 }));
  for (let t = .3; t < 3.9; t += .05) { clip.set(t, false); m.pair.b.forEach((B, b) => { const s = sums[b]; s.low = Math.max(s.low, B.stand - B.H[1]); if (t < 1.2 || t > 3) return; const f = ahead(B, B.ankle[1], B.ankle[0]), a = ahead(B, B.wrist[0], B.sh[0]) - ahead(B, B.wrist[1], B.sh[1]); s.same += f * a; s.feet += f * f; s.arms += a * a; s.most = Math.max(s.most, Math.abs(a)); }); }
  for (const s of sums) { const go = s.same / Math.sqrt(s.feet * s.arms); assert.ok(go > .85, `arms and feet go together: ${go.toFixed(2)}`); assert.ok(s.most > .25, `the hands are ${(s.most * 100).toFixed(0)} cm apart at most`); assert.ok(s.low < .08, `the hips go down ${(s.low * 100).toFixed(1)} cm`); }
});
