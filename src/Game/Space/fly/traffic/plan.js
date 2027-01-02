/*! Open Historia — how the ships of a people travel about one of its worlds, as ways through space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Sums only. Out of a people's rows (peoples.js) and where its station hangs come the ways of all its ships. Places are said as [north, east, higher] of the station (lanes.js groundOf). He comes from the west.
// Three ships of theirs go round the station already (races/guard.js), so whoever flies nearer than SHIPS_ROUND keeps between the heights they have.
import { Vector3 } from "three";
import { hangs, overOf } from "../../stations/near.js";
import { groundOf, PERIOD, poseNew, poseOf, ROUNDS, wayOf, STEP } from "./lanes.js";
import { ROUNDS as GUARD } from "../../races/guard.js";
import { PEOPLES, REACH } from "./peoples.js";

const SHIPS_ROUND = 200, LEVEL = 16, TAU = Math.PI * 2, soft = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** The quay: where it hangs, and its berths, the lowest first: { h: how much higher than its middle, side: how far east a ship's middle lies, way: 1 where they come in from the south }. A ship lies there along the world's north. */
export const QUAY = Object.freeze({ n: -50, e: -62, berths: Object.freeze([{ h: -15, side: 5, way: -1 }, { h: -5, side: -5, way: 1 }, { h: 5, side: 5, way: -1 }, { h: 15, side: -5, way: 1 }].map(Object.freeze)) });
// Rounds in the sky, `t` from 0 to 1, between where he arrives (`a`: [n, e, h]) and the station.
const LOOPS = Object.freeze({
  // (Down one side of the way from him to the station and back along the other: whoever arrives is in the middle of it.)
  avenue: (t, [n, e, h]) => { const a = t * TAU, k = 0.5 - 0.5 * Math.cos(a), far = -112 + (e * 1.22 + 112) * k, w = far / e; return [n * w - 34 * Math.sin(a) / Math.max(0.35, Math.abs(Math.sin(a))) ** 0.6, far, (h - 13) * w + 6 * (1 - w)]; },
  fore: (t, [n, e, h]) => { const a = t * TAU; return [n - 22 + Math.sin(a) * 62, e + 112 + Math.cos(a) * 46, h - 16 + 12 * Math.sin(a * 2 + 0.6)]; },
  eight: (t, [n, e, h]) => { const a = t * TAU; return [n * 0.4 + 40 + Math.sin(a) * 175, e * 0.5 + Math.sin(a * 2) * 52, h * 0.5 + 30 + 16 * Math.cos(a)]; },
  high: (t, [n, e, h]) => { const a = -t * TAU; return [n * 0.6 + 40 + Math.sin(a) * 130, e * 0.62 + Math.cos(a) * 110, Math.max(140, h + 74) + 12 * Math.sin(a * 2)]; },
  wide: (t, [n, e]) => { const a = t * TAU, r = 232; return [n * 0.25 + Math.sin(a) * r * 1.15, e * 0.28 + Math.cos(a) * (r + Math.abs(e) * 0.35), 26 + 22 * Math.sin(a * 2 + 1)]; },
  near: (t) => { const a = -t * TAU; return [Math.sin(a) * 148, Math.cos(a) * 142, 3]; },
  giant: (t, [n, e, h]) => { const a = t * TAU; return [n + 175 + Math.sin(a) * 46, e * 0.5 + Math.cos(a) * 130, Math.max(100, h * 0.5 + 82)]; },
});
// How far round the world a stream goes to each side (in radians): beyond where he can see it.
const FAR = 0.78;
/** After how many seconds those that greet him come by again. */
export const AGAIN = 180;
// How far off a great one of the length `l` and the height `h` passes.
const farOff = (h, l, R) => Math.max(l, h) * (R < 1000 ? 3.6 : 4.4), across = (far, y, l, back = 0) => [[-560, y + 125, -60 - back], [-300, y + 49, far * 0.7 - back * 0.3], [-l * 2.2, y + 9, far * 0.95], [0, y, far], [l * 2.4, y - 3, far * 0.9], [260, y + 23, far], [420, y + 100, far * 1.6], [520, y + 175, far * 2.3]];
// How a great one may come: how much nearer than that, and how much of the way down to where he looks. The first of them that is clear is taken.
const FITS = [1, 0.85, 0.7].flatMap((near) => [0.6, 0.3, 0].map((much) => [near, much]));
// How they come by, by how large one is: `places` as he sees them, the one at `goal` reached so many seconds (`at`) after he comes, and how fast there (`quick`).
const PASSES = Object.freeze({
  // The great one: out from behind his left shoulder, and broadside across the way before him.
  broad: ({ w, h, l }) => { const far = Math.min(Math.max(8, (h - 1.2) * 6), Math.max(13, l * 1.2 + 2.5, h * 2.6)) + w * 0.5, y = Math.min(3.6 + h * 0.75, Math.max(1 + far * 0.22, 6.6 - h)); return { at: 5.2, quick: Math.max(8, l * 0.95), goal: 3, places: [[-330, y + 60, -330], [-150, y + 20, -120], [-l * 2.6 - 6, y + 2, far * 0.72], [0, y, far], [l * 2.4 + 6, y + 3, far * 1.5], [150, y + 46, 130], [300, y + 125, 300], [420, y + 200, 460]] }; },
  // One of hundreds of metres: broadside too, but so far off that it takes a fifth of what he sees, and slowly. (The nearer it is, the more it looks like a toy. `R`: how far from the middle of the world the station hangs; at a small one the ships that go round it are nearer to him.)
  far: ({ w, h, l }, _, R, { near, sinks }) => { const far = farOff(h, l, R) * near + w; return { at: 5.2, quick: 17, goal: 3, places: across(far, 10 - Math.max(0, h - l) * 0.9 - far * sinks, Math.max(l, h)) }; },
  // Beside the one of them it goes `with`, at its pace, nearer to him and clear above it: what shows how large that one is.
  along: (own, [w, h, l], R, { near, sinks }) => { const far = farOff(h, l, R) * near; return { at: 5.2, quick: 17, goal: 3, places: across(far - 20 + (h > 12 ? Math.max(0, w - 12) : 0) * 1.2 - Math.max(0, h - l), Math.max(28, h > l ? 0 : Math.min(41, h * 2.8)) - Math.max(0, h - l) * 0.9 - far * sinks, Math.max(l, h), Math.max(0, h - l) * 6) }; },
  // Small ones, together: from behind on his right, under his bow, and away to the left.
  under: () => ({ at: 2.6, quick: 26, goal: 3, places: [[300, 40, -330], [120, -2, -120], [26, -6, -16], [3, -5.5, 15], [-26, -3, 52], [-120, 16, 120], [-280, 60, 180], [-460, 120, 230]] }),
  // One that is quicker than he: past him on his right and on towards the station.
  beside: ({ w }) => ({ at: 9.4, quick: 27, goal: 3, places: [[120, 60, -420], [50, 16, -170], [16 + w, 3, -36], [11 + w, 1.5, 8], [15 + w, 4, 60], [44, 30, 190], [90, 96, 360], [130, 170, 540]] }),
});
const chance = (seed) => { let s = seed >>> 0 || 1; return () => { s = Math.imul(s ^ (s >>> 15), 2246822519) ^ Math.imul(s ^ (s >>> 13), 3266489917); s >>>= 0; return s / 4294967296; }; };

const placeOf = (lng, lat) => { const a = (lng * TAU) / 360, b = (lat * TAU) / 360; return new Vector3(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)); };
/** Where the station of a world hangs in its own frame, or where one would, a little east of where one lands first: { at, turn, there }. `place`: as places.js gives it. */
export const middleOf = ({ marks = [], balls: [ball] }) => { const dock = marks.find((one) => one.dock && one.size !== "lair"), one = dock || { lng: (marks[0]?.lng || 0) + 24, lat: Math.max(-55, Math.min(55, (marks[0]?.lat || 0) + 7)) }; return { ...hangs(placeOf(one.lng, one.lat), ball.r + ball.low + overOf(dock?.size)), there: Boolean(dock) }; };

/** `travel`: as travelAt gives it (or with `rows` and `reach` of its own: made/planet/ring/sailing.js); `station`: { at, turn } (stations/near.js hangs), or where one would hang; `harbour`: whether there is a station with a harbour; `begin`, `ahead`: where he arrives, and which way he looks; `r`, `low`: the world, and how low a ship flies over it; `door`: { at, forward } in the world's frame, or null: the way through space they come and go by (its two sides are the way in and the way out), instead of out of the dark.
    Gives { ground, rows: [{ row, ship, way, from, ends: [how it comes, how it goes], wide, high, shoal: [{ late, beside, over, seed }] }], quay }: rows for lanes.js `fitted`. */
export const planOf = ({ travel, station, harbour = true, begin, ahead = null, r, low, door = null, light = false }) => {
  const its = travel.rows || PEOPLES[travel.people], reaches = travel.reach || REACH, ground = groundOf(station), { lay, read, R } = ground, came = read(begin instanceof Vector3 ? begin : new Vector3(...begin)), a = [came[0], Math.min(-150, came[1]), came[2]], rows = [];
  // (`high`: over all of them instead.)
  // (A place, kept between the heights of the ships that go round the station.)
  const to = (n, e, h, high = false) => { const far = Math.hypot(n, e), near_ = 1 - soft(SHIPS_ROUND, SHIPS_ROUND + 45, far); return lay(n, e, h + ((high ? h : Math.max(-LEVEL, Math.min(LEVEL, h))) + R / Math.cos(Math.min(1.2, far / R)) - R - h) * near_); }, near = (n, e, h) => new Vector3(n, h, e).applyQuaternion(station.turn).add(station.at), down = r + low * 0.15 - R, stop = (at, more = {}) => ({ at, ...more }), about = Math.min(1, R / 900);
  // Where they come out of the dark and go into it again: far off to the south and the north, above the bend of the world. Or through a door: straight out of it, and straight into it.
  const afar = (side, nth) => lay(side * (420 + 90 * nth) * about, (-60 + 170 * (nth % 3)) * about, 330 + 70 * nth), berthAt = (n, along = 0) => { const { h, side } = QUAY.berths[n]; return near(QUAY.n + along, QUAY.e + side, h); };
  const put = (row, stops, more = {}, ends = ["", ""]) => {
    const { ship, many = 1, shoal = 1, v, gain, gap = 0, wide: beside = 0, sway = [0, 0] } = row, [w, h, l] = reaches[ship], much = travel.much[row.goods] ?? 1, all = Math.max(much > 0 ? 1 : 0, Math.round(many * much * (light ? 0.6 : 1))), one = Math.max(1, Math.round(shoal * (light ? 0.6 : 1))); if (!all) return;
    const way = wayOf({ stops, v, gain, ...more }), room = Math.max(l, w) + sway[0] + (one > 1 ? Math.hypot(beside * Math.ceil((one - 1) / 2) * 1.15, (gap * (one - 1)) / 2) : 0), dice = chance(rows.length * 97 + ship.length * 13 + 5);
    for (let k = 0; k < all; k += 1) rows.push({ row, ship, way, ends, pin: more.pin || false, ...(row.does === "errand" ? { room: 0.3 } : {}), pad: ((one - 1) / 2) * (gap / v), from: (more.first || 0) + (way.round * k) / all + (row.does === "road" && !its.even ? (dice() - 0.5) * way.round * 0.4 / all : 0), wide: room, high: h + sway[0] * 0.7 + (one > 1 ? beside * 0.7 : 0), shoal: Array.from({ length: one }, (_, i) => ({ late: ((i - (one - 1) / 2) * gap) / v, beside: one > 1 ? (i % 2 ? 1 : -1) * Math.ceil(i / 2) * beside * (0.75 + 0.5 * dice()) : 0, over: one > 1 ? (dice() - 0.5) * beside * 1.2 : 0, seed: dice() * 9 })) });
  };
  const gate = door && { at: new Vector3(...door.at), way: new Vector3(...door.forward).normalize() }, comes = (side, nth) => (gate ? [gate.at.clone(), gate.at.clone().addScaledVector(gate.way, 40), gate.at.clone().addScaledVector(gate.way, 130)] : [afar(side, nth)]), leaves = (side, nth) => (gate ? [gate.at.clone().addScaledVector(gate.way, 150), gate.at.clone().addScaledVector(gate.way, 45), gate.at.clone()] : [afar(side, nth)]), by = gate ? "door" : "afar";
  const his = begin instanceof Vector3 ? begin.clone() : new Vector3(...begin), above = his.clone().normalize(), fore = ahead ? new Vector3(...ahead) : ground.east.clone(); fore.addScaledVector(above, -fore.dot(above)).normalize(); const right = fore.clone().cross(above), here = (x, y, z) => { const at = his.clone().addScaledVector(right, x).addScaledVector(fore, z), high = his.length() + y; return at.setLength(high); };
  // How much lower he looks than most do as they arrive.
  const sinks = ahead ? Math.max(0, -new Vector3(...ahead).dot(above) / Math.max(0.3, new Vector3(...ahead).addScaledVector(above, -new Vector3(...ahead).dot(above)).length()) - 0.24) : 0, back = station.turn.clone().invert();
  const passOf = ({ goal, at: when, quick, places }) => { const stops = places.map(([x, y, z], n) => stop(here(x, y, z), n >= goal - 1 && n <= goal + 1 ? { v: quick } : {})); return { goal, when, places, stops, way: wayOf({ stops, v: 44, gain: 9, round: AGAIN }) }; };
  const clearOf = (way, [w, h, l]) => { const q = new Vector3(); for (let n = 0; n < way.many; n += 1) { q.fromArray(way.places, n * 3).sub(station.at).applyQuaternion(back); const off = Math.hypot(q.x, q.z); for (const [far, over, , , tip] of GUARD) { const y = q.y - over - Math.sin(Math.atan2(q.z, q.x)) * far * tip; if ((off - far) ** 2 / (Math.max(w, l) + 13) ** 2 + y ** 2 / (h + 4) ** 2 < 1) return false; } } return true; };
  let calls = 0;
  for (const row of its.flies) {
    const { does, v, wait } = row;
    if (does === "call") {
      const { h, side, way } = QUAY.berths[row.berth], line = (n, e = QUAY.e + side) => to(n * way + (Math.abs(n) > 60 ? 0 : QUAY.n), e, h), nth = calls; calls += 1;
      const stops = [...[...comes(-way, nth), to(-way * 330, -150, 70 + 20 * nth)].map((at) => stop(at)), stop(line(-205, QUAY.e + side - 26)), stop(line(-120)), stop(berthAt(row.berth, -way * 24), { v: v * 0.42 }), stop(berthAt(row.berth), { wait }), stop(berthAt(row.berth, way * 24), { v: v * 0.5 }), stop(line(120)), stop(line(215, QUAY.e + side + 30)), stop(to(way * 330, 40, 90 + 20 * nth)), ...leaves(way, nth + 1).map((at) => stop(at))]; put(row, stops, {}, [by, by]);
    } else if (does === "hop") {
      const { h, side, way } = QUAY.berths[row.berth], e = QUAY.e + side; put(row, [stop(to(-way * 235, e - 90, down), { v: v * 0.6 }), stop(lay(-way * 245, e - 60, -30)), stop(to(-way * 190, e - 14, h * 0.8)), stop(to(-way * 110, e, h)), stop(berthAt(row.berth, -way * 14), { v: v * 0.35 }), stop(berthAt(row.berth), { wait }), stop(berthAt(row.berth, way * 14), { v: v * 0.45 }), stop(to(way * 120, e, h)), stop(to(way * 200, e + 20, h * 0.6)), stop(lay(way * 262, e + 70, -34)), stop(to(way * 255, e + 130, down), { v: v * 0.6 })], {}, ["ground", "ground"]);
    } else if (does === "errand") {
      // (Out of the harbour that looks east, round the station, and to the quay between two of its berths.)
      if (!harbour) continue; const y = -7.8; put(row, [stop(near(1.3, 7, y), { v: 3 }), stop(near(1.3, 26, y), { v: 9 }), stop(near(-22, 46, y)), stop(near(-52, 22, -4)), stop(near(-58, -20, 0)), stop(near(QUAY.n - 3, QUAY.e + 9, 0), { v: 4 }), stop(near(QUAY.n, QUAY.e + 3.4, 0), { wait }), stop(near(QUAY.n + 4, QUAY.e + 9, 0), { v: 5 }), stop(near(-44, -22, -9)), stop(near(-47, 14, -11)), stop(near(-24, 40, y - 2)), stop(near(-4, 40, y), { v: 10 }), stop(near(-1.3, 26, y), { v: 8 }), stop(near(-1.3, 7, y), { v: 3 })], {}, ["harbour", "harbour"]);
    } else if (does === "visit") {
      if (!harbour) continue; const y = -7.8; put(row, [stop(to(90, 330, down), { v: v * 0.6 }), stop(lay(70, 300, -34)), stop(to(24, 200, -14)), stop(near(1.4, 90, y)), stop(near(1.4, 34, y), { v: 10 }), stop(near(1.4, 7, y), { v: 3 })], {}, ["ground", "harbour"]); put({ ...row }, [stop(near(-1.4, 7, y), { v: 3 }), stop(near(-1.4, 34, y), { v: 12 }), stop(near(-1.4, 80, y)), stop(to(-40, 190, -12)), stop(lay(-110, 285, -34)), stop(to(-140, 310, down), { v: v * 0.6 })], {}, ["harbour", "ground"]);
    } else if (does === "road") {
      // (Two lanes, one each way, high over the way from him to the station or across it, from beyond one bend of the world to beyond the other: a stream of lights that never ends. `every`: how far one is behind the next.)
      const north = row.line === "north", from = north ? a[0] * 0.5 : a[1] * 0.5, steps = 30;
      for (const side of [1, -1]) { const h = north ? (side > 0 ? -1 : 9) : (side > 0 ? 84 : 98), off = north ? -118 - 26 * side : 40 + 14 * side, stops = Array.from({ length: steps }, (_, k) => { const w = from + side * ((k / (steps - 1)) * 2 - 1) * FAR * R; return stop(north ? to(w, off, h) : to(off, w, h, true)); }), round = 2 * FAR * R / v > 118 ? 240 : 120; put({ ...row, many: Math.max(1, Math.round((round * v) / row.every)) }, stops, { round }, ["far", "far"]); }
    } else if (does === "greet") {
      // (Those that come by him as he arrives, each at a second of its own: they are the first he sees. In his frame: x to his right, y up, z ahead.)
      const [w, h, l] = reaches[row.ship], great = row.pass === "far" ? row.ship : row.with; let made = null;
      // (A great one comes as low as he looks, and nearer where a ship that goes round the station would be in its way.)
      const greatWay = (key, fit) => { const [w_, h_, l_] = reaches[key]; return passOf(PASSES.far({ w: w_, h: h_, l: l_ }, null, R, fit)).way; };
      for (const fit of great ? FITS.map(([near, much]) => ({ near, sinks: much * sinks })) : [{}]) { made = passOf(PASSES[row.pass]({ w, h, l }, reaches[great], R, fit)); if (!great || clearOf(row.pass === "far" ? made.way : greatWay(great, fit), reaches[great])) break; }
      const { stops, way, goal, when, places } = made, p = new Vector3(), mid = here(...places[goal]); let best = Infinity, there = 0; for (let n = 0; n < way.many; n += 1) { const d = p.fromArray(way.places, n * 3).distanceTo(mid); if (d < best) { best = d; there = n * STEP; } }
      put({ ...row, v: 44 }, stops, { first: when - there, gain: 9, round: AGAIN, pin: true }, ["afar", "afar"]);
    } else { const loop = LOOPS[does === "giant" ? "giant" : row.loop], steps = 28, over = does === "giant" ? Math.max(0, reaches[row.ship][1] - 12) : 0; /* (One that stands upright goes higher.) */ put(row, Array.from({ length: steps }, (_, k) => { const [n, e, h] = loop(k / steps, a), far = Math.hypot(n, e), off = Math.hypot(far, 58) / Math.max(1, far); return stop(to(n * off, e * off, h + over, does === "giant" || row.loop === "high")); }), { shut: true }); }
  }
  // (The largest first: the small ones find a time between them.)
  return { ground, people: its, came: a, rows: rows.map((one, n) => [one, n]).sort(([p, n], [q, m]) => Number(q.pin) - Number(p.pin) || q.wide - p.wide || n - m).map(([one]) => one), quay: its.quay ? { key: its.quay, at: near(QUAY.n, QUAY.e, 0), turn: station.turn.clone() } : null };
};
/** Every single ship of the groups that fly (`fitted`), for lanes.js poseOf. */
export const shipsOf = (groups) => groups.flatMap(({ row, ship, way, from, ends, shoal }, group) => shoal.map((one) => ({ ...one, group, does: row.does, ship, way, from, ends, sway: row.sway, leans: row.leans || 0, v: row.v, reach: REACH[ship] })));
export { PERIOD, poseNew, poseOf, ROUNDS };
