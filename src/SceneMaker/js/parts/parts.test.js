// Run: node --test js/parts/parts.test.js
import { usualOf } from "../../../runtime/rules/numbers.js";
import test from "node:test"; import assert from "node:assert/strict"; import * as THREE from "three"; import { createExtras, KINDS, SPOTS, mend, mendAll } from "./parts.js";
const bones = () => { const b = {}; for (const n of ["head", "neck03", "spine01", "spine05", ...["L", "R"].flatMap((s) => ["shoulder01", "upperarm02", "lowerarm01", "wrist", "lowerleg01", "foot"].map((x) => `${x}.${s}`))]) b[n] = new THREE.Bone(); return b; };
const person = () => ({ bones: bones(), rest: {}, radii: {}, mouth: { crown: [0, .15, -.01], forehead: [0, .11, .1], chin: [0, -.07, .1] }, eyes: { left: [.03, .04, .09] }, version: 1 });
// (Those cut off a model have files of their own: real.test.js.)
test("every kind, in every place, at both ends of every slider, is made of real numbers", () => {
  const x = createExtras(person()); for (const k of KINDS) for (const s of SPOTS) for (const at of [-9, 0, 9]) { x.set([{ kind: k.key, place: s.key, both: true, size: at, long: at, wide: at, curve: at, lean: at * 10, turn: at * 20, up: at, round: at }]); x.update(.016, true); x.update(.016, true); }
  const p = person(), y = createExtras(p); for (const k of KINDS.filter((q) => !q.real)) { y.set([{ kind: k.key }]); y.update(.016); let n = 0; for (const b of Object.values(p.bones)) b.traverse((o) => { if (o.isMesh) { n += 1; assert.ok(o.geometry.attributes.position.array.every(Number.isFinite), k.key); assert.ok(o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count); } }); assert.ok(n, k.key); }
  y.dispose(); for (const b of Object.values(p.bones)) assert.equal(b.children.length, 0);
});
test("a broken or silly record is made sound or left out, and never throws", () => {
  assert.equal(mend(null), null); assert.equal(mend({ kind: "nothing" }), null); assert.equal(mendAll("x").length, 0); assert.equal(mendAll(Array.from({ length: 300 }, () => ({ kind: "horn" }))).length, usualOf("m-parts"));
  const m = mend({ kind: "tail", place: "somewhere", both: true, size: 1e9, colour: "url(x)", shape: "x" }); assert.deepEqual([m.place, m.both, m.size, m.colour], ["lowerback", false, 10, "skin"]); assert.ok(mend({ kind: "drawn", shape: [[1, 2], ["a", 1], null, [1e9, 0]] }).shape.length === 2);
});
test("where a part stands: on the skin, or on a limb that was put on", async () => {
  const { soundTo, mend } = await import("./parts.js");
  assert.deepEqual(soundTo({ mesh: "body", v: 5 }), { mesh: "body", v: 5 }); assert.deepEqual(soundTo({ mesh: "head", v: 5, on: "arm3", m: 1, p: 9 }), { mesh: "head", v: 5, on: "arm3", m: 1, p: 9 }); assert.deepEqual(soundTo({ mesh: "body", v: 5, on: "arm3", p: -1 }), { mesh: "body", v: 5 });
  assert.deepEqual(mend({ kind: "horn", to: { mesh: "body", v: 3, on: "a", p: 2 } }).to, { mesh: "body", v: 3, on: "a", m: 0, p: 2 });
});
