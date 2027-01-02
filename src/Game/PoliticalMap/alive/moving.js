/*! Open Historia — what moves on the map while time goes: the night, planes and ships © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only to look at: none of it is kept, changes anything or is told to anybody. Where each plane is comes from the clock alone, so nothing has to be remembered and it
// stands still when time does. Pure.
import { placeOf, WORLD_KM } from "../geometry.js";
import { nearTo } from "../round.js";

const RAD = Math.PI / 180;
// --- Ways ------------------------------------------------------------------------------------------------------------------------
// A list of places, [x, y] in kilometres, as one way: { points, far: how far along each is }.
const wayOf = (points) => { const far = [0]; for (let at = 1; at < points.length; at += 1) far.push(far[at - 1] + Math.hypot(points[at][0] - points[at - 1][0], points[at][1] - points[at - 1][1])); return { points, far }; };
// As a plane flies from one place to another, [lng, lat] each: the shortest way round the ball.
export const arcOf = ([lng0, lat0], [lng1, lat1], steps = 48) => {
  const on = (lng, lat) => [Math.cos(lat * RAD) * Math.cos(lng * RAD), Math.cos(lat * RAD) * Math.sin(lng * RAD), Math.sin(lat * RAD)], a = on(lng0, lat0), b = on(lng1, lat1);
  const wide = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) || 1e-6, points = [];
  for (let step = 0; step <= steps; step += 1) {
    const t = step / steps, p = Math.sin((1 - t) * wide) / Math.sin(wide), q = Math.sin(t * wide) / Math.sin(wide), [x, y, z] = [0, 1, 2].map((axis) => a[axis] * p + b[axis] * q);
    const [px, py] = placeOf(Math.atan2(y, x) / RAD, Math.atan2(z, Math.hypot(x, y)) / RAD);
    points.push([points.length ? nearTo(px, points[points.length - 1][0]) : px, py]);
  }
  return wayOf(points);
};
// As a ship goes: through the places given, its corners rounded.
export const seaWay = (stops, steps = 8) => {
  const on = []; for (const [lng, lat] of stops) { const [x, y] = placeOf(lng, lat); on.push([on.length ? nearTo(x, on[on.length - 1][0]) : x, y]); }
  const points = [on[0]], at = (n) => on[Math.max(0, Math.min(on.length - 1, n))];
  for (let n = 0; n < on.length - 1; n += 1) for (let step = 1; step <= steps; step += 1) {
    const t = step / steps, curve = (axis) => { const [a, b, c, d] = [at(n - 1), at(n), at(n + 1), at(n + 2)].map((point) => point[axis]), s = 0.3; return b + (c - a) * s * (t - 2 * t * t + t ** 3) + (d - b) * s * (t ** 3 - t * t) + (c - b) * (3 * t * t - 2 * t ** 3); };
    points.push([curve(0), curve(1)]);
  }
  return wayOf(points);
};
// Where one is that has gone so much of it, 0 to 1: [x, y, which way it points].
export const along = ({ points, far }, t) => {
  const want = Math.max(0, Math.min(1, t)) * far[far.length - 1]; let at = 1;
  while (at < far.length - 1 && far[at] < want) at += 1;
  const [x0, y0] = points[at - 1], [x1, y1] = points[at], part = (want - far[at - 1]) / (far[at] - far[at - 1] || 1);
  return [x0 + (x1 - x0) * part, y0 + (y1 - y0) * part, Math.atan2(y1 - y0, x1 - x0)];
};

// --- The night -------------------------------------------------------------------------------------------------------------------
// Where the sun stands straight overhead, at an hour of the day in London.
export const sunOf = (date, hour) => { const day = (Date.parse(`${date}T00:00:00Z`) - Date.UTC(Number(date.slice(0, 4)), 0, 1)) / 864e5; return { lng: (12 - hour) * 15, lat: -23.44 * Math.cos(((day + 10) / 365.25) * 2 * Math.PI) }; };
// How dark it is there, 0 to 1, with the dusk between.
export const darkAt = (sun, lng, lat) => { const high = Math.sin(lat * RAD) * Math.sin(sun.lat * RAD) + Math.cos(lat * RAD) * Math.cos(sun.lat * RAD) * Math.cos((lng - sun.lng) * RAD), t = Math.max(0, Math.min(1, (0.04 - high) / 0.24)); return t * t * (3 - 2 * t); };
export const WORLD = WORLD_KM;
