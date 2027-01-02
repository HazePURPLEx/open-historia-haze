/*! Open Historia — tests of the way through a great portal © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/Space/fly/gate/gate.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { Group, Matrix3, Matrix4, Quaternion, Texture, Vector3 } from "three";
import { across, createGate, crosses, frameOf } from "./gate.js";

const V = (...of) => new Vector3(...of), near = (a, b, why) => assert.ok(a.distanceTo(b) < 1e-6, `${why}: ${a.toArray()} / ${b.toArray()}`), turned = (x, y) => new Quaternion().setFromAxisAngle(V(0, 1, 0), y).multiply(new Quaternion().setFromAxisAngle(V(1, 0, 0), x));
const portal = (open = 1) => ({ group: new Group(), base: new Matrix4(), r: 190, open, uniforms: { real: { value: 0 }, beyond: { value: null }, there: { value: new Matrix3() } } });

test("through the door only inside its frame, and told by the side he came from", () => {
  assert.equal(crosses(V(0, 0, 5), V(0, 0, -5), 10), 1); assert.equal(crosses(V(0, 0, -5), V(0, 0, 5), 10), -1); assert.equal(crosses(V(20, 0, 5), V(20, 0, -5), 10), 0); assert.equal(crosses(V(0, 0, 5), V(0, 0, 1), 10), 0); assert.equal(crosses(null, V(0, 0, 1), 10), 0);
});
test("he comes out on the side ships leave by, whichever he went in by, as fast and at the same spot of the door", () => {
  const from = { at: V(10, 20, 30), turn: turned(0.4, 1.1), size: 2 }, to = { at: V(-500, 0, 90), turn: turned(-0.3, 2.5), size: 2 };
  for (const side of [1, -1]) {
    const by = across(from, to, side), way = V(0, 0, -side * 95).applyQuaternion(from.turn), out = by.way(way); near(out, V(0, 0, -95).applyQuaternion(to.turn), "way");
    near(by.place(from.at), to.at, "middle"); const spot = V(30, 40, 0).applyQuaternion(from.turn).add(from.at), there = by.place(spot); assert.ok(Math.abs(there.distanceTo(to.at) - 50) < 1e-6);
    near(V(0, 0, -1).applyQuaternion(by.turn(new Quaternion().setFromUnitVectors(V(0, 0, -1), way.clone().normalize()))), out.clone().normalize(), "nose");
  }
});
test("where a portal stands comes from its group and its own base", () => { const one = portal(); one.group.position.set(1, 2, 3); one.group.scale.setScalar(2); one.base.makeTranslation(5, 0, 0); const { at, size } = frameOf(one); near(at, V(11, 2, 3), "at"); assert.equal(size, 2); });
const flies = ({ door, open, ready }) => {
  const gate = createGate(); gate.take(portal(door)); gate.open = open; if (ready) gate.seen = { texture: new Texture(), turn: new Quaternion() };
  const state = { at: V(0, 0, 60), way: V(0, 0, -95), turn: new Quaternion() }; for (let n = 0; n < 60; n++) { state.at.addScaledVector(state.way, 1 / 60); gate.moved(state, 1 / 60); } return { gate, state };
};
test("open for him and ready, it lets him in", () => { const { gate } = flies({ door: 1, open: true, ready: true }); assert.equal(gate.passed, 1); });
test("open for freighters but not for him, or the other world not ready yet: he is turned back", () => { for (const one of [{ door: 1, open: false, ready: true }, { door: 1, open: false, ready: false }]) { const { gate, state } = flies(one); assert.equal(gate.passed, 0); assert.ok(state.at.z > 0 && state.way.z > 0); assert.ok(gate.told(state, V(0, 0, -1)).shut); } });
test("folded shut, the door itself is what stops him (made/planet/ring/sailing.test.js), and nothing here takes him anywhere", () => { const { gate, state } = flies({ door: 0, open: false, ready: false }); assert.equal(gate.passed, 0); assert.ok(state.at.z < 0 && state.way.z < 0); });
