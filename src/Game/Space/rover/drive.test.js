import assert from "node:assert/strict";
import test from "node:test";
import { pullAt } from "../../../runtime/space/pull.js";
import { createSolid } from "../walk/solid.js";
import { drive, vehicle } from "./drive.js";

const plain = { ground: () => 0, sea: () => -100, solid: { clear: (x, z) => ({ x, z }) } };
const start = (key, land = plain) => vehicle({ x: 0, z: 0, yaw: 0 }, land, pullAt(key));

test("six contacts carry more weight on a heavier world", () => {
  const moon = start("moon"), mars = start("mars"), venus = start("venus");
  assert.ok(moon.y > mars.y && mars.y > venus.y);
  for (const car of [moon, mars, venus]) {
    const at = car.y;
    drive(car, plain, {}, 2);
    assert.ok(Math.abs(car.y - at) < 1e-6);
    assert.equal(car.contacts, 6);
  }
});

test("same bump, longer free flight in low gravity, then settles", () => {
  const land = { ...plain, ground: (_, z) => Math.abs(z - 8) < 3 ? 0.22 * (1 + Math.cos((z - 8) * Math.PI / 3)) : 0 };
  const flight = key => {
    const car = start(key, land);
    car.speed = 13;
    let ticks = 0;
    for (let n = 0; n < 450; n++) {
      drive(car, land, { ahead: true }, 1 / 90);
      if (!car.contacts) ticks++;
    }
    assert.equal(car.contacts, 6);
    return ticks;
  };
  assert.ok(flight("moon") > flight("venus"));
});

test("full lock at lunar top speed widens the bend without body roll", () => {
  const car = start("moon");
  drive(car, plain, { ahead: true }, 14);
  assert.equal(car.speed, 17);
  for (let n = 0; n < 300; n++) {
    drive(car, plain, { ahead: true, right: true }, 1 / 30);
    assert.ok(Math.abs(car.roll) < 0.001);
    assert.equal(car.contacts, 6);
  }
  assert.ok(car.yaw < -0.5 && car.yaw > -0.75);
});

test("braking, reversing and frame rate independence", () => {
  const car = start("mars"), other = start("mars");
  drive(car, plain, { ahead: true, left: true }, 3);
  for (let n = 0; n < 180; n++) drive(other, plain, { ahead: true, left: true }, 1 / 60);
  assert.equal(car.x, other.x);
  assert.ok(car.x > 0);
  drive(car, plain, { jump: true }, 4);
  assert.equal(car.speed, 0);
  drive(car, plain, { back: true }, 1);
  assert.ok(car.speed < 0);
});

test("cannot cross a thin wall, an off-centre rock or a shore on a long frame", () => {
  const wall = createSolid();
  wall.line(-8, 8, 8, 8);
  for (const land of [{ ...plain, solid: wall }, { ...plain, solid: createSolid().post(1.2, 8, 0.55) },
    { ...plain, sea: (x, z) => z >= 8 ? 0.6 : 0 }]) {
    const car = start("mars", land);
    car.speed = 17;
    drive(car, land, { ahead: true }, 1);
    assert.ok(car.z > 4 && car.z < 5.4, String(car.z));
    assert.equal(car.speed, 0);
    drive(car, land, { back: true }, 1);
    assert.ok(car.speed < 0);
  }
});

test("all six springs follow a slope and gravity changes the climb", () => {
  function climb(gradient) {
    const land = { ...plain, ground: (x, z) => z * gradient + x * 0.05 };
    const car = start("mars", land);
    drive(car, land, { ahead: true }, 1);
    assert.equal(car.contacts, 6);
    for (const wheel of car.wheels)
      assert.ok(Math.abs(wheel.height - land.ground(wheel.x, wheel.z) - 0.54) < 1e-6);
    return car.speed;
  }
  assert.ok(climb(0.15) < climb(-0.15));
});

test("a low overhang that clears a walker stops the cabin", () => {
  const land = { ...plain, solid: { ...plain.solid, over: (_, z, y) => z > 8 && y >= 1 } };
  const car = start("mars", land);
  drive(car, land, { ahead: true }, 3);
  assert.equal(car.speed, 0);
  assert.ok(car.z < 5.4);
});
