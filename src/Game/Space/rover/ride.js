// Open Historia — the rover belongs to one landing, in the same frame as the ship. AGPL-3.0-or-later.
import { Vector3 } from "three";
import { ROVER } from "../human/rover.js";
import { clearAt, drive, fits, point, vehicle } from "./drive.js";
import { trail } from "./trail.js";
import { buildRover } from "./model.js";

const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const forward = turn => Math.PI - turn;

// Prefer a broadside view in front of the player, facing away from the hull.
// Search other bearings and then the ship's cleared circle on crowded ground.
export function parking(door, ship, land) {
  for (const from of [door, ship]) {
    for (const r of [7, 9, 6, 12]) {
      for (let i = 0; i < 24; i++) {
        const yaw = forward(door.turn) + Math.ceil(i / 2) * (i % 2 ? 1 : -1) * Math.PI / 12;
        const at = point({ ...from, yaw }, 0, r);
        if (distance(at, door) < 5 || distance(at, ship) < 5) continue;
        const side = Math.sign((at.x - ship.x) * Math.cos(yaw) - (at.z - ship.z) * Math.sin(yaw)) || 1;
        const spot = { ...at, yaw: yaw + side * 1.1 };
        if (fits(spot, land)) return spot;
      }
    }
  }
  return null;
}

export function beside(car, land) {
  for (const along of [-0.95, 0.7, -1.9]) {
    for (const side of [-2.2, 2.2]) {
      const { x, z } = point(car, side, along);
      const y = land.ground(x, z);
      if (Math.abs(y - car.y) < 1.2 && clearAt(land, x, z, 0.5))
        return { x, y, z, turn: Math.atan2(car.x - x, z - car.z) };
    }
  }
  return null;
}

// Keep the walker's collision circle outside the parked vehicle.
function around(car, p, radius) {
  const s = Math.sin(car.yaw), c = Math.cos(car.yaw);
  const dx = p.x - car.x, dz = p.z - car.z;
  const a = dx * c - dz * s, b = dx * s + dz * c;
  const width = ROVER.wide / 2 + radius, length = ROVER.long / 2 + radius;
  if (Math.abs(a) >= width || Math.abs(b) >= length) return p;
  return width - Math.abs(a) < length - Math.abs(b)
    ? point(car, a < 0 ? -width : width, b) : point(car, a, b < 0 ? -length : length);
}

// Lift the sight line over intervening ridges as well as the near plane.
export function chase(camera, car, land, orbit, tilt) {
  const end = point({ ...car, yaw: car.yaw + orbit }, 0, -9);
  const focus = car.y + 1.55;
  let high = car.y + 5.1 + tilt;
  for (let i = 1; i <= 18; i++) {
    const t = i / 18, x = car.x + (end.x - car.x) * t, z = car.z + (end.z - car.z) * t;
    const floor = Math.max(land.ground(x, z), land.sea(x, z));
    high = Math.max(high, focus + (floor + 0.85 - focus) / t);
  }
  camera.position.set(end.x, high, end.z);
  camera.lookAt(car.x, focus, car.z);
  camera.updateMatrixWorld();
}

export function createRide(walk, land, ship, door, gravity) {
  const spot = parking(door, ship, land);
  if (!spot) return null;
  const car = vehicle(spot, land, gravity);
  const model = buildRover(car, walk.outside);
  walk.scene.add(model.group);
  const tracks = trail(walk, land);
  let driving = false, orbit = 0, tilt = 0;
  const near = me => !me.air && Math.abs(me.y - car.y) < 1.8 && distance(me, car) < 3.6;
  const stopped = () => Math.abs(car.speed) < 0.25 && car.contacts >= 3;
  return {
    get driving() { return driving; },
    get car() { return car; },
    offers: me => driving || near(me),
    hint(me) {
      if (!driving) return near(me) ? "enter" : "";
      return !stopped() ? "moving" : beside(car, land) ? "exit" : "blocked";
    },
    use(me) {
      if (driving) {
        const to = stopped() && beside(car, land);
        if (!to) return;
        Object.assign(me, to, { up: 0, vx: 0, vy: 0, vz: 0, air: false });
        car.speed = 0;
        driving = false;
      } else if (near(me)) {
        driving = true;
        orbit = tilt = 0;
      }
    },
    clear: (p, radius = 0.32) => driving ? p : around(car, p, radius),
    // Fight keeps ticking people, air and effects. Only the mover it calls
    // changes, and the existing walker remains the position used by the map.
    controls(walker) {
      return { me: walker.me,
        look(dx, dy) {
          if (!driving) return walker.look(dx, dy);
          orbit -= dx;
          tilt = Math.max(-2, Math.min(6, tilt - dy * 5));
        },
        step(dt, held) {
          tracks.step(dt, car);
          if (!driving) return walker.step(dt, held);
          drive(car, land, held, dt, tracks.leave);
          Object.assign(walker.me, { x: car.x, y: car.y, z: car.z, turn: forward(car.yaw), up: 0, vx: 0, vy: 0, vz: 0 });
          model.show();
          return walker.me;
        },
      };
    },
    camera() { if (driving) chase(walk.camera, car, land, orbit, tilt); },
    move(to) {
      tracks.reset();
      const p = to.at(new Vector3(car.x, car.y, car.z));
      const v = to.way(new Vector3(Math.sin(car.yaw), 0, Math.cos(car.yaw)));
      const yaw = Math.atan2(v.x, v.z);
      Object.assign(car, { x: p.x, y: p.y, z: p.z, yaw });
      for (const w of car.wheels) {
        const at = to.at(new Vector3(w.x, w.height, w.z));
        Object.assign(w, { x: at.x, height: at.y, z: at.z, last: null, previous: undefined });
      }
      model.show();
    },
    dispose() { tracks.dispose(); model.dispose(); },
  };
}
