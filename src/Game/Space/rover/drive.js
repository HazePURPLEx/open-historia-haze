// Open Historia — six independent spring contacts. Metres, radians, seconds. AGPL-3.0-or-later.
import { ROVER } from "../human/rover.js";
import { WADE } from "../walk/walker.js";

// Local +z is the nose, +x the driver's left, as built in human/rover.js.
export const HUB = 0.54, TRACK = 1.02, AXLE = 1.72;
const REST = 0.16, BUMP = -0.12, RATE = 85, DAMPING = 13, STEP = 1 / 90;
const clamp = (n, limit) => Math.min(limit, Math.max(-limit, n));
export function point(car, side, along) {
  const s = Math.sin(car.yaw), c = Math.cos(car.yaw);
  return { x: car.x + side * c + along * s, z: car.z - side * s + along * c };
}

export function clearAt(land, x, z, radius) {
  const p = land.solid.clear(x, z, radius);
  return Math.hypot(p.x - x, p.z - z) < 1e-5 && !land.solid.wet?.(x, z)
    && land.sea(x, z) - land.ground(x, z) <= WADE;
}

// Overlapping discs cover the cabin, steps and bumpers, including when turning.
// Also probe the waterline at both sides and the very ends.
export function fits(car, land) {
  const mid = land.ground(car.x, car.z);
  for (const along of [-1.8, -0.9, 0, 0.9, 1.8]) {
    const { x, z } = point(car, 0, along);
    if (!clearAt(land, x, z, 1.55)) return false;
  }
  for (const side of [-ROVER.wide / 2, 0, ROVER.wide / 2]) {
    for (const along of [-ROVER.long / 2, 0, ROVER.long / 2]) {
      const { x, z } = point(car, side, along), h = land.ground(x, z);
      // The walking collision map stops at head height. Check its upper
      // layers too, for a ship's wing or a low overhang above the path.
      if (land.solid.over?.(x, z, h + 0.5) || land.solid.over?.(x, z, h + 1)) return false;
      if (land.sea(x, z) - h > WADE || Math.abs(h - mid) > 0.65 * Math.hypot(side, along)) return false;
    }
  }
  return true;
}

export function vehicle(at, land, gravity) {
  const wheels = [-TRACK, TRACK].flatMap(side => [-AXLE, 0, AXLE].map(along => ({ side, along, spin: 0 })));
  const car = { ...at, wheels, gravity, speed: 0, steer: 0, vy: 0, pitchRate: 0, rollRate: 0, time: 0 };
  // Start in static equilibrium on the plane through the six contact patches.
  let mean = 0, pitch = 0, roll = 0;
  for (const w of wheels) {
    const { x, z } = point(car, w.side, w.along), h = land.ground(x, z);
    mean += h / 6;
    pitch += h * w.along / (4 * AXLE ** 2);
    roll += h * w.side / (6 * TRACK ** 2);
  }
  car.y = mean + REST - gravity / RATE;
  car.pitch = Math.atan(pitch);
  car.roll = Math.atan(roll);
  suspension(car, land, 0);
  return car;
}

function suspension(car, land, dt) {
  let lift = 0, pitch = 0, roll = 0, stop = 0;
  car.contacts = 0;
  for (const w of car.wheels) {
    const { side, along } = w;
    const { x, z } = point(car, side, along), h = land.ground(x, z);
    const base = car.y + along * Math.sin(car.pitch) + side * Math.sin(car.roll);
    const gap = base - h;
    w.x = x; w.z = z; w.ground = h;
    w.height = Math.max(h, base - REST) + HUB;
    w.down = gap <= REST;
    if (!w.down) continue;
    car.contacts++;
    // Relative damper speed includes the rise of the ground under this tyre.
    const rate = car.vy + along * car.pitchRate + side * car.rollRate;
    const rise = dt ? (h - (w.previous ?? h)) / dt : 0;
    const push = Math.max(0, RATE * (REST - gap) - DAMPING * (rate - clamp(rise, 3)));
    lift += push / 6;
    pitch += push * along / (4 * AXLE ** 2);
    roll += push * side / (6 * TRACK ** 2);
    stop = Math.max(stop, BUMP - gap);
  }
  for (const w of car.wheels) w.previous = w.ground;
  if (stop > 0) { car.y += stop; car.vy = Math.max(0, car.vy); }
  car.vy += (lift - car.gravity) * dt;
  car.y += car.vy * dt;
  // Cross-linked suspension. Only the ground banks the cabin. The steering
  // limit below trades turning radius for stability as lateral grip falls.
  car.pitchRate += (pitch - 2 * car.pitchRate) * dt;
  car.rollRate += (roll - 4 * car.rollRate) * dt;
  car.pitch = clamp(car.pitch + car.pitchRate * dt, 0.56);
  car.roll = clamp(car.roll + car.rollRate * dt, 0.42);
}

function step(car, land, held, dt) {
  const drive = Number(!!held.ahead) - Number(!!held.back);
  const steering = Number(!!held.left) - Number(!!held.right);
  car.steer += (steering - car.steer) * (1 - Math.exp(-6 * dt));
  const grip = car.gravity * car.contacts / 6;
  const braking = held.jump || drive * car.speed < 0;
  const target = held.jump ? 0 : drive * (drive < 0 ? 6 : 17);
  const power = braking ? Math.min(9, grip) : drive ? Math.min(4, 0.85 * grip) : Math.min(1.6, grip * 0.4);
  // The component of gravity along the wheelbase eases the load downhill.
  // Hold still with no pedal at rest and keep the brakes from reversing it.
  const slope = grip * Math.sin(car.pitch);
  const force = braking || !drive ? power + Math.sign(car.speed) * slope : power - drive * slope;
  car.speed += clamp(target - car.speed, Math.max(0, force) * dt);
  if (!car.speed) return;
  const ds = car.speed * dt;
  const curve = car.steer * Math.min(0.22, 0.72 * grip / (car.speed ** 2));
  const yaw = car.yaw + curve * ds;
  const next = { ...point(car, 0, ds), yaw };
  if (!fits(next, land)) { car.speed = 0; return; }
  Object.assign(car, next);
  for (const w of car.wheels) {
    w.spin += ds * (1 - w.side * curve) / HUB;
    w.angle = Math.atan2(w.along * curve, 1 - w.side * curve);
  }
}

// Keep the longest advance under 20 cm, including on a slow renderer.
export function drive(car, land, held, dt, leave) {
  car.time += dt;
  while (car.time + 1e-10 >= STEP) {
    step(car, land, held, STEP);
    suspension(car, land, STEP);
    leave?.(car);
    car.time -= STEP;
  }
}
