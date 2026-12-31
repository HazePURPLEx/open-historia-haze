/*! Open Historia — a vehicle on an empty world: it stands somewhere, he gets in, drives, gets out beside it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry, Vector3 } from "three";
import { createCar } from "./car.js";
import { createModel } from "./model.js";
import { createTrail } from "./trail.js";

/** `kind`: which vehicle (kinds/); `at`: { x, z, yaw }, where it stands; `gravity`; `base`: where public/ is.
 *  `place`: what it stands in: { floor (floor.js), clear(x, z, r, y): where somebody so wide finds room, as walk/solid.js has it, scene, fit(material): how the place lights what isn't its own, dust: the ground's colour as "#rrggbb", worn: how much of it lies on it, airy: whether there is air, air, paint: trail.js, shadows(): they have to be drawn anew }. */
export const createRide = async ({ kind, at, place, gravity, base = "/" }) => {
  const { floor, scene, airy } = place, { reach: NEAR, camera: { back: BACK, more: MORE, over: OVER, down: DOWN }, solid: { wide: WIDE, long: LONG }, weight: { middle: MIDDLE } } = kind, model = await createModel(kind, base, { fit: place.fit, dust: place.dust, worn: place.worn });
  const it = createCar({ kind, ...at, floor, gravity }), { car } = it, trail = createTrail({ kind, floor, gravity, airy, air: place.air, paint: place.paint }); let me = null; scene.add(model.group, ...trail.meshes); model.driver(false);
  // (The ground under it is darker: without that it seems to float.)
  const [x0, z0, x1, z1] = model.under.over, plane = new PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0, (z0 + z1) / 2), dim = new MeshBasicMaterial({ color: "#000000", alphaMap: model.under.map, transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), shade = new Mesh(plane, dim); shade.renderOrder = 2; scene.add(shade);
  let driving = false, orbit = 0, tilt = 0, still = 9, shake = 0, wasDown = 4, seen = null, clock = 0; const X = new Vector3(), Y = new Vector3(), Z = new Vector3(), M = new Matrix4(), eye = new Vector3(), to = new Vector3();
  const show = () => { const [a, b, c] = it.axes, [x, y, z] = it.spot(0, 0, 0); M.makeBasis(X.set(...a), Y.set(...b), Z.set(...c)); model.group.quaternion.setFromRotationMatrix(M); model.group.position.set(x, y, z); car.wheels.forEach((one, n) => { model.wheels[n].set(one.lift, one.steer, one.spin % (Math.PI * 2), 0); }); const h = floor.ground(car.x, car.z), gx = floor.ground(car.x + 1, car.z) - floor.ground(car.x - 1, car.z), gz = floor.ground(car.x, car.z + 1) - floor.ground(car.x, car.z - 1), up = eye.set(-gx / 2, 1, -gz / 2).normalize(), high = y - h; shade.visible = high < 1.2 && b[1] > 0.5; if (shade.visible) { dim.opacity = 0.8 * (1 - Math.max(0, high) / 1.2); Z.addScaledVector(up, -Z.dot(up)).normalize(); X.crossVectors(up, Z); M.makeBasis(X, up, Z); shade.quaternion.setFromRotationMatrix(M); shade.position.set(car.x, h + 0.03, car.z); } place.shadows(); };
  const away = () => Math.hypot(car.x - me.x, car.z - me.z), calm = () => Math.hypot(...car.v) < 0.7 && car.down > 2;
  // Out on the side he sits on, else on the other, before or behind.
  const beside = () => { for (const [a, b] of kind.out) { const [x, , z] = it.spot(a, 0.5, b), y = floor.ground(x, z), free = place.clear(x, z, 0.32, y); if (Math.abs(y - (car.y - MIDDLE)) < 1.4 && !floor.wet(x, z) && Math.hypot(free.x - x, free.z - z) < 0.02) return { x, y, z }; } return null; };
  show();
  return {
    car, most: it.most, get driving() { return driving; }, floor, trail, model, put: (to) => { it.put(to); trail.lifted(); show(); }, /** Whoever is near it, walk/walker.js, or nobody: only he can get in. */ rider(walker) { me = walker?.me || null; if (!me && driving) { driving = false; model.driver(false); show(); } }, /** Where a spot of it is in the world: to the left, up, ahead. */ spotOf: it.spot,
    /** What the key does now: "in", "out", "stop" (it still rolls), "blocked", or nothing. */
    offers() { if (!me) return ""; if (!driving) return !me.air && away() < NEAR && Math.abs(me.y - (car.y - MIDDLE)) < 1.6 ? "in" : ""; return !calm() ? "stop" : beside() ? "out" : "blocked"; },
    use() { const what = this.offers(); if (what === "in") { driving = true; orbit = 0; tilt = 0; seen = null; model.driver(true); } else if (what === "out") { Object.assign(me, beside(), { vx: 0, vz: 0, vy: 0, air: false, turn: Math.PI - Math.atan2(it.axes[2][0], it.axes[2][2]), up: 0 }); driving = false; model.driver(false); } show(); return what; },
    look(right, up) { orbit += right; tilt = Math.max(-0.35, Math.min(1.1, tilt - up)); still = 0; },
    /** Whoever walks doesn't walk through it: what `solid` of the walker says, and then this. */
    clear(x, z, r) { if (driving || !me) return { x, z }; const [X_, , Z_] = it.axes, dx = x - car.x, dz = z - car.z, lx = Math.hypot(X_[0], X_[2]) || 1, a = (dx * X_[0] + dz * X_[2]) / lx, lz = Math.hypot(Z_[0], Z_[2]) || 1, b = (dx * Z_[0] + dz * Z_[2]) / lz, wide = WIDE + r, long = LONG + r; if (Math.abs(a) >= wide || Math.abs(b) >= long || me.y > car.y + 1.5) return { x, z }; const k = wide - Math.abs(a) < long - Math.abs(b); return k ? { x: x + (X_[0] / lx) * ((a < 0 ? -wide : wide) - a), z: z + (X_[2] / lx) * ((a < 0 ? -wide : wide) - a) } : { x: x + (Z_[0] / lz) * ((b < 0 ? -long : long) - b), z: z + (Z_[2] / lz) * ((b < 0 ? -long : long) - b) }; },
    step(dt, held) {
      trail.tick(dt); clock += dt; if (driving || !calm()) { it.step(dt, driving ? held : { jump: true }); trail.drive(dt, car); if (car.down > 1 && wasDown === 0 && car.knock + Math.abs(car.v[1]) > 0.5) trail.burst(car.x, car.z, 14, 2); wasDown = car.down; show(); } if (!driving) return;
      // (He is where it is: whatever asks where he stands is told so.)
      Object.assign(me, { x: car.x, y: car.y - MIDDLE, z: car.z, vx: 0, vz: 0, vy: 0, air: false }); still += dt; if (still > 1.6 && Math.abs(car.speed) > 2) { const k = Math.exp(-dt * 1.8); orbit *= k; tilt *= k; } shake = Math.max(shake * Math.exp(-dt * 6), Math.min(0.12, Math.max(0, car.knock - 1.5) * 0.02));
      const Z_ = it.axes[2], v = car.v, fast = Math.hypot(v[0], v[2]), along = Math.atan2(Z_[0], Z_[2]), yaw = fast > 4 && car.speed > 0 ? along + Math.max(-0.5, Math.min(0.5, Math.atan2(Math.sin(Math.atan2(v[0], v[2]) - along), Math.cos(Math.atan2(v[0], v[2]) - along)))) * 0.6 : along; if (!seen) seen = { yaw, y: car.y }; seen.yaw += Math.atan2(Math.sin(yaw - seen.yaw), Math.cos(yaw - seen.yaw)) * (1 - Math.exp(-dt * 3.2)); seen.y += (car.y - seen.y) * (1 - Math.exp(-dt * 9));
    },
    /** Puts the camera behind it, over whatever lies between. */
    view(camera) { const way = seen.yaw - orbit, back = BACK + Math.min(MORE[1], Math.hypot(...car.v) * MORE[0]), low = DOWN + tilt, x = car.x - Math.sin(way) * Math.cos(low) * back, z = car.z - Math.cos(way) * Math.cos(low) * back, focus = seen.y + OVER; let y = focus + Math.sin(low) * back; for (let k = 1; k <= 8; k += 1) { const t = k / 8, h = floor.top(car.x + (x - car.x) * t, car.z + (z - car.z) * t, 1e9) + 0.55; y = Math.max(y, k < 4 ? focus + (h - focus) : focus + (h - focus) / t); } eye.set(x, y, z); if (shake > 0.002) eye.y += Math.sin(clock * 61) * shake; camera.position.copy(eye); camera.lookAt(to.set(car.x + Math.sin(way) * 1.5, focus, car.z + Math.cos(way) * 1.5)); return eye; },
    /** All is counted from another place now (land/way.js `between`): it, its marks and its dust go over to that. */
    moved(to) { const { x, z } = to.way(X.set(Math.sin(seen?.yaw || 0), 0, Math.cos(seen?.yaw || 0))); it.moved(to); trail.moved(to); if (seen) seen = { yaw: Math.atan2(x, z), y: car.y }; show(); },
    /** Whether it is moving still, by itself or driven. */ get rolls() { return driving || !calm(); },
    /** Everything of it drawn once with `render` before it is needed, so that getting in and the first dust don't hold up the picture. */
    warm(render) { const were = trail.meshes.map((one) => one.visible); for (const one of trail.meshes) one.visible = true; model.driver(true); render(); trail.meshes.forEach((one, n) => { one.visible = were[n]; }); model.driver(driving); },
    dispose() { model.dispose(); trail.dispose(); shade.removeFromParent(); plane.dispose(); dim.dispose(); },
  };
};
