/*! Open Historia — how the animals of other worlds walk © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Nothing of it is a film: each foot is set down, stays where it stands while the body goes on over it, and is lifted to where it is wanted next, on whatever ground there is. The bones
// (bring.js `bones`) come as they stand in the file, all of them unturned. All in the animal's own measure, it looks along +z.
import { Bone, Matrix4, Quaternion, Vector3 } from "three";
import { DESERT_GAITS, desertMoves } from "./desert.js";
import { SEA_GAITS, seaMoves } from "./sea.js";

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), at = (row) => new Vector3(...row), X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), TAU = Math.PI * 2;
/** `beat`: when each foot is lifted, of one round of steps; `stands`: how much of a round a foot stands; `step`: how far the body goes meanwhile; `lift`: how high a foot goes; `down`: how much lower a foot is set down than it hangs in the file. */
export const GAITS = Object.freeze({
  // (Three feet at a time, as insects do.)
  beetle: { beat: { L1: 0, R2: 0.04, L3: 0.08, R1: 0.5, L2: 0.54, R3: 0.58 }, stands: 0.58, step: 0.3, lift: 0.1, bob: 0.008, down: { R2: 0.021, R3: 0.023, L2: 0.023, L1: 0.007 } },
  icespider: { beat: { L1: 0, R2: 0.1, L3: 0.03, R4: 0.12, R1: 0.5, L2: 0.6, R3: 0.53, L4: 0.62 }, stands: 0.6, step: 0.40, lift: 0.16, bob: 0.018, down: { R2: 0.053, L2: 0.052, R3: 0.077, R4: 0.103, R1: 0.012, L4: 0.012 } },
  spider: { beat: { L1: 0, R2: 0.1, L3: 0.03, R4: 0.12, R1: 0.5, L2: 0.6, R3: 0.53, L4: 0.62 }, stands: 0.6, step: 0.13, lift: 0.055, bob: 0.006, down: { L3: 0.022, R4: 0.032, L4: 0.033, R3: 0.008, R2: 0.008, R1: 0.007 } },
  croc: { beat: { L2: 0, L1: 0.25, R2: 0.5, R1: 0.75 }, stands: 0.7, step: 0.12, lift: 0.035, bob: 0.004, down: { L2: 0.018, R2: 0.016, R1: 0.011 } },
  boar: { beat: { L2: 0, L1: 0.22, R2: 0.5, R1: 0.72 }, stands: 0.66, step: 0.12, lift: 0.035, bob: 0.006 },
  giant: { beat: { L1: 0, R1: 0.5 }, stands: 0.62, step: 0.09, lift: 0.03, bob: 0.01, down: { L1: 0.015, R1: 0.007 } },
  // (No animals: who goes his rounds on the lost world, open/lost/rounds.js.)
  keeper: { beat: { L1: 0, R1: 0.5 }, stands: 0.61, step: 0.34, lift: 0.08, bob: 0.012 },
  guard: { beat: { L1: 0, R1: 0.5 }, stands: 0.6, step: 0.42, lift: 0.13, bob: 0.018 },
  nurse: { beat: { L1: 0, R1: 0.5 }, stands: 0.62, step: 0.36, lift: 0.075, bob: 0.01 },
  // (Heavy ones: three feet always on the ground, or four of six.)
  titan: { beat: { L2: 0, L1: 0.25, R2: 0.5, R1: 0.75 }, stands: 0.72, step: 0.36, lift: 0.09, bob: 0.012 },
  rhino: { beat: { L2: 0, L1: 0.25, R2: 0.5, R1: 0.75 }, stands: 0.72, step: 0.30, lift: 0.07, bob: 0.01 },
  // (`trots`: fast, it goes over to that beat, two feet across from each other at a time, each on the ground for a shorter part of the round: `flies`. So its steps get longer, and not only more.)
  wolf: { beat: { L2: 0, L1: 0.22, R2: 0.5, R1: 0.72 }, trots: { L2: 0, L1: 0.47, R2: 0.5, R1: 0.97 }, flies: 0.34, stands: 0.6, step: 0.42, lift: 0.12, bob: 0.015 },
  lava: { beat: { L1: 0, R2: 0.03, L3: 0.06, R1: 0.5, L2: 0.53, R3: 0.56 }, stands: 0.62, step: 0.28, lift: 0.1, bob: 0.01, down: { L1: 0.031, R1: 0.035, R3: 0.03 } },
  fly: { beat: {}, stands: 0.6, step: 1, lift: 0, bob: 0 }, wyvern: { beat: {}, stands: 0.6, step: 1, lift: 0, bob: 0 },
  ...DESERT_GAITS, ...SEA_GAITS,
});
// Two bones that reach to a point: where the joint between them goes, on the side `to` which it stood.
const joint = (from, to, a, b, side, down) => { const way = V().subVectors(to, from), long = Math.min(Math.max(way.length(), Math.abs(a - b) * 1.04), (a + b) * 0.999); way.normalize(); const k = (a * a - b * b + long * long) / (2 * long), out = side.clone().applyQuaternion(swung.setFromUnitVectors(down, way)); return from.clone().addScaledVector(way, k).addScaledVector(out, Math.sqrt(Math.max(0, a * a - k * k))); };

// Which way a knee stands out, square to the line from hip to ankle (`down`). It turns with that line (`joint`): so a knee never turns over to the other side, however far the leg swings.
const bends = (hip, knee, ankle) => { const down = V().subVectors(ankle, hip).normalize(), out = V().subVectors(knee, hip); return { down, out: out.addScaledVector(down, -out.dot(down)).normalize() }; }, swung = new Quaternion();

/** The bones of one of them: { bones, root, pose(dt, how) }. `how`: { speed: how fast it goes, in its own measure a second, turn: how fast it turns, floor(x, z): how high the ground is there, looks: which way its head turns, flown, flaps, dives: how its wings go (wyvern, dragon), aloft: 0 on the ground to 1 in the air (dragon) }. `kind`: a name in GAITS, or a gait of its own: one like those, with does({ turn, wave, root, by }, m, s, how). `on`: what it stands on (an Object3D over it): there its feet keep their places, and there `floor` is counted. `low`: how low its body comes in its own measure (bring.js `low`). */
export const createGait = (kind, rows, { on = null, low = 0 } = {}) => {
  const gait = typeof kind === "string" ? GAITS[kind] : kind, by = {}, bones = rows.map((row) => { const bone = new Bone(); bone.name = row.name; by[row.name] = bone; bone.position.copy(at(row.at)); if (row.on >= 0) bone.position.sub(at(rows[row.on].at)); return bone; }), rest = Object.fromEntries(rows.map((row) => [row.name, { at: at(row.at), to: at(row.to), on: row.on >= 0 ? rows[row.on].name : "" }]));
  rows.forEach((row, n) => { if (row.on >= 0) bones[row.on].add(bones[n]); }); const root = bones[0], home = root.position.clone();
  const legs = Object.keys(gait.beat).map((name) => { const hip = rest[`${name}a`].at, knee = rest[`${name}b`].at, ankle = rest[`${name}c`].at, toe = rest[`${name}c`].to; return { name, hip, knee, ankle, toe, tip: toe.clone().sub(ankle).multiply(gait.sole?.[name] || V(1, 1, 1)), a: hip.distanceTo(knee), b: knee.distanceTo(ankle), ...bends(hip, knee, ankle), upper: knee.clone().sub(hip), lower: ankle.clone().sub(knee), foot: V(), high: 0, at: null, came: V(), t: null, had: false, alone: false, begun: 0, big: 1, tight: false, face: new Quaternion(), was: new Quaternion() }; });
  let round = Math.random(), time = Math.random() * 60, going = 0; const q = new Quaternion(), p = new Quaternion(), w = new Quaternion(), up = V(), held = V(), held2 = V(), held3 = V();
  const turn = (name, axis, angle, axis2 = null, angle2 = 0) => { const bone = by[name]; if (!bone) return; bone.quaternion.setFromAxisAngle(axis, angle); if (axis2) bone.quaternion.multiply(q.setFromAxisAngle(axis2, angle2)); };
  const wave = (rate, by_ = 0) => Math.sin(time * rate + by_);
  // What each does besides its feet. `m`: how much it is going, 0 to 1; `s`: where in its round of steps it is.
  const does = {
    beetle(m, s, how) { turn("thorax", Y, 0.05 * Math.sin(s) * m + (how.looks || 0) * 0.15); turn("head", Y, 0.07 * wave(0.6) + (how.looks || 0) * 0.25, X, 0.05 * wave(0.9, 1)); const snaps = Math.max(0, wave(0.5, 2)) ** 6 * 0.28; turn("jawL", Y, snaps); turn("jawR", Y, -snaps); turn("feelL", Y, 0.22 * wave(1.7), X, 0.16 * wave(2.3, 1)); turn("feelR", Y, -0.22 * wave(1.5, 2), X, 0.16 * wave(2.1)); },
    croc(m, s, how) { const bend = 0.10 * Math.sin(s) * m; root.quaternion.multiply(q.setFromAxisAngle(Y, -bend * 0.5)); turn("head", Y, bend + (how.looks || 0) * 0.35 + 0.05 * wave(0.4), X, 0.04 * wave(0.7)); turn("jaw", X, -0.42 + 0.42 * Math.max(0, wave(0.33, 1)) ** 3); ["tail1", "tail2", "tail3"].forEach((name, n) => turn(name, Y, (0.13 * m + 0.05) * Math.sin(s * (m > 0.1 ? 1 : 0) + time * 0.6 * (1 - m) - n * 0.8) * (1 + n * 0.4))); },
    boar(m, s, how) { turn("head", X, 0.05 * Math.sin(s * 2) * m + 0.09 * wave(0.5) * (1 - m) + 0.10 * (1 - m), Y, (how.looks || 0) * 0.4 + 0.06 * wave(0.37, 2)); turn("tail1", Y, 0.4 * wave(2.6)); turn("tail2", Y, 0.5 * wave(2.6, -0.9)); },
    // (A grazer: standing, it puts its head down into the grass and pulls, and now and then looks up.)
    titan(m, s, how) { const eats = (1 - m) * Math.min(1, Math.max(0, 0.5 + 1.4 * wave(0.28))), sway = Math.sin(s) * m; root.quaternion.multiply(q.setFromAxisAngle(Z, 0.022 * sway)); turn("thorax", Y, 0.03 * sway + (how.looks || 0) * 0.12 * (1 - eats), X, 0.07 * eats); turn("head", X, 0.04 * Math.sin(s * 2 + 0.6) * m + 0.36 * eats + 0.03 * eats * wave(3.4) + 0.03 * wave(0.7), Y, (how.looks || 0) * 0.4 * (1 - eats) + 0.10 * wave(0.45) * (1 - m) + 0.05 * eats * wave(1.7)); turn("tail1", Y, 0.3 * wave(1.9), X, 0.1 * wave(1.3)); },
    rhino(m, s, how) { does.titan(m, s, how); turn("tail2", Y, 0.4 * wave(1.9, -0.8)); },
    // (In its file it looks over its shoulder. Standing, it lifts its nose and listens; going, its head hangs low.)
    wolf(m, s, how) { const sniffs = (1 - m) * Math.max(0, wave(0.5)); turn("neck", X, 0.16 * m - 0.10 * sniffs + 0.03 * Math.sin(s * 2) * m, Y, -0.34 + (how.looks || 0) * 0.35 + 0.08 * wave(0.4) * (1 - m)); turn("head", X, 0.04 * m - 0.12 * sniffs + 0.03 * wave(1.1), Y, -0.36 + (how.looks || 0) * 0.4 + 0.12 * wave(0.4, 0.7) * (1 - m)); turn("tail1", X, -0.25 * m, Y, 0.10 * Math.sin(s) * m + 0.08 * wave(0.9)); turn("tail2", Y, 0.14 * wave(1.1, -0.6), X, -0.2 * m); turn("tail3", Y, 0.2 * wave(1.1, -1.3)); },
    // (It scrapes the rock with its horn when it stands.)
    lava(m, s, how) { const eats = (1 - m) * Math.min(1, Math.max(0, 0.4 + 1.5 * wave(0.25))); root.quaternion.multiply(q.setFromAxisAngle(Z, 0.02 * Math.sin(s) * m)); turn("thorax", Y, 0.04 * Math.sin(s) * m + (how.looks || 0) * 0.12, X, 0.05 * eats); turn("head", X, 0.24 * eats + 0.10 * eats * wave(1.5) + 0.03 * wave(0.8), Y, (how.looks || 0) * 0.35 * (1 - eats) + 0.08 * wave(0.5)); },
    // (In its file its wings stand up. Here they lie on the air, beat by `flown` as hard as `flaps` says, and fold back as it dives, when its claws come forward.)
    wyvern(m, s, { flown = 0, flaps = 0, dives = 0 }) {
      const beats = 0.62 * flaps * (1 - dives), a = beats * Math.sin(flown), b = beats * 0.5 * Math.sin(flown - 0.8), c = beats * 0.8 * Math.sin(flown - 1.5), sways = 0.03 * wave(1.3); root.position.y -= 0.05 * beats * Math.sin(flown - 0.5);
      for (const [side, k] of [["L", 1], ["R", -1]]) { turn(`wing${side}1`, Y, k * 0.42 * dives, Z, k * (-0.62 + a + 0.42 * dives + sways)); turn(`wing${side}2`, Y, k * 0.40 * dives, Z, k * (-0.20 + b - 0.35 * dives)); turn(`wing${side}3`, Y, k * 0.55 * dives, Z, k * (0.22 + c)); turn(`web${side}1`, Z, k * (-0.08 + 0.3 * b)); turn(`web${side}2`, Z, k * (-0.05 + 0.4 * c)); turn(`arm${side}`, X, 0.75 - 0.75 * dives + 0.05 * wave(1.1, k)); turn(`fore${side}`, X, 0.3 - 0.5 * dives); turn(`leg${side}`, X, 0.85 - 1.0 * dives + 0.05 * wave(0.9, k)); turn(`shin${side}`, X, 0.45 - 0.6 * dives); }
      turn("neck", X, -0.18 + 0.05 * wave(0.7), Y, 0.16 * wave(0.45) * (1 - dives)); turn("head", X, -0.22 - 0.2 * dives, Y, 0.22 * wave(0.45, 0.6) * (1 - dives)); turn("tail1", X, 0.25 + 0.10 * wave(1.5), Y, 0.15 * wave(0.9)); turn("tail2", X, 0.2 + 0.14 * wave(1.5, -0.9), Y, 0.2 * wave(0.9, -0.8));
    },
    icespider(m, s) { does.spider(m, s); turn("tail1", X, 0.03 * wave(0.9) + 0.04 * Math.sin(2 * s) * m, Y, 0.07 * Math.sin(s) * m); },
    spider(m, s) { root.quaternion.multiply(q.setFromAxisAngle(Z, 0.03 * Math.sin(s) * m)).multiply(q.setFromAxisAngle(X, 0.02 * wave(0.8))); },
    giant(m, s, how) {
      // (Standing, it bends down and feels through the grass with one hand, then rises and looks about.)
      const still = (1 - m) ** 2, bends = still * Math.max(0, wave(0.55)) ** 1.5, looks = still * Math.max(0, -wave(0.55)) * wave(1.1, 1) * 0.75;
      const sway = 0.09 * Math.sin(s) * m; root.position.x += 0.012 * Math.sin(s) * m; root.quaternion.multiply(q.setFromAxisAngle(Z, -sway * 0.5)); turn("chest", Y, 0.12 * Math.sin(s) * m, Z, sway * 0.3 + 0.015 * wave(0.9)); by.chest?.quaternion.multiply(q.setFromAxisAngle(X, 0.42 * bends)); turn("head", Y, 0.10 * wave(0.4) + (how.looks || 0) * 0.5 * (1 - bends) + looks, X, 0.05 * m + 0.03 * wave(0.7) + 0.12 * bends);
      for (const [side, k] of [["L", 1], ["R", -1]]) { const feels = side === "L" ? bends : 0; turn(`arm${side}`, X, k * 0.28 * Math.sin(s) * m + 0.03 * wave(0.8, k) - 0.55 * feels, Z, -k * 0.04); turn(`fore${side}`, X, -0.22 - 0.1 * m + k * 0.14 * Math.sin(s - 0.6) * m + 0.12 * feels * wave(3.1), Z, k * 0.14); turn(`hand${side}`, X, k * 0.2 * Math.sin(s - 1.1) * m + 0.05 * wave(1.1, k) + 0.25 * feels * wave(4.3)); }
      const shake = 0.04 * Math.sin(s * 2 - 0.9) * m + 0.012 * wave(1.3); turn("capL", Z, shake); turn("capR", Z, -shake); turn("capF", X, shake); turn("capB", X, -shake);
    },
    // (`cares`: it looks the one before it over, from the feet up and down again. `waits`: it stands with its head sunk and does nothing.)
    keeper(m, s, { cares: c = 0, looks = 0, waits = 0 }) {
      root.quaternion.multiply(q.setFromAxisAngle(Z, 0.02 * Math.sin(s) * m)); turn("waist", Y, 0.07 * Math.sin(s) * m, X, 0.03 * m + 0.1 * c + 0.05 * waits); turn("chest", Y, -0.13 * Math.sin(s) * m, X, 0.08 * c + 0.07 * waits); turn("head", Y, looks * 0.4 + 0.06 * c * wave(0.5), X, c * (0.12 + 0.34 * wave(0.9)) + 0.42 * waits);
      for (const [side, k] of [["L", 1], ["R", -1]]) { const up = side === "R" ? c : 0; turn(`arm${side}`, X, -k * 0.3 * Math.sin(s) * m - 0.5 * up, Z, -k * 0.05 * waits); turn(`fore${side}`, X, -0.16 * m - k * 0.12 * Math.sin(s - 0.5) * m - 0.9 * up); turn(`hand${side}`, X, 0.12 * up * wave(1.7)); }
    },
    // (Its chest swings from side to side as it goes. `cares`: it stands and looks about, slowly, from one end to the other, and at every turn its head goes on a little.)
    guard(m, s, { cares: c = 0, looks = 0 }) {
      root.position.y -= 0.02 * m; root.quaternion.multiply(q.setFromAxisAngle(Z, 0.03 * Math.sin(s) * m)); turn("waist", Y, 0.1 * Math.sin(s) * m + 0.34 * c * wave(0.55), X, 0.05 * m); turn("chest", Y, -0.16 * Math.sin(s) * m + 0.3 * c * wave(0.55, -0.35), X, -0.05 * c + 0.012 * wave(0.8)); turn("head", Y, looks * 0.4 + 0.2 * c * wave(0.55, -0.8), X, 0.05 * wave(0.7) - 0.06 * c);
      for (const [side, k] of [["L", 1], ["R", -1]]) { turn(`arm${side}`, X, -k * 0.24 * Math.sin(s) * m + 0.02 * wave(0.7, k), Z, -k * 0.03); turn(`fore${side}`, X, -0.14 * m - k * 0.1 * Math.sin(s - 0.5) * m - 0.1 * c); turn(`hand${side}`, X, 0.07 * wave(0.9, k * 1.3) - 0.1 * m); }
    },
    // (`cares`: how far it is bent over a bed, with both hands at work.)
    nurse(m, s, { cares: c = 0, looks = 0 }) {
      root.position.y -= 0.028 + 0.008 * m; turn("waist", X, 0.04 * m + 0.26 * c, Y, 0.05 * Math.sin(s) * m); turn("chest", X, 0.2 * c + 0.008 * wave(0.9), Y, -0.1 * Math.sin(s) * m + 0.05 * c * wave(0.7)); turn("head", Y, looks * 0.5 + 0.06 * wave(0.4) + 0.1 * c * wave(0.7, 1), X, 0.08 * c - 0.05 * m + 0.02 * wave(0.7, 2));
      for (const [side, k] of [["L", 1], ["R", -1]]) { turn(`arm${side}`, X, k * 0.2 * Math.sin(s) * m - 0.05 - (0.62 + 0.07 * wave(1.3, k)) * c, Z, -k * 0.1 * c); turn(`fore${side}`, X, -0.12 - 0.12 * m - (0.55 + 0.12 * wave(1.7, k * 1.4)) * c, Z, -k * 0.16 * c); turn(`hand${side}`, X, 0.06 * wave(0.8, k) + (0.25 + 0.3 * wave(2.3, k * 1.9)) * c); }
    },
    fly(m, s, how) {
      const beat = time * 62; root.quaternion.setFromAxisAngle(X, 0.10 + 0.22 * m); root.position.y += 0.014 * wave(2.3) + 0.01 * wave(5.1); turn("wingL", Z, 0.55 * Math.sin(beat), Y, 0.12); turn("wingl", Z, 0.5 * Math.sin(beat - 0.7), Y, 0.1); turn("wingR", Z, -0.55 * Math.sin(beat), Y, -0.12); turn("wingr", Z, -0.5 * Math.sin(beat - 0.7), Y, -0.1);
      turn("head", Y, 0.2 * wave(0.9) + (how.looks || 0) * 0.5, X, 0.1 * wave(1.3)); turn("nose", X, 0.12 * wave(3.1)); turn("tail1", X, 0.10 * wave(1.7) + 0.2 * m); turn("tail2", X, 0.14 * wave(1.7, -0.8) + 0.15 * m); for (const [n, name] of ["armL", "armR", "legL", "legR"].entries()) turn(name, X, 0.16 * wave(1.4, n * 1.7) + 0.3 * m); for (const [n, name] of ["foreL", "foreR", "shinL", "shinR"].entries()) turn(name, X, 0.2 * wave(1.6, n * 2.1) + 0.2 * m);
    },
  };
  const more = desertMoves({ by, rest, root, turn, wave }); Object.assign(does, more.does, seaMoves({ root, turn, wave }).does);
  // (How far from the middle its feet are: turning, they go that much of a round.)
  const reach = Math.max(0.25, legs.reduce((sum, { ankle }) => sum + Math.hypot(ankle.x, ankle.z), 0) / Math.max(1, legs.length)), most = Math.max(1, Math.floor(legs.length / 3)), base = Math.min(0, ...legs.map(({ toe }) => toe.y));
  const soles = [...legs.map((leg) => ({ bone: by[`${leg.name}c`], tip: leg.tip, leg })), ...(gait.near || []).map((name) => ({ bone: by[name], tip: rest[name].to.clone().sub(rest[name].at), leg: null }))];
  const to_ = new Matrix4(), back = new Matrix4(), hung = V(), goal = V(), from = V(), way = new Quaternion(), away = new Quaternion(), face = new Quaternion(); let sunk = 0;
  const unit = () => hung.setFromMatrixColumn(to_, 1).length();
  // Where the place for a foot will be `soon` seconds from now, in the animal's own measure as it stands now: it goes on, and it turns.
  const homeOf = (leg, speed, spins, soon, out) => { const angle = spins * soon, c = Math.cos(angle), n = Math.sin(angle), x = leg.ankle.x, z = leg.ankle.z + (gait.under?.[leg.name] || 0), go = speed * soon; out.set(x * c + z * n, leg.ankle.y - (gait.down?.[leg.name] || 0), z * c - x * n); out[gait.aside ? "x" : "z"] += go; return out; };
  // The same on the ground there, in the measure of what it stands on.
  const landed = (leg, own, floor, out) => { out.copy(own).applyMatrix4(to_); if (floor) { const rests = own.y + leg.toe.y - leg.ankle.y - low; up.copy(own).add(leg.tip).applyMatrix4(to_); out.y += floor(up.x, up.z) + rests * unit() - up.y; } return out; };
  // Each foot keeps the spot it was set down on until it is its turn to be lifted, whatever the body does meanwhile: goes, turns, or stops halfway.
  let stood = gait.stands, fast = 0; const beatOf = (name) => gait.beat[name] + (gait.trots ? (gait.trots[name] - gait.beat[name]) * fast : 0);
  const steps = (dt, { speed = 0, turn: spins = 0, floor = null, aloft = 0 }, pace, long, swings) => {
    let busy = legs.filter(({ t }) => t !== null).length; const wide = gait.step, stays = long / Math.max(1e-6, pace), lifted = Math.max(0.16, swings * (stays / stood));
    for (const leg of legs) {
      if (aloft > 0) { leg.at = null; leg.t = null; leg.high = 0; continue; }
      if (leg.at && landed(leg, homeOf(leg, 0, 0, 0, goal), null, held).distanceTo(leg.at) > unit() * Math.max(3 * wide, 0.8)) leg.at = null;
      if (!leg.at) { leg.at = landed(leg, homeOf(leg, 0, 0, 0, goal), floor, V()); leg.t = null; leg.face.copy(way); }
      const part = (round + 2 - beatOf(leg.name)) % 1;
      if (leg.t === null) {
        // (Moving, its turn comes in the round. Standing, or when it was left behind, it is set back under the body, a few at a time.)
        const off = landed(leg, homeOf(leg, 0, 0, 0, goal), null, held).setY(leg.at.y).distanceTo(leg.at) / unit(); if (pace > 0.01 ? part < swings * 0.6 && !leg.had : off > wide * 0.16 && busy < most) { leg.t = 0; leg.alone = pace <= 0.01; leg.begun = part; leg.came.copy(leg.at); leg.was.copy(leg.face); leg.big = leg.alone ? Math.min(1, 0.35 + off / wide) : 1; busy += 1; }
        else if ((off > Math.max(0.75 * long, 0.62 * wide) || (leg.tight && off > 0.3 * long)) && pace > 0.01) { leg.t = 0; leg.alone = true; leg.came.copy(leg.at); leg.was.copy(leg.face); leg.big = 1; busy += 1; }
      }
      if (part > swings) leg.had = false; leg.high = 0;
      if (leg.t !== null) {
        if (!leg.alone && pace <= 0.01) leg.alone = true;
        leg.t = leg.alone ? leg.t + dt / Math.min(0.42, Math.max(0.2, pace > 0.01 ? lifted : 0.42)) : part < swings ? Math.max(leg.t, (part - leg.begun) / (swings - leg.begun)) : 1; const t = Math.min(1, leg.t), e = t * t * (3 - 2 * t), soon = pace > 0.01 ? (0.5 * stays + (1 - t) * (leg.alone ? 0.2 : lifted)) : 0;
        landed(leg, homeOf(leg, speed, spins, soon, goal), floor, leg.at).sub(leg.came).multiplyScalar(e).add(leg.came); leg.face.slerpQuaternions(leg.was, way, e); leg.high = Math.sin(t * Math.PI) ** 2 * leg.big; if (t >= 1) { leg.t = null; leg.high = 0; leg.had = part <= swings; busy -= 1; }
      }
    }
  };
  return {
    bones, root, /** It goes to its left, not ahead. */ aside: Boolean(gait.aside), /** Where each foot is, and how far it is lifted, 0 to 1: [{ foot, high }]. */ legs, /** What touches the ground, or nearly: [{ bone, tip: from its bone, leg, or null for what is no foot }]. */ soles, get round() { return round; },
    /** It stands somewhere else now: its feet are under it there. */
    fresh() { for (const leg of legs) { leg.at = null; leg.t = null; } going = 0; sunk = 0; },
    pose(dt, how) {
      const { speed = 0, turn: spins = 0, aloft = 0 } = how, pace = Math.abs(speed) + Math.abs(spins) * reach; time += dt; going += ((pace > 0.01 ? 1 : 0) - going) * (1 - Math.exp(-5 * dt)); const { step, lift, bob } = gait, k = Math.min(1.5, Math.max(0.55, pace / (step * 1.6))); if (gait.trots) { const f = Math.min(1, Math.max(0, (pace / step - 2.4) / 4)); fast += (f * f * (3 - 2 * f) - fast) * (1 - Math.exp(-4 * dt)); } const stands = stood = gait.stands + ((gait.flies ?? 0) - gait.stands) * fast;
      // (Slow, it takes shorter steps, and fast, longer ones and more of them.)
      const long = step * k, swings = 1 - stands; round = (round + (dt * pace * stands) / long) % 1; const s = round * TAU, m = Math.min(1, going); root.position.copy(home); root.quaternion.identity(); root.position.y += bob * Math.sin(s * 2) * m + (!legs.length ? 0 : 0.003 * wave(1.4)) - sunk; (gait.does ? gait.does({ turn, wave, root, by }, m, s, how) : does[kind]?.(m, s, how));
      if (on) root.parent.updateWorldMatrix(true, false); root.updateMatrixWorld(true); const inside = root.parent ? root.parent.matrixWorld.clone().invert() : null; let low_ = -1e10;
      if (legs.length) { to_.identity(); if (inside) { to_.copy(root.parent.matrixWorld); if (on) to_.premultiply(back.copy(on.matrixWorld).invert()); } to_.decompose(held, way, held2); steps(dt, how, pace, long, swings); away.copy(way).invert(); back.copy(to_).invert(); }
      for (const leg of legs) {
        const { high } = leg; if (leg.at) goal.copy(leg.at).applyMatrix4(back); else homeOf(leg, 0, 0, 0, goal); if (leg.at) face.copy(away).multiply(leg.face); else face.identity(); leg.tight = false; goal.y += high * lift * Math.max(0.7, k);
        leg.foot.copy(leg.toe).sub(leg.ankle).applyQuaternion(face).add(goal); const up_ = by[`${leg.name}a`], low = by[`${leg.name}b`], foot = by[`${leg.name}c`], over = up_.parent; over.matrixWorld.decompose(V(), p, V()); from.setFromMatrixPosition(up_.matrixWorld); if (inside) { from.applyMatrix4(inside); inside.decompose(held2, w, held3); p.premultiply(w); }
        // (Where a foot that stands is out of its reach, the body comes down to it, and up again as soon as all of them allow it.)
        if (!high && aloft <= 0) { const most_ = (leg.a + leg.b) * 0.997, flat = Math.hypot(goal.x - from.x, goal.z - from.z), tall = from.y - goal.y; leg.tight = Math.hypot(flat, tall) > most_; low_ = Math.max(low_, tall - Math.sqrt(Math.max(0, (most_ * 0.985) ** 2 - flat * flat))); }
        const knee = joint(from, goal, leg.a, leg.b, leg.out, leg.down); w.setFromUnitVectors(up.copy(leg.upper).normalize(), V().subVectors(knee, from).normalize()); up_.quaternion.copy(p).invert().multiply(w); const mid = V().subVectors(goal, knee).normalize(), t = new Quaternion().setFromUnitVectors(up.copy(leg.lower).normalize(), mid); low.quaternion.copy(w).invert().multiply(t); foot.quaternion.copy(t).invert().multiply(face); if (high) foot.quaternion.multiply(q.setFromAxisAngle(X, 0.35 * high));
      }
      { const to = Math.min(0.3 * (home.y - base), Math.max(0, low_ > -9e9 ? sunk + low_ : 0)); sunk += (to - sunk) * (1 - Math.exp((to > sunk ? -20 : -1.5) * dt)); }
      if (!gait.does) more.ends[kind]?.(m, s, how);
    },
  };
};
