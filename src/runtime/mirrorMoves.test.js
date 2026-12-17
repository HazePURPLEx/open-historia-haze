import test from "node:test";
import assert from "node:assert/strict";
import { mirrorMoves } from "./mirrorMoves.js";

const world = (states) => ({ household: { mirrors: [["Ana Reed", "warlord"], ["Bea Cole", "architect"], ["Cat Dunn", "paragon"]].map(([name, form], at) => ({ name, form, ...states[at] })) } });
const labels = (states, names) => mirrorMoves(world(states), names).map((entry) => entry.label);

test("a Mirror in a scene brings the moves that go with what she knows of him", () => {
  const no = { knows: "no" }, yes = { knows: "yes" }, back = { knows: "yes", back: true };
  assert.deepEqual(labels([no, no, no], ["Ana Reed"]), [], "one who has no idea gives nothing away");
  assert.deepEqual(labels([{ knows: "suspects" }, no, no], ["ana reed"]), ["Let Ana find out"]);
  assert.deepEqual(labels([yes, yes, no], ["Bea Cole"]), ["Bea's Architect", "What only Bea likes"], "only those who are there");
  assert.ok(labels([yes, yes, no], ["Ana Reed", "Bea Cole"]).includes("Compare notes"));
  assert.ok(!labels([back, back, yes], ["Ana Reed"]).includes("All three men"));
  assert.ok(labels([back, back, back], ["Ana Reed"]).includes("All three men"));
  assert.deepEqual(mirrorMoves({}, ["Ana Reed"]), []);
});
