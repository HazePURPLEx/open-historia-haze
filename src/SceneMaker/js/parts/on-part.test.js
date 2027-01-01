// Run: node --test src/SceneMaker/js/parts/on-part.test.js
import test from "node:test"; import assert from "node:assert/strict"; import * as THREE from "three"; import { createExtras, isPair, mend, soundTo } from "./parts.js"; import { endFor, keepEnds, restingOn, soundOn } from "./on-part.js";
const person = () => { const root = new THREE.Group(), names = ["head", "neck01", "neck03", "spine01", "spine05"], rest = { head: { head: [0, 1.6, 0], tail: [0, 1.8, 0] }, neck01: { head: [0, 1.45, 0], tail: [0, 1.5, 0] }, neck03: { head: [0, 1.52, 0], tail: [0, 1.6, 0] }, spine01: { head: [0, 1.3, 0], tail: [0, 1.4, 0] }, spine05: { head: [0, 1, 0], tail: [0, 1.1, 0] } }, bones = {}; for (const n of names) { bones[n] = new THREE.Bone(); bones[n].position.set(...rest[n].head); root.add(bones[n]); } root.updateMatrixWorld(true); return { root, bones, rest, radii: {}, mouth: {}, eyes: {}, version: 1 }; };
const on = (ex, a, more = {}) => ({ mesh: "body", v: 0, ex, s: 0, m: 0, f: 0, n: 0, w: [0, 0], a, ...more }), trunk = (more = {}) => ({ id: "d", kind: "free", place: "spine", both: false, thick: .05, taper: 0, path: [[0, 0, 0], [0, 0, -.3], [0, 0, -.6]], ...more });
const footOf = (p, id) => { const l = []; p.root.updateMatrixWorld(true); p.root.traverse((o) => { if (o.userData.extra === id) l.push(new THREE.Vector3().setFromMatrixPosition(o.parent.parent.matrixWorld)); }); return l; };
test("where a part stands on another is kept whole, and a broken one falls back to the skin", () => {
  const to = on("d", [.1, .2, .3], { s: -1, f: 7, n: 90, w: [.2, .3] }); assert.deepEqual(soundTo(to), to); assert.deepEqual(mend({ kind: "horn", to }).to, to); assert.deepEqual(soundTo({ ...to, a: [1, NaN, 0] }), { mesh: "body", v: 0 }); assert.deepEqual(soundTo({ ...to, w: null }), { mesh: "body", v: 0 });
  assert.deepEqual(soundTo({ mesh: "body", v: 3, c: [0, 1.5, 0] }), { mesh: "body", v: 3, c: [0, 1.5, 0] }); assert.deepEqual(soundOn({ c: [0, "a", 0] }), {}); assert.deepEqual(soundOn({ ...to, w: [9, 9] }).w, [1, 0]);
});
test("one or a pair: as it was for whoever has it on, and anywhere for whoever asks for it", () => {
  assert.equal(mend({ kind: "tail", place: "lowerback", both: true }).both, false); assert.equal(mend({ kind: "tail", place: "lowerback", both: true, pair: true }).both, true); assert.equal(mend({ kind: "horn", place: "temples" }).both, true);
  const limb = { mesh: "body", v: 1, on: "arm", m: 0, p: 2 }; assert.equal(isPair(mend({ kind: "horn", to: limb })), false); assert.equal(isPair(mend({ kind: "horn", to: limb, pair: true })), true);
  const p = person(), x = createExtras(p); for (const place of ["chin", "nape", "spine", "lowerback"]) { x.set([{ id: "a", kind: "horn", place, both: true, pair: true }]); const [a, b] = footOf(p, "a"); assert.ok(a.x > .01 && Math.abs(a.x + b.x) < 1e-6 && Math.abs(a.y - b.y) < 1e-6, place); }
});
test("a part stands on the outside of another, goes where that one goes, and keeps its own size", () => {
  const p = person(), x = createExtras(p); x.set([{ id: "h", kind: "horn", both: false, to: on("d", [0, .05, -.3]) }, trunk()]); const [a] = footOf(p, "h"), [d] = footOf(p, "d"); assert.ok(Math.abs(a.y - d.y - .044) < .004 && Math.abs(a.z - d.z + .3) < .01, a.toArray().join());
  x.set([{ id: "h", kind: "horn", both: false, to: on("d", [0, .05, -.3]) }, trunk({ size: 2 })]); const [b] = footOf(p, "h"); assert.ok(Math.abs(b.y - d.y - .094) < .004 && Math.abs(b.z - d.z + .6) < .02, b.toArray().join()); let s = 0; p.root.traverse((o) => { if (o.userData.extra === "h") s = o.getWorldScale(new THREE.Vector3()).x; }); assert.ok(Math.abs(s - 1) < 1e-6);
  p.bones.spine01.position.x = 1; assert.ok(Math.abs(footOf(p, "h")[0].x - 1) < .01); x.set([{ id: "h", kind: "horn", place: "crown", both: false, to: on("gone", [0, .05, 0]) }]); assert.equal(footOf(p, "h").length, 1); x.dispose(); p.root.traverse((o) => assert.ok(!o.userData.extra));
});
test("a pair on a pair, on one, and one of a pair; on what swings too", () => {
  const p = person(), x = createExtras(p), both = (l) => { assert.equal(l.length, 2); assert.ok(Math.abs(l[0].x + l[1].x) < .012 && Math.abs(l[0].y - l[1].y) < .012 && Math.abs(l[0].x) > .01, l.map((v) => v.toArray()).join(" | ")); };
  for (const kind of ["horn", "ram", "bat", "tentacle", "antenna"]) { x.set([{ id: "k", kind, place: "upperback", both: true }, { id: "h", kind: "horn", both: true, to: on("k", [.02, .06, 0], { s: 1 }) }]); x.update(0); both(footOf(p, "h")); x.set([{ id: "k", kind, place: "upperback", both: true }, { id: "h", kind: "horn", both: false, to: on("k", [.02, .06, 0], { s: -1 }) }]); assert.equal(footOf(p, "h").length, 1); assert.ok(footOf(p, "h")[0].x < 0, kind); }
  x.set([trunk(), { id: "h", kind: "horn", both: true, to: on("d", [.05, 0, -.3]) }]); both(footOf(p, "h"));
});
test("parts that stand on each other in a ring are all there, and never stop the page", () => {
  const p = person(), x = createExtras(p); x.set([{ id: "a", kind: "horn", both: false, to: on("b", [0, .1, 0]) }, { id: "b", kind: "horn", both: false, to: on("a", [0, .1, 0]) }]); assert.equal(footOf(p, "a").length + footOf(p, "b").length, 2); x.one({ id: "a", kind: "gem", both: false }); assert.equal(footOf(p, "a").length + footOf(p, "b").length, 2);
  assert.deepEqual([...restingOn("a", [{ id: "a" }, { id: "b", to: { ex: "a" } }, { id: "e" }], [{ id: "c", to: { ex: "b" } }, { id: "d", to: { on: "c" } }])], ["a", "b", "c", "d"]);
});
test("nothing hangs in the air where a head was: it stands on the end that is left, each on its own side", () => {
  const p = person(), x = createExtras(p); x.set([{ id: "h", kind: "horn", place: "crown", both: true }]); assert.ok(footOf(p, "h")[0].y > 1.7);
  p.off = { bones: new Set(["head", "neck03"]) }; const ring = Array.from({ length: 24 }, (_, i) => [Math.cos(i / 24 * 6.283) * .05, Math.sin(i / 24 * 6.283) * .05]), pos = [...ring.flatMap(([a, b]) => [a, 1.5, b]), ...ring.flatMap(([a, b]) => [a * .5, 1.515, b * .5]), 0, 1.52, 0]; keepEnds(p, [{ mid: new THREE.Vector3(0, 1.5, 0), n: new THREE.Vector3(0, 1, 0), pos, from: Array.from({ length: 49 }, () => 0), ix: [], wide: .05 }], () => "neck01");
  p.standAgain(); const [a, b] = footOf(p, "h"); assert.ok(a.y > 1.48 && a.y < 1.53 && a.x > .02 && Math.abs(a.x + b.x) < .005, a.toArray().join()); assert.equal(endFor(p, [0, 1.9, 0], true), null); assert.equal(endFor({ off: null }, [0, 0, 0]), null);
  p.off = null; p.standAgain(); assert.ok(footOf(p, "h")[0].y > 1.7);
});
test("put down on a wing it stands on the side it was put, from the front as from behind", () => {
  const p = person(), x = createExtras(p), wing = { id: "k", kind: "bat", place: "upperback", both: true }, tip = () => { const l = []; p.root.updateMatrixWorld(true); p.root.traverse((o) => { if (o.isMesh && o.userData.extra === "h") l.push(new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3())); }); return l; };
  const seen = []; for (const way of [-1, 1]) for (const side of [1, -1]) { x.set([wing]); p.root.updateMatrixWorld(true); let hit = null; for (let a = .2; a < .5 && !hit; a += .02) for (let y = 1.2; y < 1.9 && !hit; y += .02) hit = x.at({ origin: new THREE.Vector3(side * a, y, -3 * way), direction: new THREE.Vector3(0, 0, way) }, { carry: true }); assert.ok(hit, "a wing there"); assert.equal(hit.side, side); seen.push(hit.to.b || 0);
    x.set([wing, { id: "h", kind: "horn", both: true, to: soundTo(hit.to) }]); const l = tip(); assert.equal(l.length, 2); const near = l.reduce((a, b) => (Math.abs(a.x - hit.point[0]) < Math.abs(b.x - hit.point[0]) ? a : b)); assert.ok((near.z - hit.point[2]) * way < -.005, `${way} ${side}: ${near.z} by ${hit.point[2]}`); assert.ok(l.every((c) => (c.z - hit.point[2]) * way < .01)); }
  assert.deepEqual(seen, seen[0] ? [1, 1, 0, 0] : [0, 0, 1, 1]); x.dispose();
});
