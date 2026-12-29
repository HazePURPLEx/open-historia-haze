// Open Historia — articulate the existing metre-scale model at its hubs. AGPL-3.0-or-later.
import { Group, Mesh } from "three";
import { rover } from "../human/rover.js";
import { builder } from "../walk/shapes.js";
import { HUB } from "./drive.js";

export function buildRover(car, material) {
  const body = builder(), rims = car.wheels.map(() => builder());
  // The tyre, rim, cap, cleats and spokes lie within a hub cylinder.
  // A suspension link begins inboard of it and a guard sits outside its radius.
  function part(points) {
    const i = car.wheels.findIndex(w => points.every(([x, y, z]) =>
      Math.abs(x - w.side) < 0.22 && Math.hypot(y - HUB, z - w.along) < 0.56));
    return rims[i] ?? body;
  }
  rover({
    lathe: body.lathe,
    bar(a, b, ...rest) { part([a, b]).bar(a, b, ...rest); },
    sheet(at, ...rest) { part([at(0, 0), at(0, 1), at(0.5, 0.5)]).sheet(at, ...rest); },
  }, { x: 0, z: 0 });
  const group = new Group();
  function mesh(shape) {
    const m = new Mesh(shape, material);
    m.castShadow = m.receiveShadow = true;
    group.add(m);
    return m;
  }
  const cabin = mesh(body.done());
  const tyres = rims.map((rim, i) => {
    const w = car.wheels[i];
    return mesh(rim.done().translate(-w.side, -HUB, -w.along));
  });
  function show() {
    cabin.position.set(car.x, car.y, car.z);
    cabin.rotation.set(-car.pitch, car.yaw, car.roll, "YXZ");
    car.wheels.forEach((w, i) => {
      tyres[i].position.set(w.x, w.height, w.z);
      tyres[i].rotation.set(w.spin, car.yaw + (w.angle ?? 0), car.roll, "YZX");
    });
  }
  show();
  return { group, show, dispose() {
    group.removeFromParent();
    for (const m of group.children) m.geometry.dispose();
  } };
}
