// Run: node --test src/SceneMaker/js/move/onlap.test.js   (Sitting on the other's lap, begun from Talk, where they already sit turned to each other with their hands busy.)
import test from "node:test"; import assert from "node:assert/strict"; import { PAIRS, moverFor } from "../../../../tools/scene-maker-moves/lab.mjs";
PAIRS.slim = { him: { shape: { height: 198 }, look: { wear: { top: "jumper" } } }, her: { shape: { height: 165 }, look: { hair: "bob", wear: { onepiece: "dress", over: "none" } } } };
for (const pair of ["usual", "broad", "tallshort", "slim"]) test(`from every pose of Talk she sits upright on his lap, and their heads stay apart: ${pair}`, async () => {
  const m = await moverFor(pair), [A, B] = m.pair.b, talk = m.start("talk", { place: "living" });
  for (const [i, pose] of talk.poses.entries()) { m.pose(pose); m.link("lap", "her"); const eyes = Math.hypot(...[0, 1, 2].map((k) => A.eye[k] - B.eye[k]));
    assert.ok(!m.current().links.some((l) => l.who === "her" && l.key === "knee"), `pose ${i + 1}: her hand is still on his knee`);
    assert.ok(eyes > .18, `pose ${i + 1}: their eyes are ${(eyes * 100).toFixed(0)} cm apart`); assert.ok(B.eye[1] > A.eye[1] - .05, `pose ${i + 1}: she is bent double, her eyes ${((A.eye[1] - B.eye[1]) * 100).toFixed(0)} cm under his`); }
});
