/*! Open Historia — the ways of the ships that travel about a people's world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Sums only, in the flight's lengths (6.4 metres each). Everything here goes round: each ship does the same again after so many seconds, and all of it together after PERIOD. So where a ship is follows from
// the time alone, nothing of it is kept, and that no two ever meet is made sure of before they fly (`fitted`).
import { Matrix4, Quaternion, Vector3 } from "three";

// After how many seconds all of it begins anew, how long one way round may take, and how far apart the places are that a way is kept as.
export const PERIOD = 720, ROUNDS = Object.freeze([60, 72, 80, 90, 120, 144, 180, 240, 360, 720]), STEP = 0.5; // (STEP: how many seconds between two places in the table of a way.)
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), soft = (t) => t * t * (3 - 2 * t);

/** The country about a place that hangs over a world: `at`, `turn` as stations/near.js hangs a station, in the world's own frame. `lay(n, e, h)`: a place so far north and east of it along the bend of the world, and so much higher. */
export const groundOf = ({ at, turn }) => {
  const R = at.length(), north = new Vector3(1, 0, 0).applyQuaternion(turn), up = new Vector3(0, 1, 0).applyQuaternion(turn), east = new Vector3(0, 0, 1).applyQuaternion(turn);
  const lay = (n, e, h = 0, to = new Vector3()) => { const far = Math.hypot(n, e), a = far / R, k = far > 1e-6 ? Math.sin(a) / far : 0; return to.set(0, 0, 0).addScaledVector(north, n * k).addScaledVector(east, e * k).addScaledVector(up, Math.cos(a)).multiplyScalar(R + h); };
  /** The same the other way: [n, e, h] of a place. */
  const read = (p) => { const x = p.dot(north), y = p.dot(up), z = p.dot(east), r = Math.hypot(x, y, z), flat = Math.hypot(x, z), a = Math.atan2(flat, y); return flat < 1e-6 ? [0, 0, r - R] : [(x / flat) * a * R, (z / flat) * a * R, r - R]; };
  return { R, lay, read, north, up, east };
};

// A smooth line through `points`, close enough together that a ship doesn't see its corners.
const smooth = (points, shut) => {
  const many = points.length, get = (n) => points[shut ? (n + many) % many : clamp(n, 0, many - 1)], out = [], marks = [];
  for (let n = 0; n < (shut ? many : many - 1); n += 1) {
    const [a, b, c, d] = [get(n - 1), get(n), get(n + 1), get(n + 2)], long = b.distanceTo(c), steps = Math.max(2, Math.ceil(long / 3)), k0 = Math.max(1e-3, Math.sqrt(a.distanceTo(b))), k1 = Math.max(1e-3, Math.sqrt(long)), k2 = Math.max(1e-3, Math.sqrt(c.distanceTo(d))), t1 = a.equals(b) ? c.clone().sub(b) : b.clone().sub(a).divideScalar(k0).sub(c.clone().sub(a).divideScalar(k0 + k1)).add(c.clone().sub(b).divideScalar(k1)).multiplyScalar(k1), t2 = c.equals(d) ? c.clone().sub(b) : c.clone().sub(b).divideScalar(k1).sub(d.clone().sub(b).divideScalar(k1 + k2)).add(d.clone().sub(c).divideScalar(k2)).multiplyScalar(k1);
    marks.push(out.length); for (let k = 0; k < steps; k += 1) { const t = k / steps, q = t * t, w = q * t; out.push(b.clone().multiplyScalar(2 * w - 3 * q + 1).addScaledVector(t1, w - 2 * q + t).addScaledVector(c, 3 * q - 2 * w).addScaledVector(t2, w - q)); }
  }
  marks.push(out.length); out.push(get(shut ? 0 : many - 1).clone()); return { line: out, marks };
};
/** A way as a table of time. `stops`: [{ at: a place, v: how fast there at most, wait: how many seconds it lies there }]; `v`: how fast between them, `gain`: how quickly it gets faster or slower; `shut`: it runs back into itself.
    Gives { places (three numbers for every STEP), free (how far along it is from where it stands still or ends: 0 to 1), many, seconds (of the way itself), round (after how many it does it again), shut }. */
export const wayOf = ({ stops, v, gain = 4, shut = false, round = 0 }) => {
  const { line, marks } = smooth(stops.map((one) => one.at), shut), far = [0]; for (let n = 1; n < line.length; n += 1) far.push(far[n - 1] + line[n].distanceTo(line[n - 1]));
  const quick = new Float64Array(line.length).fill(v), waits = new Map(); stops.forEach((one, n) => { if (one.v !== undefined) quick[marks[n]] = Math.min(quick[marks[n]], one.v); if (one.wait) { quick[marks[n]] = 0; waits.set(marks[n], one.wait); } }); if (shut) quick[line.length - 1] = quick[0];
  for (let turn = 0; turn < (shut ? 2 : 1); turn += 1) { for (let n = 1; n < line.length; n += 1) quick[n] = Math.min(quick[n], Math.sqrt(quick[n - 1] ** 2 + 2 * gain * (far[n] - far[n - 1]))); if (shut) quick[0] = quick[line.length - 1]; for (let n = line.length - 2; n >= 0; n -= 1) quick[n] = Math.min(quick[n], Math.sqrt(quick[n + 1] ** 2 + 2 * gain * (far[n + 1] - far[n]))); if (shut) quick[line.length - 1] = quick[0]; }
  const when = [0], left = []; let t = 0; for (let n = 0; n < line.length; n += 1) { if (n) t += (2 * (far[n] - far[n - 1])) / Math.max(0.05, quick[n] + quick[n - 1]); when[n] = t; if (waits.has(n)) t += waits.get(n); left[n] = t; }
  const own = Math.max(t, STEP * 4), seconds = shut ? round || ROUNDS.reduce((best, one) => (Math.abs(Math.log(one / own)) < Math.abs(Math.log(best / own)) ? one : best)) : own, again = shut ? seconds : round || ROUNDS.find((one) => one >= own + 1) || PERIOD, k = shut ? own / seconds : 1, many = Math.ceil(seconds / STEP) + 1, places = new Float32Array(many * 3), free = new Float32Array(many), still = [...(shut ? [] : [0, far.at(-1)]), ...[...waits.keys()].map((n) => far[n])];
  for (let n = 0, i = 0; n < many; n += 1) {
    const s = Math.min(own, n * STEP * k); while (i < line.length - 2 && when[i + 1] <= s) i += 1; const from = left[i], to = when[i + 1], u = s <= from ? 0 : clamp((s - from) / Math.max(1e-6, to - from), 0, 1), a = quick[i], b = quick[i + 1], x = a + b < 1e-6 ? u : (a * u + ((b - a) * u * u) / 2) / ((a + b) / 2), p = line[i], q = line[i + 1];
    places[n * 3] = p.x + (q.x - p.x) * x; places[n * 3 + 1] = p.y + (q.y - p.y) * x; places[n * 3 + 2] = p.z + (q.z - p.z) * x; const s_ = far[i] + (far[i + 1] - far[i]) * x; let near = Infinity; for (const one of still) near = Math.min(near, Math.abs(one - s_)); free[n] = near === Infinity ? 1 : soft(clamp((near - 8) / 40, 0, 1));
  }
  return { places, free, many, seconds, round: again, shut };
};
/** Where one is that began `t` seconds ago, or false while it isn't there. */
export const placeOn = (way, t, to) => {
  const s = ((t % way.round) + way.round) % way.round; if (s > way.seconds) return false; const f = Math.min(way.many - 1.0001, s / STEP), n = Math.floor(f), k = f - n, { places } = way, i = n * 3; to.set(places[i] + (places[i + 3] - places[i]) * k, places[i + 1] + (places[i + 4] - places[i + 1]) * k, places[i + 2] + (places[i + 5] - places[i + 2]) * k); return true;
};
export const freeOn = (way, t) => { const s = ((t % way.round) + way.round) % way.round, f = Math.min(way.many - 1.0001, s / STEP), n = Math.floor(f); return way.free[n] + (way.free[n + 1] - way.free[n]) * (f - n); };

// --- How one lies there: its nose the way it goes, its back away from the world, leaning into its bends.
const a_ = new Vector3(), b_ = new Vector3(), c_ = new Vector3(), up_ = new Vector3(), side_ = new Vector3(), look = new Matrix4(), roll = new Quaternion(), FORE = new Vector3(0, 0, 1);
/** `ship`: { way, from (seconds later than the first on it), late (seconds behind the one before it), beside, over (how far beside and over the way), sway: [how far, how often], leans, seed }. Writes at, turn and way (its speed) into `to`; false while it isn't there. */
export const poseOf = (ship, seconds, to) => {
  const { way } = ship, t = seconds - ship.from - ship.late, s = ((t % way.round) + way.round) % way.round; if (!placeOn(way, t, a_)) return false;
  const ends = !way.shut, before = ends ? Math.max(0, s - 0.6) : s - 0.6, after = ends ? Math.min(way.seconds, s + 0.6) : s + 0.6; placeOn(way, before, b_); placeOn(way, after, c_); const gone = Math.max(0.05, after - before), free = freeOn(way, s);
  to.way.copy(c_).sub(b_).divideScalar(gone); let quick = to.way.length();
  // (Lying still, its nose stays the way it came in.)
  if (quick < 0.4) { let d = 1; while (quick < 0.4 && d < 90) { d += 2; placeOn(way, ends ? clamp(s - d, 0, way.seconds) : s - d, b_); placeOn(way, ends ? clamp(s - d + 1, 0, way.seconds) : s - d + 1, c_); side_.copy(c_).sub(b_); quick = side_.length(); } if (quick >= 0.4) up_.copy(side_).normalize(); else up_.set(1, 0, 0); } else up_.copy(to.way).normalize();
  const nose = up_; b_.copy(a_).normalize(); side_.crossVectors(nose, b_).normalize(); c_.crossVectors(side_, nose);
  // (How sharply it turns to its right.)
  let bend = 0; if (ship.leans && quick >= 0.4) { const p = placeOn(way, ends ? clamp(s + 1.2, 0, way.seconds) : s + 1.2, FORE_) ? FORE_ : null; if (p) { p.sub(a_); const l = p.length(); if (l > 0.4) bend = clamp((p.dot(side_) / l) * ship.leans * 2.2, -1.1, 1.1) * free; } }
  const [far = 0, often = 0] = ship.sway || [], w = seconds * often * Math.PI * 2 + ship.seed * 2.4, wave = far * free; to.at.copy(a_).addScaledVector(side_, ship.beside * (0.25 + 0.75 * free) + Math.sin(w) * wave).addScaledVector(c_, ship.over * (0.25 + 0.75 * free) + Math.sin(w * 0.73 + 1.3) * wave * 0.6);
  look.lookAt(ZERO, nose, c_); to.turn.setFromRotationMatrix(look).multiply(roll.setFromAxisAngle(FORE, -bend - (far ? Math.cos(w) * Math.min(0.35, far * 0.18) * free : 0))); to.free = free; to.s = s; return true;
};
const FORE_ = new Vector3(), ZERO = new Vector3();
export const poseNew = () => ({ at: new Vector3(), turn: new Quaternion(), way: new Vector3(), free: 1, s: 0 });

// --- That no two ever meet.
/** Where the middle of a group is at every second of PERIOD (NaN while it isn't there; `pad`: for so many seconds before and after, some of its group are). */
const trackOf = (way, from, grain, pad = 0) => { const many = PERIOD / grain, out = new Float32Array(many * 3), p = new Vector3(); for (let n = 0; n < many; n += 1) { let t = n * grain - from; if (pad && !way.shut) { const s = ((t % way.round) + way.round) % way.round; if (s > way.seconds) t = s < way.seconds + pad ? way.seconds - 1e-3 : s > way.round - pad ? 0 : t; } const there = placeOn(way, t, p); out[n * 3] = there ? p.x : NaN; out[n * 3 + 1] = p.y; out[n * 3 + 2] = p.z; } return out; };
/** The groups of `rows` ([{ way, from, wide, high, room }]: how far each reaches to its sides and up from the middle of its way, sway and all; `room`: how much more it needs, where that is another than for all) begin when none of them comes near another; one that finds no such time is left out (`pin`: it begins when it says, or not at all). Gives those that fly, each with its `from`. `grain`: how many seconds between two looks. A generator: it rests after every one. */
export function* fitted(rows, { grain = 0.5, room = 1.5 } = {}) {
  const placed = [];
  for (const row of rows) {
    const { way } = row, tries = row.pin ? 1 : Math.min(72, Math.floor(way.round / 2.5)), step = way.round / tries; let found = null;
    for (let k = 0; k < tries && !found; k += 1) {
      const shift = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * step, from = (((row.from + shift) % way.round) + way.round) % way.round, track = trackOf(way, from, grain, row.pad); let free = true;
      for (const other of placed) {
        const apart = Math.min(row.room ?? room, other.room ?? room), wide = 1 / (row.wide + other.wide + apart) ** 2, high = 1 / (row.high + other.high + apart * 0.6) ** 2, its = other.track, reach = (row.wide + other.wide + apart + 24) ** 2;
        for (let n = 0; n < track.length; n += 3) { const x = track[n], y = track[n + 1], z = track[n + 2], a = its[n] - x, b = its[n + 1] - y, c = its[n + 2] - z, d = a * a + b * b + c * c; if (!(d < reach)) continue; const l = x * x + y * y + z * z;
          // (And a few times on the way to the next look: two that meet head on go far in half a second.)
          const p = its[n + 3] - track[n + 3] - a || 0, q = its[n + 4] - track[n + 4] - b || 0, r = its[n + 5] - track[n + 5] - c || 0; for (let i = 0; i < 4 && free; i += 1) { const j = i / 4, e = a + p * j, f = b + q * j, g = c + r * j, u = (e * x + f * y + g * z) ** 2 / l; if ((e * e + f * f + g * g - u) * wide + u * high < 1) free = false; } if (!free) break; }
        if (!free) break;
      }
      if (free) found = { ...row, from, track };
    }
    if (found) placed.push(found); yield;
  }
  return placed;
}
