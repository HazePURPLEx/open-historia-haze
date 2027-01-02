/*! Open Historia — a vehicle in a picture of made/scene.js alone: the trial pages and their photographs © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { AIR, fitted } from "../made/look.js";
import { createFloor } from "./floor.js";
import runabout from "./kinds/runabout.js";
import { createRide } from "./ride.js";

/** `made`: made/scene.js, ready; `walker`: walk/walker.js; `gravity`; `base`: where public/ is. It waits near him. Gives what ride.js does, and `bring()`: it waits beside him again. */
export const rideOnMade = async ({ kind = runabout, made, walker, gravity, base = "/", over = null }) => {
  const { land, all, scene, say } = made, stops = made.solid(), plain = createFloor(land, stops), /* (`over(low, x, z, y)`: what lies over the land there for somebody at y, or `low`.) */ floor = over ? createFloor(land, stops, { on: (x, z) => over(plain.ground(x, z), x, z, ride_?.car.y ?? 1e9) }) : plain, hue = [0, 0, 0], { me } = walker, paint = (x, z, out) => land.paint(x, z, land.height(x, z), 1, out); paint(me.x, me.z, hue);
  const dust = `#${hue.map((v) => Math.round((v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055) * 255).toString(16).padStart(2, "0")).join("")}`;
  let ride_ = null;
  // Where it waits: beside the way he looks, on level ground with nothing on it.
  const level = (x, z, yaw) => { const s = Math.sin(yaw), c = Math.cos(yaw), h = floor.ground(x, z); let most = 0; for (let a = -1.2; a <= 1.2; a += 0.6) for (let b = -2; b <= 2; b += 0.8) { const px = x + a * c + b * s, pz = z - a * s + b * c; most = Math.max(most, Math.abs(floor.top(px, pz, 1e9) - h)); if (floor.wet(px, pz)) most = 99; stops.near(px, pz, (one, high) => { if (high === null && Math.hypot(one.x - px, one.z - pz) < (one.r ?? Math.hypot(one.w, one.d)) + 0.3) most = 99; }); } return most; };
  const parking = () => { let best = null; for (const d of [7, 9, 11, 14]) for (const a of [0.42, -0.42, 0.65, -0.65, 0.9, -0.9, 1.3, -1.3]) { const way = me.turn + a, x = me.x + Math.sin(way) * d, z = me.z - Math.cos(way) * d, yaw = Math.PI - me.turn + (a > 0 ? 0.9 : -0.9), lean = level(x, z, yaw) + d * 0.01; if (!best || lean < best.lean) best = { x, z, yaw, lean }; if (lean < 0.35) return best; } return best; };
  const ride = ride_ = await createRide({ kind, at: parking(), gravity, base, place: { floor, clear: stops.clear.bind(stops), scene, fit: (m) => fitted(m, all), dust, worn: say.sky.airless ? 0.45 : 0.6, airy: !say.sky.airless, air: { uniforms: all, code: AIR }, paint, shadows: () => made.shadows() } }); ride.rider(walker);
  return Object.assign(ride, { bring: () => ride.put(parking()) });
};
