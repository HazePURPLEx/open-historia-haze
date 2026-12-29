/*! Open Historia — flying near a station: where it hangs, what of it is in the way, and how a ship comes into it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Sums only. A station's own places are in metres as look.js draws it: up is y, its harbour at the front (-z). The flight counts in lengths of METRES each.
import { Matrix4, Quaternion, Vector3 } from "three";
import { METRES } from "../../../runtime/space/shipSizes.js";
import { offRock } from "../hideout/outside.js";
import { HARBOURS, PORT, SPUN, STATIONS } from "./look.js";

const HARBOUR = (size) => -HARBOURS[size].z;
const TAU = Math.PI * 2, RIGHT = Math.PI / 180, V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), clamp = (v, low, high) => Math.max(low, Math.min(high, v));
// How high it hangs over the lowest a ship can fly, and how near he has to come before he can dock: beyond half of its own width.
export const OVER = 60, REACH = 75;

// What it is made of, for whoever would fly through it, in metres. `rounds`: round things about its upright axis, [from how far out, to how far out, how low, how high]; `beams`: long things that stand out from it, [the way it goes, from how far out, to how far out, half as wide, how low, how high, how far beside the axis];
// those of `turning` go round with its ring; `rods`: round things along z; `slabs`: [x, y, z, and half of each].
const each = (ways, ...rest) => ways.map((way) => [way, ...rest]);
const BUILT = Object.freeze({
  outpost: { rods: [[7, -50, 40], [11.5, -39, -34], [12, -8, 38]], slabs: [-1, 1].flatMap((side) => [-1, 1].map((up) => [side * 25, up * 19, 0, 17, 13, 1])) },
  wheel: { rounds: [[107, 136, -28, 28], [0, 66, -14, 11], [0, 32, -80, 42], [0, 20, -136, 84], [0, 6, -222, 120]], beams: each([0, 180], 20, HARBOUR("wheel"), 23, -73, -27), turning: each([42.5, 93, 125, 155.5, 234, 267.5, 333.5], 60, 112, 9, -9, 9).concat(each([44, 122.5, 237, 324], 130, 177, 13, -20, 20)) },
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

/** Where a station hangs over a world: { at, turn }, in the flight's lengths. `up`: straight up there (one long); `r`: how far from the middle of the world. Its harbour looks west, so that whoever comes from there with the Sun behind them flies straight at it. */
export const hangs = (up, r) => { const east = V(up.z, 0, -up.x); if (east.lengthSq() < 1e-6) east.set(1, 0, 0); east.normalize(); return { at: up.clone().multiplyScalar(r), turn: new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(up.clone().cross(east), up.clone(), east)) }; };
/** Half of its width, in the flight's lengths. */
export const halfOf = (size) => ({ outpost: 52, wheel: 135, twin: 270, lair: 1500 }[size]) / METRES;
/** How high its middle hangs over the lowest a ship can fly: a rock kilometres wide hangs as much higher. */
export const overOf = (size) => OVER + (size === "lair" ? halfOf(size) : 0);

const local = V(), way = V(), at_ = V(), STEP = 0.5;
/** Something `r` metres round is kept out of it: moved out of whatever it touches, and it goes on along it. `one`: { at, way }, in the flight's lengths. True where it touched. */
export const keepOff = (station, one, r, seconds) => {
  if (one.at.distanceTo(station.at) > halfOf(station.size) * 1.6 + 30) return false; const back = station.turn.clone().invert(); let touched = false;
  for (let again = 0; again < 3; again += 1) {
    local.copy(one.at).sub(station.at).applyQuaternion(back).multiplyScalar(METRES); const off = offOf(station.size, local, seconds); if (off >= r) break; touched = true;
    way.set(0, 0, 0); for (const k of ["x", "y", "z"]) { at_.copy(local); at_[k] += STEP; way[k] = offOf(station.size, at_, seconds); at_[k] -= STEP * 2; way[k] -= offOf(station.size, at_, seconds); } if (way.lengthSq() < 1e-9) way.copy(local); way.normalize().applyQuaternion(station.turn);
    one.at.addScaledVector(way, (r - off) / METRES); const into = one.way.dot(way); if (into < 0) one.way.addScaledVector(way, -into);
  }
  return touched;
};

/** A rock stays farther off, so that none hangs before a station: its nearest side at least one and a half times its width from the middle of it. */
export const clearOf = (station, rock) => { const least = halfOf(station.size) * 3 + rock.r; way.copy(rock.at).sub(station.at); const off = way.length(); if (off >= least) return false; if (off < 1e-6) way.set(0, 1, 0); way.normalize(); rock.at.copy(station.at).addScaledVector(way, least); const into = rock.way.dot(way); if (into < 0) rock.way.addScaledVector(way, -into); return true; };

/** Where a ship lies when it has docked, how it comes to it, and where it is when it has just left: in metres, as the station stands. `long`: of the ship. */
export const berthOf = (size, long) => { const { x, y, z, deep } = HARBOURS[size] || { x: 0, y: 0, z: PORT - 0.3 - long / 2, deep: 0 }, mouth = HARBOURS[size] ? z : PORT - 0.3; return { front: V(x, y, mouth - 70 - long), berth: V(x, y, deep ? z + deep * 0.5 : z), out: V(x, y, mouth - 330) }; };
const soft = (t) => t * t * (3 - 2 * t);
/** The ship brings itself in: from where it is to before the harbour, and then slowly straight in. Gives `step(dt)`: { at, turn, done: 0 to 1, slow }, in the flight's lengths. */
export const createGlide = (station, { at, turn, way: going, long }) => {
  const { front, berth } = berthOf(station.size, long * METRES), out = (v) => v.clone().divideScalar(METRES).applyQuaternion(station.turn).add(station.at), to = out(front), end = out(berth), from = at.clone(), was = turn.clone(), nose = station.turn.clone().multiply(new Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI));
  // (A curve that begins the way he goes and ends straight before the mouth. Wherever that leads through the station it goes round it, by keepOff.)
  const far = from.distanceTo(to), first = clamp(far / 26, 1.6, station.size === "lair" ? 14 : 6), last = 5.5, lean = far * 0.45, a = from.clone().add(going.lengthSq() > 1 ? going.clone().setLength(lean) : V(0, 0, -lean).applyQuaternion(turn)), b = to.clone().add(V(0, 0, -Math.min(lean, 60)).applyQuaternion(station.turn)); let t = 0; const now = { at: from.clone(), way: V() };
  return (dt) => {
    t += dt; const k = clamp(t / first, 0, 1), m = clamp((t - first) / last, 0, 1);
    if (k < 1) { const u = soft(k), v = 1 - u; now.at.set(0, 0, 0).addScaledVector(from, v * v * v).addScaledVector(a, 3 * v * v * u).addScaledVector(b, 3 * v * u * u).addScaledVector(to, u * u * u); keepOff(station, now, long * METRES * 0.6, 0); } else now.at.copy(to).lerp(end, 1 - (1 - m) ** 2.2);
    return { at: now.at, turn: was.clone().slerp(nose, soft(clamp(k * 1.15, 0, 1))), done: clamp(t / (first + last), 0, 1), slow: m };
  };
};
