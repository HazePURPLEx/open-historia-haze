/*! Open Historia — flying near a station: where it hangs, what of it is in the way, and how a ship comes into it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Sums only. A station's own places are in metres as look.js draws it: up is y, its harbour at the front (-z). The flight counts in lengths of METRES each.
import { Matrix4, Quaternion, Vector3 } from "three";
import { METRES } from "../../../runtime/space/shipSizes.js";
import { offRock } from "../hideout/outside.js";
import { docksOf, HARBOURS, platesOf, PORT, SPUN, STATIONS, uprightOf } from "./look.js";
import { createSolid } from "./solid.js";
import { wayRound } from "./wayIn.js";
import { FINS, SPOKES } from "./wheel.js";

const HARBOUR = (size) => -HARBOURS[size].z;
const TAU = Math.PI * 2, RIGHT = Math.PI / 180, V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), clamp = (v, low, high) => Math.max(low, Math.min(high, v));
// How high it hangs over the lowest a ship can fly, and how near he has to come before he can dock: beyond half of its own width.
export const OVER = 60, REACH = 75;

// What the smallest is made of, for whoever would fly through it, and roughly the plain ones till solid.js has worked them out, in metres. `rounds`: round things about its upright axis, [from how far out, to how far out, how low, how high]; `beams`: long things that stand out from it, [the way it goes, from how far out, to how far out, half as wide, how low, how high, how far beside the axis];
// those of `turning` go round with its ring; `rods`: round things along z; `slabs`: [x, y, z, and half of each].
const each = (ways, ...rest) => ways.map((way) => [way, ...rest]);
const BUILT = Object.freeze({
  outpost: { rods: [[7, -50, 40], [11.5, -39, -34], [12, -8, 38]], slabs: [-1, 1].flatMap((side) => [-1, 1].map((up) => [side * 25, up * 19, 0, 17, 13, 1])) },
  wheel: { rounds: [[107, 136, -28, 28], [0, 66, -14, 11], [0, 32, -80, 42], [0, 20, -136, 84], [0, 6, -222, 120]], beams: each([0, 180], 20, HARBOUR("wheel"), 23, -73, -27), turning: each(SPOKES, 60, 112, 9, -20, 11).concat(each(FINS, 130, 178, 11, -22, 6)) },
  twin: { rounds: [[204, 271, -44, 42], [0, 82, -56, 58], [0, 60, -150, 92], [0, 42, -196, 138], [0, 27, -239, 199]], beams: [...each([0, 90, 180, 270], 60, 212, 24, -48, 26), ...[[45, 26.4], [135, -26.4], [225, 26.4], [315, -26.4]].map(([way, off]) => [way, 260, HARBOUR("twin"), 38, -45, 48, off])] },
});
const slab = (x, y, z, a, b, c) => { const p = Math.abs(x) - a, q = Math.abs(y) - b, s = Math.abs(z) - c; return Math.hypot(Math.max(p, 0), Math.max(q, 0), Math.max(s, 0)) + Math.min(Math.max(p, q, s), 0); };
/** How far a place is from the nearest of it, in metres; under 0 inside. `seconds`: how long its wheels have turned. */
export const offOf = (size, { x, y, z }, seconds = 0) => {
  if (size === "lair") return offRock({ x, y, z });
  const { rounds = [], beams = [], turning = [], rods = [], slabs = [] } = BUILT[size], out = Math.hypot(x, z); let best = Infinity;
  for (const [hole, to, low, high] of rounds) { const from = hole || -to; best = Math.min(best, slab(out - (from + to) / 2, y - (low + high) / 2, 0, (to - from) / 2, (high - low) / 2, 1e6)); }
  // (The model's own ways round: SPUN of look.js turns them to where they are.)
  if (rounds.length) { const way = Math.atan2(-z, x), { turns } = STATIONS[size], still = SPUN[size] * RIGHT; for (const [list, a] of [[beams, still], [turning, still + (turns ? (seconds / turns) * TAU : 0)]]) for (const [is, from, to, half, low, high, off = 0] of list) { const at = way - a + is * RIGHT; best = Math.min(best, slab(out * Math.cos(at) - (from + to) / 2, y - (low + high) / 2, -out * Math.sin(at) - off, (to - from) / 2, (high - low) / 2, half)); } }
  for (const [r, from, to] of rods) best = Math.min(best, slab(Math.hypot(x, y), 0, z - (from + to) / 2, r, 1e6, (to - from) / 2));
  for (const [cx, cy, cz, ...half] of slabs) best = Math.min(best, slab(x - cx, y - cy, z - cz, ...half));
  return best;
};

// The same as it is really drawn, with the harbours in it: solid for whoever flies there himself (his ship brings itself in), and `open` for his ship on its way in and for whoever looks after it.
const bodies = new Map(), backs = {}, model = V(), dock = V();
/** What is solid of a station of that size and look (solid.js), or null for those that offOf knows by itself. */
export const bodyOf = (size, wears = "") => { const key = `${size} ${wears}`; if (!bodies.has(key)) { const parts = size === "lair" ? null : platesOf(size, wears); bodies.set(key, parts && createSolid(parts, { cell: size === "twin" ? 6 : 4, spins: STATIONS[size].turns })); } return bodies.get(key); };
const offHarbours = (size, p, open) => { const { y, z, r, deep } = HARBOURS[size], long = deep + 4; let best = Infinity; for (const [round, at] of docksOf(size)) { const a = round * RIGHT; dock.set(p.x * Math.cos(a) - p.z * Math.sin(a), p.y - y, p.x * Math.sin(a) + p.z * Math.cos(a) - z); const out = Math.hypot(dock.x - at, dock.y); best = Math.min(best, open ? Math.min(slab(out - r * 0.96, 0, dock.z - long / 2, r * 0.16, 1, long / 2), slab(out, 0, dock.z - long + 3, r * 1.12, 1, 3)) : slab(out, 0, dock.z - long / 2, r * 1.12, 1, long / 2)); } return best; };
/** How far a place is from the nearest of a station: `station` { size, wears, body }. `seconds`: null for wherever its wheel may have turned to. */
export const offStation = ({ size, body }, p, seconds = 0, open = false) => { if (!body?.ready) return offOf(size, p, seconds || 0); model.copy(p).applyQuaternion(backs[size] ||= uprightOf(size).invert()); return Math.min(body.off(model.x, model.y, model.z, seconds), offHarbours(size, p, open)); };

/** Where a station hangs over a world: { at, turn }, in the flight's lengths. `up`: straight up there (one long); `r`: how far from the middle of the world. Its harbour looks west, so that whoever comes from there with the Sun behind them flies straight at it. */
export const hangs = (up, r) => { const east = V(up.z, 0, -up.x); if (east.lengthSq() < 1e-6) east.set(1, 0, 0); east.normalize(); return { at: up.clone().multiplyScalar(r), turn: new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(up.clone().cross(east), up.clone(), east)) }; };
/** Half of its width, in the flight's lengths. */
export const halfOf = (size) => ({ outpost: 52, wheel: 135, twin: 270, lair: 1500 }[size]) / METRES;
/** How high its middle hangs over the lowest a ship can fly: a rock kilometres wide hangs as much higher. */
export const overOf = (size) => OVER + (size === "lair" ? halfOf(size) : 0);

const local = V(), way = V(), at_ = V(), STEP = 0.5;
// What keepOff and seesTo ask of a station: { at, turn, half: how far it reaches, room(p, open): how far a place, in metres as it stands, is from the nearest of it }. Whatever else is solid out there (`space`: the ring of docks) says so itself.
const spaceOf = (one, seconds) => one.space || { at: one.at, turn: one.turn, half: halfOf(one.size) * 1.6, room: (p, open) => offStation(one, p, seconds, open) };
/** Something `r` metres round is kept out of it: moved out of whatever it touches, and it goes on along it. `one`: { at, way }, in the flight's lengths. `last`: where it was before, in metres as the station stands, so that nothing quick goes through a wall between two pictures; it is told where it is now. True where it touched. */
export const keepOff = (station, one, r, seconds, { last = null, open = false } = {}) => {
  const space = spaceOf(station, seconds); if (one.at.distanceTo(space.at) > space.half + 30) { last?.set(NaN, 0, 0); return false; } const back = space.turn.clone().invert(), here = () => local.copy(one.at).sub(space.at).applyQuaternion(back).multiplyScalar(METRES), room = (p) => space.room(p, open); let touched = false;
  if (last && Number.isFinite(last.x)) {
    here(); const far = last.distanceTo(local); way.copy(local).sub(last).divideScalar(far || 1);
    if (far > r * 0.5 && far < 3000 && room(last) >= r * 0.5) for (let t = 0; t < far;) { at_.copy(last).addScaledVector(way, t); const free = room(at_) - r * 0.5; if (free < 0) { one.at.copy(at_).divideScalar(METRES).applyQuaternion(space.turn).add(space.at); break; } t += Math.max(free, 1); }
  }
  for (let again = 0; again < 3; again += 1) {
    here(); const off = room(local); if (off >= r) break; touched = true;
    way.set(0, 0, 0); for (const k of ["x", "y", "z"]) { at_.copy(local); at_[k] += STEP; way[k] = room(at_); at_[k] -= STEP * 2; way[k] -= room(at_); } if (way.lengthSq() < 1e-9) way.copy(local); way.normalize().applyQuaternion(space.turn);
    one.at.addScaledVector(way, (r - off) / METRES); const into = one.way.dot(way); if (into < 0) one.way.addScaledVector(way, -into);
  }
  if (last) last.copy(here()); return touched;
};
/** How far one sees from `from` towards `to` before a wall of it is in between: 0 to 1. Both in the flight's lengths; `least`: how near the wall one may be, in metres. */
export const seesTo = (station, from, to, seconds, least = 2.5) => {
  const space = spaceOf(station, seconds); if (from.distanceTo(space.at) > space.half + 60) return 1; const back = space.turn.clone().invert(), a = from.clone().sub(space.at).applyQuaternion(back).multiplyScalar(METRES), b = to.clone().sub(space.at).applyQuaternion(back).multiplyScalar(METRES), far = a.distanceTo(b); if (far < 1e-6) return 1; way.copy(b).sub(a).divideScalar(far);
  for (let t = 0; t < far;) { const room = space.room(at_.copy(a).addScaledVector(way, t), true); if (room < least) return t / far; t += Math.max(room - least, 0.5); } return 1;
};

/** A rock stays farther off, so that none hangs before a station: its nearest side at least three and a half times its width from the middle of it. */
export const clearOf = (station, rock) => { const least = halfOf(station.size) * 7 + rock.r; way.copy(rock.at).sub(station.at); const off = way.length(); if (off >= least) return false; if (off < 1e-6) way.set(0, 1, 0); way.normalize(); rock.at.copy(station.at).addScaledVector(way, least); const into = rock.way.dot(way); if (into < 0) rock.way.addScaledVector(way, -into); return true; };

/** Where a ship lies when it has docked, how it comes to it, and where it is when it has just left: in metres, as the station stands. `long`: of the ship. */
export const berthOf = (size, long) => { const { x, y, z, deep } = HARBOURS[size] || { x: 0, y: 0, z: PORT - 0.3 - long / 2, deep: 0 }, mouth = HARBOURS[size] ? z : PORT - 0.3; return { front: V(x, y, mouth - 70 - long), berth: V(x, y, deep ? z + deep * 0.5 : z), out: V(x, y, mouth - 330) }; };
const soft = (t) => t * t * (3 - 2 * t), NOSE = new Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI);
// Where before the harbour the ship lines up: as far out as `front`, or nearer where something of the station stands in the way there, with room behind it to look on from.
const lineUp = (room, size, long, r) => { const { front, berth } = berthOf(size, long), mouth = front.z + 70 + long, least = Math.min(long * 0.5 + 10, 70), one = front.clone(); let far = least; for (let d = least; d <= 70 + long; d += 2) { one.z = mouth - d; if (room(one) < r) break; far = d; } if (far < 68 + long) far = Math.max(least, far * 0.7); one.z = mouth - far; return { one, berth }; };
/** The ship brings itself in: from where it is, round whatever of the station stands between, to before the harbour, and then slowly straight in. Gives `step(dt)`: { at, turn, done: 0 to 1, slow }, in the flight's lengths. */
export const createGlide = (station, { at, turn: begun, long }) => {
  const body = station.body || bodyOf(station.size, station.wears); body?.finish(); const its = { ...station, body }, room = (p) => offStation(its, p, null, true), metres = long * METRES, r = station.size === "lair" ? 50 : metres * 0.6;
  const out = (v, to = V()) => to.copy(v).divideScalar(METRES).applyQuaternion(station.turn).add(station.at), { one: before, berth } = lineUp(room, station.size, metres, r), from = at.clone().sub(station.at).applyQuaternion(station.turn.clone().invert()).multiplyScalar(METRES);
  const list = wayRound(room, from, before, r, station.size === "lair" ? 60 : 12), marks = [0]; for (let n = 1; n < list.length; n += 1) marks.push(marks[n - 1] + list[n].distanceTo(list[n - 1])); const whole = marks.at(-1);
  // (How far along the way, in metres: the place there.)
  let k_ = 0; const along = (far, to) => { while (k_ < list.length - 2 && marks[k_ + 1] < far) k_ += 1; while (k_ > 0 && marks[k_] > far) k_ -= 1; return to.copy(list[k_]).lerp(list[Math.min(k_ + 1, list.length - 1)], clamp((far - marks[k_]) / ((marks[k_ + 1] ?? whole) - marks[k_] || 1), 0, 1)); };
  const first = clamp(whole / METRES / 26, 1.6, station.size === "lair" ? 14 : 9), last = 5.5, turn = begun.clone(), wants = new Quaternion(), looks = new Matrix4(), a = V(), b = V(), up = V(0, 1, 0), now = { at: at.clone() }; let t = 0;
  return (dt) => {
    t += dt; const k = clamp(t / first, 0, 1), m = clamp((t - first) / last, 0, 1), far = whole * soft(k);
    // (Its nose goes where it flies, and at the end into the harbour.)
    if (k < 1) { along(far, a); out(a, now.at); along(Math.min(whole, far + metres * 0.8), b); wants.copy(NOSE); if (whole - far > metres * 0.5 && b.distanceTo(a) > 1 && Math.abs(b.y - a.y) < b.distanceTo(a) * 0.98) wants.setFromRotationMatrix(looks.lookAt(a, b, up)); } else { wants.copy(NOSE); a.copy(before).lerp(berth, 1 - (1 - m) ** 2.2); out(a, now.at); }
    turn.slerp(wants.premultiply(station.turn), 1 - Math.exp(-(k < 1 ? 3 : 4) * dt)); return { at: now.at, turn: t >= first + last ? turn.copy(station.turn).multiply(NOSE) : turn, done: clamp(t / (first + last), 0, 1), slow: m };
  };
};
