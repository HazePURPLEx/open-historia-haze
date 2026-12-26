// Run: node --test js/move/folded.test.js
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { createMover } from "./move.js";
const sk = JSON.parse(fs.readFileSync(["../../assets/skeleton.json", "../../../../public/scene-maker/assets/skeleton.json"].map((at) => new URL(at, import.meta.url)).find((at) => fs.existsSync(at)))), room = () => createMover({ ground: () => 0, places: () => [] }).attach("him", sk.him).attach("her", sk.her), WHO = ["him", "her"];
// A place in the room as the chest sees it: to their left, up, and in front.
const seenBy = (B, p) => { const [x, y, z, w] = B.Q[5], v = p.map((c, i) => c - B.P[5][i]), t = [2 * (v[1] * z - v[2] * y), 2 * (v[2] * x - v[0] * z), 2 * (v[0] * y - v[1] * x)]; return [v[0] + w * t[0] + t[1] * z - t[2] * y, v[1] + w * t[1] + t[2] * x - t[0] * z, v[2] + w * t[2] + t[0] * y - t[1] * x]; };
const apart = () => { const m = room(); m.together({ gap: 1.4 }); return m; };

test("folded arms lie over each other in front of the chest, with the elbows down", () => {
  const m = apart(); for (const w of WHO) m.ready("armsfolded", w);
  WHO.forEach((w, i) => { const B = m.pair.b[i]; [0, 1].forEach((k) => {
    const side = k ? -1 : 1, palm = seenBy(B, [...B.palmAt[k]]), elbow = seenBy(B, [...B.elbow[k]]), name = `${w} ${k ? "right" : "left"}`;
    assert.ok(palm[0] * side < -.02, `${name} hand is past the middle: ${palm}`); assert.ok(palm[2] > .05, `${name} hand is in front: ${palm}`); assert.ok(elbow[0] * side > .1, `${name} elbow is on its own side: ${elbow}`); assert.ok(B.sh[k][1] - B.elbow[k][1] > .12, `${name} elbow is down: ${B.sh[k][1] - B.elbow[k][1]}`);
  }); });
});
test("one hand on the other arm is still laid on that arm, wherever it is", () => {
  const m = apart(); m.link("ownarm", "her", { part: "handL", stay: true, must: false }); const B = m.pair.b[1], a = B.P[B.a[1].ids[2]], b = B.elbow[1], u = b.map((x, i) => x - a[i]), t = Math.max(0, Math.min(1, u.reduce((s, x, i) => s + x * (B.palmAt[0][i] - a[i]), 0) / u.reduce((s, x) => s + x * x, 0)));
  assert.ok(Math.hypot(...a.map((x, i) => x + u[i] * t - B.palmAt[0][i])) < .11);
});
