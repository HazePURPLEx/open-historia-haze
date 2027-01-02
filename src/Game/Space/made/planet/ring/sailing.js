/*! Open Historia — the ships under way at the Liss' home: which there are and the way each one goes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Sums only, in mil (plan.js). Fleets that cruise round the ring as one, freighters and liners from harbour to harbour, some through the gates, some out of the great portal and into it again, patrols round the watch posts, and small ones at the
// station he comes to. A ship that lies still lies at a quay. The ways themselves, and that no two ever meet, are the traffic's (fly/traffic/lanes.js): where a ship is follows from the time alone, so the flight and the map show the same.
import { Vector3 } from "three";
import { fitted, PERIOD, wayOf } from "../../../fly/traffic/lanes.js";
import { planOf } from "../../../fly/traffic/plan.js";
import { PORTAL } from "../../system/stands.js";
import { METRE } from "./many.js";
import { angleOf, ARCS, AXIS, FLEETS, frameOf, OUT, pointOf, POSTS, ROW, UNIT } from "./plan.js";

const TURN = Math.PI * 2, V = (a) => new Vector3(...a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), soft = (v) => { const t = clamp(v, 0, 1); return t * t * (3 - 2 * t); };
/** The ships of the ring: `size`: how large the shape is drawn; `reach`: how far it goes from its middle, to a side, up and ahead; `sways`: how far to its sides and how often a second it moves by itself; `leans`: how much into a bend. */
export const LOOKS = Object.freeze({
  ferry: { size: METRE * 1.2, reach: [1.51, 1.54, 4.74], sways: [1.2, 0.07], leans: 0.32 }, carrier: { size: METRE, reach: [1.99, 1.76, 7.33], sways: [0.8, 0.05], leans: 0.22 }, great: { size: METRE, reach: [9.12, 8.87, 31.8], sways: [0.7, 0.03], leans: 0.14 },
  wing: { size: METRE * 10, reach: [11.2, 2.1, 9.8], sways: [3.6, 0.085], leans: 0.42 }, warden: { size: METRE * 10, reach: [30.1, 8.7, 26.1], sways: [2.2, 0.05], leans: 0.34 }, lance: { size: METRE * 10, reach: [37.7, 13.7, 44.9], sways: [1.2, 0.034], leans: 0.26 },
});
/** How a fleet flies: its flagship, four wardens to its sides and behind, small ones round them: [look, right, up, back]. The last two of a side now and then leave it for a round of their own. */
export const ORDER = Object.freeze([["lance", 0, 0, 0], ["warden", 66, 6, 52], ["warden", -66, -5, 60], ["warden", 36, -26, 122], ["warden", -40, 22, 130], ["wing", 27, 8, -52], ["wing", -30, -6, -44], ["wing", 52, -12, -18], ["wing", -58, 13, -8], ["wing", 100, 9, 34], ["wing", -104, -9, 44]]);
const STEP = 0.5, STRAYS = 96, AWAY = 30; // (The places of a way are half a second apart: lanes.js. How often one leaves its fleet, and for how long.)

// --- The ways. `at(a, out, up)`: a place by the ring: `a` radians round, so far outside its middle line, so far over it.
const at = (a, out, up = 0) => V(pointOf(a, OUT + out, up)), go = (at_, v) => (v === undefined ? { at: at_ } : { at: at_, v });
/** Into a harbour and out again: a small one turns before the quays and lies between two of them, its bow outward; a great one lies across the end of the middle one. `a`: the harbour, `dir`: which way round it goes, `x`: which place, `up`: its lane. */
const calls = ({ a, dir, x = 0, great, wait, out, up, v }) => { const by = (s, z, y) => at(a + (dir * s) / OUT, z, y), on = (x * dir * UNIT); return great
  ? [go(by(-170, out, up)), go(by(-84, 100, up * 0.3), v * 0.6), go(by(-26, 82.6, 0), 4), { at: by(0, 82.4, 0), wait }, go(by(26, 82.6, 0), 5), go(by(84, 100, up * 0.3), v * 0.7), go(by(170, out, up))]
  : [go(by(on - 120, out, up)), go(by(on - 40, 104, up * 0.4), v * 0.5), go(by(on - 5, 97, 0), 4), { at: by(on, 95, 0), v: 3 }, { at: by(on, 41 * UNIT, 0), wait, lies: true }, { at: by(on, 95, 0), v: 6 }, go(by(on + 8, 100, up * 0.1), 7), go(by(on + 46, 108, up * 0.4), v * 0.6), go(by(on + 120, out, up))]; };
/** All the way round the world from harbour to harbour, along the outside of the ring. */
const round = (stops) => stops.sort((p, q) => p.a - q.a), lineOf = ({ kind, dir, arcs, ...more }) => { const all = arcs.map((q) => ({ a: angleOf(q * ROW + kind) })); round(all); if (dir < 0) all.reverse(); return all.flatMap(({ a }, n) => { const next = all[(n + 1) % all.length].a, gap = (((next - a) * dir) % TURN + TURN) % TURN || TURN, many = Math.max(1, Math.round((gap * OUT) / 330)); return [...calls({ a, dir, ...more }), ...Array.from({ length: many }, (_, k) => go(at(a + dir * gap * ((k + 0.5 + 0.5 / many) / (many + 1) + 0.03), more.out, more.up)))]; }); };
const portal = { at: V(PORTAL.at).multiplyScalar(1000), way: V(PORTAL.forward).normalize() }; portal.side = portal.way.clone().cross(V(AXIS)).normalize(); portal.up = portal.side.clone().cross(portal.way);
/** The plane of the great portal's door: whoever goes through is seen on one side of it only. */
export const DOOR = Object.freeze({ at: portal.at.toArray(), way: portal.way.toArray() });
const before = (far, side, up = 0) => portal.at.clone().addScaledVector(portal.way, far).addScaledVector(portal.side, side).addScaledVector(portal.up, up);

// What goes about there. `many`: how many on a way, each as long after the one before it; `shoal`: who flies together: [{ ship, beside, over, back }].
const rowsAt = (light) => {
  const rows = [], few = (many) => Math.max(1, Math.round(many * (light ? 0.6 : 1))), put = (row, stops, { shut = true, ends = null, round = 0 } = {}) => {
    const { ships, many, v, gain = 3, shoal = null, wide, high, from = 0 } = row, way = wayOf({ stops, v, gain, shut, round }); way.lies = stops.filter((one) => one.lies).map((one) => one.at);
    for (let k = 0; k < many; k += 1) { const ship = ships[k % ships.length], { reach, sways } = LOOKS[ship]; rows.push({ row, ship, way, ends, from: from + (way.round * k) / many, pad: 0, wide: wide ?? Math.max(...reach) + sways[0], high: high ?? reach[1] + sways[0], shoal: shoal || [{ ship, beside: 0, over: 0, back: 0 }] }); }
  };
  // (The fleets: round the ring, now over it, now under it, and always outside of it when they go from one side to the other.)
  FLEETS.forEach(({ a, lead, winds, begins }) => put({ does: "fleet", ships: ["lance"], many: 1, v: 40, wide: 128, high: 128, shoal: ORDER.map(([ship, beside, over, back]) => ({ ship, beside, over, back })) }, Array.from({ length: 72 }, (_, k) => { const t = (k / 72) * TURN, w = 1.42 * Math.sin(winds * t + begins); return go(at(a + lead * t, 25 + 340 * Math.cos(w), 390 * Math.sin(w))); }), { round: 360 }));
  // (Great liners, from every other harbour of theirs to the next.)
  for (const [kind, dir, up] of [[15, 1, 30], [3, -1, -30]]) put({ does: "line", ships: ["great"], many: few(4), v: 26, gain: 1.3 }, lineOf({ kind, dir, arcs: kind === 15 ? [0, 2, 3, 5] : [0, 2, 4, 5], great: true, wait: 64, out: 152, up, v: 26 }), { round: 720 });
  // (Out of the portal to a harbour, and from there into it again: one great ship at a time, and freighters.)
  const { a } = { a: angleOf(4 * ROW + 15) }, freight = ({ side, v, great, a, x }) => [go(before(-42, -side)), go(before(12, -side)), go(before(150, -side * 1.2)), go(before(480, -side * 1.6)), go(at(a - 0.75, 1050, 760 + side)), go(at(a - 0.34, 400, 250)), ...calls({ a, dir: 1, x, great, wait: great ? 56 : 40, out: 150, up: 40, v }), go(at(a + 0.26, 420, 190)), go(at(a + 0.40, 960, 520 + side)), go(at(a + 0.16, 1620, 900 + side)), go(before(1350, side * 2.6, 40)), go(before(520, side * 1.4)), go(before(150, side)), go(before(10, side)), go(before(-42, side))];
  put({ does: "freight", ships: ["great"], many: 2, v: 62, gain: 2.2 }, freight({ side: 66, v: 62, great: true, a }), { shut: false, ends: "door", round: 360 });
  for (const [x, arc] of [[7, 4], [-7, 4]]) put({ does: "freight", ships: ["carrier"], many: light ? 1 : 2, v: 74, gain: 3.4, from: x * 6 }, freight({ side: x * 5, v: 74, a: angleOf(arc * ROW + 16), x }), { shut: false, ends: "door", round: 360 });
  // (Ferries and freighters from harbour to harbour.)
  for (const [kind, dir, up] of [[16, 1, 22], [2, -1, -22]]) for (const [n, x] of [-20, -7, 7, 20].entries()) if (!light || n % 2) put({ does: "line", ships: n % 2 ? ["ferry", "carrier"] : ["carrier", "ferry", "ferry"], many: 6, v: 36, from: n * 29 }, lineOf({ kind, dir, arcs: [0, 1, 2, 3, 4, 5, 6].filter((q) => kind === 2 || Math.abs(x) > 7 || q !== 4), x, wait: 40, out: 118 + n * 5, up: up + dir * n * 7, v: 36 }), { round: 720 });
  // (Others through all seven gates, over the ring one way and under it the other.)
  for (const dir of [1, -1]) put({ does: "gates", ships: ["ferry", "carrier"], many: few(6), v: 34 }, Array.from({ length: ARCS }, (_, q) => (dir > 0 ? q : ARCS - 1 - q)).flatMap((q) => { const g = angleOf(q * ROW), on = (s, z, y) => go(at(g + (dir * s) / OUT, z, dir * y)); return [on(-250, 98, 62), on(-110, 62, 50), on(0, 4, 42), on(110, 62, 50), on(250, 98, 62), on(480, 104, 70), on(800, 104, 70)]; }), { round: 360 });
  // (And along its inner side, over the sea.)
  for (const [n, [out, up, dir, v]] of [[-116, 26, 1, 30], [-104, -30, -1, 27], [-132, -8, 1, 36], [-128, 52, -1, 33]].entries()) put({ does: "road", ships: n % 2 ? ["carrier", "ferry"] : ["ferry"], many: few(5), v, from: n * 17 }, Array.from({ length: 40 }, (_, k) => go(at((dir * k * TURN) / 40, out, up))), { round: 360 });
  // (Round each watch post two of the watch, in a wide circle.)
  POSTS.forEach(({ a: way, up, out }, n) => put({ does: "beat", ships: ["wing"], many: 1, v: 40, wide: 30, high: 12, shoal: [{ ship: "wing", beside: 0, over: 0, back: -13 }, { ship: "wing", beside: 24, over: 3, back: 13 }] }, Array.from({ length: 20 }, (_, k) => { const t = (n % 2 ? -1 : 1) * (k / 20) * TURN; return go(at(way + (225 * Math.cos(t)) / out, out - OUT + 190 * Math.sin(t), up + 34 * Math.sin(2 * t))); }), { round: 60 }));
  return rows;
};
// At the station he comes to, as the traffic of every people has it (fly/traffic/plan.js), but with the ships of the ring.
const HOME = Object.freeze({ flies: Object.freeze([
  { does: "beat", ship: "wing", loop: "wide", shoal: 3, many: 1, v: 44, gap: 24, wide: 26 }, { does: "beat", ship: "wing", loop: "near", shoal: 1, many: 1, v: 36 },
  { does: "roam", ship: "ferry", loop: "avenue", many: 5, v: 26 }, { does: "roam", ship: "ferry", loop: "eight", many: 4, v: 30 }, { does: "roam", ship: "carrier", loop: "high", many: 3, v: 22 }, { does: "roam", ship: "ferry", loop: "fore", many: 3, v: 22 },
  { does: "road", ship: "ferry", line: "north", many: 9, v: 38 }, { does: "road", ship: "carrier", line: "east", many: 6, v: 34 },
].map(Object.freeze)) });

// --- The tables: where a ship is, which way its bow looks and how sharply it turns, twice a second. A ship before a quay turns on the spot and goes in stern first.
const tableOf = (way) => {
  if (way.table) return way.table; const { places, many, shut, lies = [] } = way, count = shut ? many - 1 : many, get = (n) => { const k = shut ? ((n % count) + count) % count : clamp(n, 0, count - 1); return k * 3; }, nose = new Float32Array(many * 3), quick = new Float32Array(many), bend = new Float32Array(many * 3), p = new Vector3(), q = new Vector3();
  for (let n = 0; n < many; n += 1) { const a = get(n - 1), b = get(n + 1), i = n * 3; p.set(places[b] - places[a], places[b + 1] - places[a + 1], places[b + 2] - places[a + 2]).divideScalar((shut || (n > 0 && n < count - 1) ? 2 : 1) * STEP); quick[n] = p.length(); const own = lies.find((one) => { q.fromArray(places, i); const { x, y, z } = AXIS_, h = q.x * x + q.y * y + q.z * z, r = Math.hypot(q.x - x * h, q.y - y * h, q.z - z * h); return Math.abs(h) < 2.5 && r < OUT + 95.5 && q.distanceTo(one) < 45; }); if (own) p.fromArray(places, i).addScaledVector(AXIS_, -p.dot(AXIS_)).normalize(); else if (quick[n] > 0.5) p.normalize(); else p.set(0, 0, 0); p.toArray(nose, i); }
  // (Where it lies still its bow stays as it was.)
  for (let again = 0; again < 2; again += 1) for (let n = 0; n < many; n += 1) { const i = n * 3, k = get(n - 1); if (!nose[i] && !nose[i + 1] && !nose[i + 2]) for (let c = 0; c < 3; c += 1) nose[i + c] = nose[k + c]; } for (let n = many - 1; n >= 0; n -= 1) { const i = n * 3, k = get(n + 1); if (!nose[i] && !nose[i + 1] && !nose[i + 2]) for (let c = 0; c < 3; c += 1) nose[i + c] = nose[k + c]; }
  const wide = lies.length ? 7 : 3, soft_ = new Float32Array(nose); for (let turns = 0; turns < 2; turns += 1) { const from = Float32Array.from(soft_); for (let n = 0; n < many; n += 1) { p.set(0, 0, 0); for (let k = -wide; k <= wide; k += 1) { q.fromArray(from, get(n + k)); p.addScaledVector(q, 1 + wide - Math.abs(k)); } if (p.lengthSq() > 1e-6) p.normalize().toArray(soft_, n * 3); } }
  for (let n = 0; n < many; n += 1) { const a = get(n - 2), b = get(n), c = get(n + 2); for (let k = 0; k < 3; k += 1) bend[n * 3 + k] = places[c + k] - 2 * places[b + k] + places[a + k]; }
  way.table = { nose: soft_, quick, bend, count }; return way.table;
};
const AXIS_ = V(AXIS);

/** Every ship there is: [{ look, way, from, late, beside, over, seed, strays, world, does, ends, reach }]. `about`: the station he comes to { station: { at, turn, there }, begin, low } in mil, or null. A generator: it rests now and then, for that takes a while. */
function* allShips(about, light) {
  const far = about ? planOf({ travel: { people: "liss", much: {}, rows: HOME, reach: Object.fromEntries(Object.entries(LOOKS).map(([key, one]) => [key, one.reach])) }, station: about.station, harbour: about.station.there, begin: about.begin, r: 1000, low: about.low, light }) : { rows: [] }; yield;
  const ring = rowsAt(light); yield; const groups = yield* fitted([...ring, ...far.rows.map((one) => ({ ...one, world: true }))], { grain: 1 }), ships = []; let n = 0;
  for (const [g, { row, ship, way, from, ends, shoal, world }] of groups.entries()) { tableOf(way); shoal.forEach((one, k) => { const look = one.ship || ship, v = row.v * (way.shut ? 1 : 1), quick = way.shut ? way.table.quick.reduce((sum, c) => sum + c, 0) / way.many : v; n += 1; ships.push({ n, group: g, look, way, from, late: one.late ?? one.back / Math.max(5, quick), beside: one.beside || 0, over: one.over || 0, seed: one.seed ?? (n * 2.618) % 9, strays: row.does === "fleet" && k > 8 ? (k % 2 ? 0.5 : 0) + g * 0.23 : null, world: Boolean(world), does: row.does, door: ends === "door", v: Math.max(row.v * 0.6, quick), ...LOOKS[look] }); }); yield; }
  return ships;
}
const kept = new Map();
/** The ships, worked out once for a place and kept: `about` as allShips. */
export const sailingReady = (about = null, light = false) => { const key = JSON.stringify([about && [about.station, about.begin, about.low], light]); if (!kept.has(key)) kept.set(key, (async () => { const run = allShips(about, light); for (;;) { const until = performance.now() + 5; let step; do step = run.next(); while (!step.done && performance.now() < until); if (step.done) return createSailing(step.value); await new Promise((on) => { setTimeout(on); }); } })()); return kept.get(key); };

// --- Where they are.
const a_ = new Vector3(), nose_ = new Vector3(), up_ = new Vector3(), side_ = new Vector3(), bend_ = new Vector3(), top_ = new Vector3();
/** Where one is at a time, or false while it isn't there: into `to`: { at, x, y, z (its own three ways, as rowsOf has them), quick, burn }. */
export const poseAt = (ship, seconds, to) => {
  const { way } = ship, { table, places, shut } = way, t = seconds - ship.from - ship.late, s = ((t % way.round) + way.round) % way.round; if (s > way.seconds) return false;
  const f = shut ? s / STEP : Math.min(way.many - 1.0001, s / STEP), n = Math.floor(f), k = f - n, { count } = table, get = (m) => (shut ? ((m % count) + count) % count : clamp(m, 0, count - 1)) * 3, i0 = get(n - 1), i1 = get(n), i2 = get(n + 1), i3 = get(n + 2), k2 = k * k, k3 = k2 * k, w0 = -0.5 * k + k2 - 0.5 * k3, w1 = 1 - 2.5 * k2 + 1.5 * k3, w2 = 0.5 * k + 2 * k2 - 1.5 * k3, w3 = -0.5 * k2 + 0.5 * k3, mix = (list, v) => v.set(list[i1] + (list[i2] - list[i1]) * k, list[i1 + 1] + (list[i2 + 1] - list[i1 + 1]) * k, list[i1 + 2] + (list[i2 + 2] - list[i1 + 2]) * k);
  a_.set(places[i0] * w0 + places[i1] * w1 + places[i2] * w2 + places[i3] * w3, places[i0 + 1] * w0 + places[i1 + 1] * w1 + places[i2 + 1] * w2 + places[i3 + 1] * w3, places[i0 + 2] * w0 + places[i1 + 2] * w1 + places[i2 + 2] * w2 + places[i3 + 2] * w3);
  mix(table.nose, nose_).normalize(); mix(table.bend, bend_); const q1 = i1 / 3, q2 = i2 / 3, quick = table.quick[q1] + (table.quick[q2] - table.quick[q1]) * k, free = way.free[q1] + (way.free[q2] - way.free[q1]) * k;
  top_.copy(ship.world ? a_ : AXIS_).normalize(); if (Math.abs(top_.dot(nose_)) > 0.97) top_.copy(a_).normalize(); side_.crossVectors(nose_, top_).normalize(); up_.crossVectors(side_, nose_);
  // (By itself it goes a little to its sides, up and down, and now and then two of a fleet leave it for a round of their own; and how hard that and the way itself turn it says how far it leans.)
  const [far, often] = ship.sways, w = often * TURN, p = seconds * w + ship.seed * 2.4, wave = far * free; let x = ship.beside + wave * Math.sin(p), y = ship.over + wave * 0.6 * Math.sin(p * 0.73 + 1.3), vx = wave * w * Math.cos(p), vy = wave * 0.44 * w * Math.cos(p * 0.73 + 1.3), force = -wave * w * w * Math.sin(p) + bend_.dot(side_), turns = 0;
  if (ship.strays !== null && ship.strays !== undefined) { const since = (((seconds / STRAYS + ship.strays) % 1) + 1) % 1 * STRAYS, u = clamp(since / AWAY, 0, 1); if (u > 0 && u < 1) { const o = soft(u) * TURN, R = 42, out = Math.sign(ship.beside), rate = (6 * u * (1 - u) * TURN) / AWAY; x += out * R * (1 - Math.cos(o)); y += R * 0.8 * Math.sin(o); vx += out * R * Math.sin(o) * rate; vy += R * 0.8 * Math.cos(o) * rate; force += out * R * Math.cos(o) * rate * rate; turns = out * 0.5 * Math.sin(o); } }
  to.at.copy(a_).addScaledVector(side_, x).addScaledVector(up_, y); const go_ = Math.max(8, quick); nose_.addScaledVector(side_, clamp(vx / go_, -0.8, 0.8)).addScaledVector(up_, clamp(vy / go_, -0.8, 0.8)).normalize();
  const lean = clamp(Math.atan(force * ship.leans * 1.6) + turns, -1.15, 1.15) * (0.15 + 0.85 * free), c = Math.cos(lean), d = Math.sin(lean); side_.crossVectors(nose_, up_).normalize(); up_.crossVectors(side_, nose_);
  to.x.copy(side_).multiplyScalar(c).addScaledVector(up_, -d); to.y.copy(up_).multiplyScalar(c).addScaledVector(side_, d); to.z.copy(nose_).negate();
  // (Its engines: a little while it lies there, more the quicker it goes, most while it gets quicker.)
  const gains = (table.quick[get(n + 2) / 3] - table.quick[get(n - 1) / 3]) / (3 * STEP); to.quick = quick; to.burn = clamp(0.10 + 0.62 * (quick / ship.v) + 0.16 * gains, 0.08, 1.5) * (0.95 + 0.05 * Math.sin(seconds * 17 + ship.seed * 5)); to.s = s; return true;
};
export const poseNew = () => ({ at: new Vector3(), x: new Vector3(), y: new Vector3(), z: new Vector3(), quick: 0, burn: 0, s: 0, on: false });
export const createSailing = (ships) => {
  // (When one of those that go through the portal is in it: seconds after the beginning of its way, and seconds before its end.)
  const doors = ships.filter((one) => one.door).map((one) => { const { many, places } = one.way, side = (n) => (places[n * 3] - DOOR.at[0]) * DOOR.way[0] + (places[n * 3 + 1] - DOOR.at[1]) * DOOR.way[1] + (places[n * 3 + 2] - DOOR.at[2]) * DOOR.way[2]; let out = 0, back = many - 1; while (side(out) < 0) out += 1; while (side(back) < 0) back -= 1; return { one, times: [out * STEP, back * STEP] }; });
  return {
    ships, newPoses: () => ships.map(poseNew), posesAt(seconds, poses) { for (let n = 0; n < ships.length; n += 1) poses[n].on = poseAt(ships[n], seconds, poses[n]); return poses; },
    /** How far open the great portal has to be: it begins to open twelve seconds before a ship is there, and is shut nine after. */
    openAt(seconds) { let open = 0; for (const { one, times } of doors) for (const time of times) { const { round } = one.way, off = ((((seconds - one.from - time) % round) + round * 1.5) % round) - round / 2; open = Math.max(open, Math.min(clamp((off + 12) / 9, 0, 1), clamp((9 - off) / 6, 0, 1))); } return open; },
  };
};
export { PERIOD };
