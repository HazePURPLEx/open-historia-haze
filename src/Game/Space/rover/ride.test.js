import test from "node:test";
import assert from "node:assert/strict";
import { Box3, Group, PerspectiveCamera, Vector3 } from "three";
import { createWalker } from "../walk/walker.js";
import { createSolid } from "../walk/solid.js";
import { ROVER } from "../human/rover.js";
import { point } from "./drive.js";
import { beside, chase, createRide } from "./ride.js";

const land = { solid: createSolid(), ground: () => 0, sea: () => -100 };
const ship = { x: 0, z: 0 }, door = { x: 7, z: 7, turn: 0 };
const walk = { all: {}, renderer: { domElement: { height: 600 } }, scene: new Group(), camera: new PerspectiveCamera() };

test("the original cabin and six separate tyres keep their metre scale", () => {
  const r = createRide(walk, land, ship, door, 3.71);
  const [body, ...tyres] = walk.scene.children[0].children;
  assert.equal(tyres.length, 6);
  const size = m => new Box3().setFromBufferAttribute(m.geometry.attributes.position).getSize(new Vector3());
  assert.ok(Math.abs(size(body).z - ROVER.long) < 0.2);
  for (const m of tyres) {
    const box = size(m);
    assert.ok(box.y > 1 && box.y < 1.15 && box.x > 0.4 && box.x < 0.46);
  }
  r.dispose();
  assert.equal(walk.scene.children.length, 0);
});

test("walk up, board, drive, stop, use the clear side and walk again", () => {
  const r = createRide(walk, land, ship, door, 1.62);
  const walker = r.controls(createWalker({ ...door, ...land })), { me } = walker;
  assert.ok(!r.offers(me));
  walker.step(0.75, { ahead: true, fast: true });
  assert.equal(r.hint(me), "enter");
  r.use(me);
  walker.step(3, { ahead: true, right: true });
  const { car } = r;
  assert.equal(car.x, me.x);
  assert.ok(car.speed > 3);
  r.use(me);
  assert.equal(r.driving, true);
  walker.step(4, { jump: true });
  const out = beside(car, land);
  const wall = createSolid().post(out.x, out.z, 0.3);
  const other = beside(car, { ...land, solid: wall });
  assert.ok(Math.hypot(other.x - out.x, other.z - out.z) > 4);
  assert.equal(beside(car, { ...land, sea: () => 1 }), null);
  r.use(me);
  assert.equal(r.driving, false);
  assert.equal(me.x, out.x);
  walker.step(0.5, { back: true });
  assert.notEqual(me.x, out.x);
  const parked = r.clear(point(car, 1, 0));
  assert.ok(Math.hypot(parked.x - car.x, parked.z - car.z) > ROVER.wide / 2);
  r.dispose();
});

test("a ridge and the ground behind it cannot swallow the chase camera", () => {
  const ground = (_, z) => z < -8 ? 7 : z < -4 ? 5 : 0;
  chase(walk.camera, { x: 0, y: 0, z: 0, yaw: 0 }, { ...land, ground }, 0, -2);
  const eye = walk.camera.position;
  assert.ok(eye.y > ground(eye.x, eye.z) + 0.8);
  assert.ok((eye.y + 1.55) / 2 > 5);
});

test("only tyres in contact leave tracks, the trail is bounded and dust settles", () => {
  const r = createRide(walk, land, ship, door, 3.71);
  const walker = r.controls(createWalker({ ...beside(r.car, land), ...land }));
  r.use(walker.me);
  const [, marks, dust] = walk.scene.children;
  r.car.y += 4;
  r.car.speed = 8;
  walker.step(0.5, { ahead: true });
  assert.equal(marks.geometry.drawRange.count, 0);
  walker.step(3, { ahead: true });
  walker.step(0.1, { ahead: true });
  assert.ok(marks.geometry.drawRange.count > 0 && dust.visible);
  walker.step(10, { ahead: true });
  assert.equal(marks.geometry.drawRange.count, marks.geometry.index.count);
  walker.step(6, { jump: true });
  walker.step(3, {});
  assert.ok(!dust.visible);
  r.dispose();
});

test("shifting the local origin moves the parked rover, wheels and boarding point together", () => {
  const r = createRide(walk, land, ship, door, 1.62);
  const old = beside(r.car, land), offset = new Vector3(600, 0, -400);
  r.move({ at: p => p.add(offset), way: v => v });
  assert.ok(!r.offers(old));
  const next = beside(r.car, land);
  assert.ok(r.offers(next));
  assert.ok(Math.abs(next.x - old.x - offset.x) < 1e-8);
  assert.ok(Math.abs(next.z - old.z - offset.z) < 1e-8);
  for (const w of r.car.wheels) {
    const p = point(r.car, w.side, w.along);
    assert.ok(Math.hypot(p.x - w.x, p.z - w.z) < 1e-8);
  }
  r.dispose();
});
