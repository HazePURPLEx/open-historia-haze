/*! Open Historia — the stations he builds, seen from outside © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Made in the plates of the ships he flies (fly/ships.js), in metres, and set down so that a ship of his is as large beside one as it really is (runtime/space/shipSizes.js). The axis lies along z and ships come in at its front (-z). What turns is a part of its own (`turns`).
import * as THREE from "three";
import { METRES } from "../../../runtime/space/shipSizes.js";
import { createShip } from "../fly/ships.js";
import { box, solid, tube } from "../fly/shapes.js";

export const METRE = 1 / METRES;
const TAU = Math.PI * 2, WHITE = [1, 0.93, 0.8], RED = [1, 0.22, 0.16], GREEN = [0.3, 1, 0.45];
const SKIN = { rough: 0.46, metal: 0.35, seams: 0.4 };
// Under its glass the street is lit: lawns, roofs and paths, seen small, between the ribs of the roof.
const STREET = `{ float r_ = length(o.xy), turn_ = atan(o.y, o.x) * r_, side_ = o.z; vec2 lot = vec2(turn_ / 17., side_ / 9.), id_ = floor(lot), in_2 = abs(fract(lot) - .5); float luck_ = dice(vec3(id_, 4.)), path_ = smoothstep(6.4, 5.6, abs(side_));
  vec3 lawn = mix(vec3(.045, .07, .025), vec3(.10, .12, .05), wave(vec3(turn_ * .3, side_ * .3, 2.))), roof_ = mix(vec3(.42, .40, .37), vec3(.28, .22, .17), step(.6, luck_)); vec3 s_ = mix(lawn, roof_, step(.3, luck_) * step(max(in_2.x, in_2.y), .4)); s_ = mix(s_, vec3(.36, .33, .29), path_); s_ *= .75 + .5 * wave(vec3(turn_ * .9, side_ * .9, 8.));
  float rib_ = max(smoothstep(.44, .47, abs(fract(turn_ / 8.) - .5)), smoothstep(.45, .485, abs(fract(side_ / 7.) - .5))), slant_ = pow(max(0., dot(f, v)), .6); own += s_ * vec3(1., .95, .86) * 1.5 * (1. - rib_ * .85) * slant_; c = mix(vec3(.015, .02, .026), vec3(.3, .31, .33), rib_); rough = mix(.08, .4, rib_); }`;
const CELLS = "{ vec2 g_ = abs(fract(o.xy / vec2(1.6, 2.4)) - .5); vec2 w_ = fwidth(o.xy / vec2(1.6, 2.4)); float l_ = mix(smoothstep(.47 - max(w_.x, w_.y), .47 + max(w_.x, w_.y) * .5, max(g_.x, g_.y)), .1, smoothstep(.12, .4, max(w_.x, w_.y))); c = mix(vec3(.022, .042, .15), vec3(.34, .35, .37), l_ * .7); rough = .45; own += c * tint * abs(dot(f, sun)) * .8; }";
export const PAINTS = {
  shell: { ...SKIN, paint: [0.46, 0.465, 0.475], plates: 0.16 }, shade: { ...SKIN, paint: [0.3, 0.315, 0.335], plates: 0.2 }, homes: { ...SKIN, paint: [0.37, 0.38, 0.395], plates: 0.09, lamps: 17, lamp: [1, 0.8, 0.54] }, frame: { ...SKIN, paint: [0.36, 0.375, 0.4], plates: 0.5, metal: 0.6 },
  foil: { paint: [0.55, 0.36, 0.12], rough: 0.34, metal: 0.85, plates: 0.4, seams: 0.3 }, cold: { paint: [0.78, 0.79, 0.8], rough: 0.5, metal: 0.05, plates: 0.3, seams: 0.5 }, cells: { paint: [0.02, 0.03, 0.08], rough: 0.2, metal: 0.3, plates: 0.1, seams: 0, more: CELLS },
  street: { paint: [0.1, 0.1, 0.1], rough: 0.1, metal: 0.1, plates: 0.1, seams: 0, more: STREET }, inside: { paint: [0.32, 0.33, 0.34], rough: 0.6, metal: 0.2, plates: 0.3, seams: 0.5, more: "own += c * vec3(1., .9, .72) * .75;" }, module: { paint: [0.55, 0.55, 0.54], rough: 0.55, metal: 0.1, plates: 0.35, seams: 0.45 }, dim: { paint: [0.1, 0.105, 0.115], rough: 0.6, metal: 0.4, plates: 0.4, seams: 0.4 }, strip: { paint: [0.9, 0.8, 0.6], rough: 0.5, metal: 0, plates: 1, seams: 0, glows: [1.5, 1.25, 0.9] },
};

// A piece of a wheel between two angles: `line` is its section, [[how far out, z], …].
const arc = (line, from, to, steps) => solid(Array.from({ length: steps + 1 }, (_, n) => { const a = from + ((to - from) * n) / steps; return line.map(([r, z]) => [Math.cos(a) * r, Math.sin(a) * r, z]); }));
const round = (r, z0, z1, sides = 40, r2 = r) => tube(0, 0, z0, z1, r, r2, sides).toNonIndexed();
// A long beam of four rails with braces, from one point to another along x, y or z.
const truss = (the, plate, { along = 0, from, to, at = [0, 0], wide = 3, step = wide }) => {
  const rails = [], many = Math.round((to - from) / step), spot = (t, i, j) => { const p = [0, 0, 0], [u, v] = [0, 1, 2].filter((n) => n !== along); p[along] = t; p[u] = at[0] + (i * wide) / 2; p[v] = at[1] + (j * wide) / 2; return p; }, R = wide * 0.045;
  const bar = (a, b, r) => { const way = b.map((v, n) => v - a[n]), long = Math.hypot(...way), g = new THREE.CylinderGeometry(r, r, long, 5, 1, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...way).normalize())); g.translate(...a.map((v, n) => (v + b[n]) / 2)); rails.push(g.toNonIndexed()); }, four = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (const [i, j] of four) bar(spot(from, i, j), spot(to, i, j), R * 1.5);
  for (let n = 0; n <= many; n += 1) { const t = from + n * step; four.forEach(([i, j], k) => { const [i2, j2] = four[(k + 1) % 4]; bar(spot(t, i, j), spot(t, i2, j2), R); if (n < many) bar(spot(t, n % 2 ? i : i2, n % 2 ? j : j2), spot(t + step, n % 2 ? i2 : i, n % 2 ? j2 : j), R * 0.8); }); }
  the.add(joined(rails), plate);
};
const joined = (shapes) => { let many = 0; for (const one of shapes) many += one.attributes.position.count; const pos = new Float32Array(many * 3), nor = new Float32Array(many * 3); let at = 0; for (const one of shapes) { pos.set(one.attributes.position.array, at); nor.set(one.attributes.normal.array, at); at += one.attributes.position.array.length; one.dispose(); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); return g; };
// A wing of solar cells: a mast with a blanket on either side of it, standing in x and z.
const wing = (the, x, y, z, long, wide, up = 1) => { const mast = tube(0, 0, 0, long, 0.25, 0.25, 8); mast.rotateX(up > 0 ? -Math.PI / 2 : Math.PI / 2); mast.translate(x, y, z); the.add(mast, "frame"); for (const side of [-1, 1]) { the.add(box(x + side * (wide / 4 + 0.35), y + (up * long) / 2 + up * 2, z, wide / 2, long - 4, 0.12), "wings"); } };

// The first: rooms joined end to end under one long beam, as people have lived up there since 2000. No weight.
const outpost = (the) => {
  truss(the, "frame", { along: 0, from: -52, to: 52, at: [5.5, 0], wide: 3.4, step: 3.25 });
  for (const x of [-48, -34, 34, 48]) for (const up of [1, -1]) wing(the, x, 5.5, 0, 34, 11, up);
  for (const x of [-15, 15]) for (let n = 0; n < 3; n += 1) the.add(box(x + (n - 1) * 4.2, 5.5, 13, 3.7, 0.16, 20), "cold");
  const can = (x, y, z0, z1, r = 2.2) => { const body = solid([[0.55, z0], [0.95, z0 + 0.7], [1, z0 + 0.9], [1, z1 - 0.9], [0.95, z1 - 0.7], [0.55, z1]].map(([k, z]) => Array.from({ length: 22 }, (_, n) => [x + Math.cos((n / 22) * TAU) * r * k, y + Math.sin((n / 22) * TAU) * r * k, z]))); the.add(body, "module"); the.studs(body, 46, 0.5, (p, n) => Math.abs(n.z) < 0.3, "frame"); for (const z of [z0 + 1.2, (z0 + z1) / 2, z1 - 1.2]) the.add(tube(x, y, z - 0.12, z + 0.12, r * 1.035, r * 1.035, 22), "shade"); };
  can(0, 0, -21, -9); can(0, 0, -8.6, 3); can(0, 0, 3.4, 16); can(0, 0, 16.4, 27, 2);
  for (const [z, side] of [[-11.5, 1], [-11.5, -1], [5.5, 1], [5.5, -1]]) { const it = the.part(); it.group.rotation.y = side * Math.PI / 2; it.group.position.set(side * 2.4, 0, z); const g = it, body = solid([[0.55, 0], [1, 0.8], [1, 9], [0.55, 9.8]].map(([k, zz]) => Array.from({ length: 22 }, (_, n) => [Math.cos((n / 22) * TAU) * 2.1 * k, Math.sin((n / 22) * TAU) * 2.1 * k, zz]))); g.add(body, z > 0 ? "foil" : "module"); g.studs(body, 40, 0.45, (p, n) => Math.abs(n.z) < 0.3, "frame"); }
  for (const x of [-3, 3]) for (const y of [2.4]) the.add(tube(x * 0.4, y, -6, 14, 0.18, 0.18, 6), "frame");
  // The port, and the window that looks down.
  the.add(tube(0, 0, -23, -21, 1.2, 1.4, 20), "shade"); the.add(tube(0, 0, -23.3, -23, 1.3, 1.3, 20), "strip"); the.add(tube(0, -2.9, -1.4, 1.4, 1.1, 1.1, 8), "inside");
  the.lamp(52, 5.5, 0, 2.4, GREEN); the.lamp(-52, 5.5, 0, 2.4, RED); the.lamp(0, 0, -23.8, 5, WHITE); the.lamp(0, -2.9, 0, 4, WHITE);
  return { wide: 104 };
};

// A wheel that turns, so that whoever lives in it has their weight: homes and streets inside its rim, lifts in its spokes. `r`: from the axis to the street.
const wheel = (the, { r, z = 0, wide = 26, high = 24, pieces = 12, spokes = 6, axle = 15, open = 0 }) => {
  const it = the.part(), step = TAU / pieces, gap = 1.1 / r; it.group.position.z = z;
  const shell = [[r + 7, -wide * 0.62], [r + 9, 0], [r + 7, wide * 0.62], [r + 1, wide], [r - high * 0.45, wide], [r - high * 0.62, wide * 0.94], [r - high * 0.62, -wide * 0.94], [r - high * 0.45, -wide], [r + 1, -wide]];
  const roof = [[r - high * 0.6, -wide * 0.86], [r - high * 0.88, -wide * 0.5], [r - high, 0], [r - high * 0.88, wide * 0.5], [r - high * 0.6, wide * 0.86]];
  for (let n = 0; n < pieces; n += 1) {
    // (`open`: how far each way from the lowest point it is left out, where inside.js draws the street itself.)
    if (open && Math.abs(((((n + 0.5) * step + Math.PI / 2 + Math.PI) % TAU) + TAU) % TAU - Math.PI) < open) continue;
    const from = n * step + gap, to = (n + 1) * step - gap, body = it.add(arc(shell, from, to, 10), "homes"); it.add(arc(roof, from, to, 12), "street");
    it.studs(body, 90, 1.7, (p, m) => m.x * p.x + m.y * p.y > 0.2 * r, "shade"); it.studs(body, 60, 1.5, (p, m) => m.x * p.x + m.y * p.y > 0.2 * r, "shell"); it.studs(body, 40, 1.3, (p, m) => Math.abs(m.z) > 0.9, "shade");
    // The collar where two pieces meet, and a band of paler plates along each side.
    it.add(arc(shell.map(([a, b]) => [a + (a > r - 5 ? 0.9 : -0.7), b * 1.03]), (n + 1) * step - gap * 2.1, (n + 1) * step + gap * 2.1, 2), "shell");
    for (const side of [-1, 1]) it.add(arc([[r - 6.4, side * (wide + 0.1)], [r - 6.4, side * (wide + 1)], [r - 3.6, side * (wide + 1)], [r - 3.6, side * (wide + 0.1)]], from + gap, to - gap, 10), "shell");
    it.lamp(Math.cos((n + 1) * step) * (r + 10.5), Math.sin((n + 1) * step) * (r + 10.5), 0, 7, n % 2 ? RED : WHITE);
  }
  for (let n = 0; n < spokes; n += 1) {
    const s = it.part(); s.group.rotation.z = (n * TAU) / spokes; const top = r - high * 0.9, lift = solid([[axle - 1, 3.6], [axle + 8, 3.2], [top - 10, 3.2], [top - 2, 4.6], [top + 1, 4.6]].map(([x, k]) => Array.from({ length: 10 }, (_, m) => { const a = ((m + 0.5) / 10) * TAU; return [x, Math.cos(a) * k, Math.sin(a) * k]; })));
    s.add(lift, "homes"); s.studs(lift, 90, 1.5, (p) => p.x > axle + 6 && p.x < top - 6, "shade"); for (const side of [-1, 1]) truss(s, "frame", { along: 0, from: axle, to: top - 4, at: [0, side * 6.4], wide: 2, step: 4 });
    for (let k = 1; k < 5; k += 1) s.add(box(axle + (k * (top - axle)) / 5, 0, 0, 1.6, 8.2, 14.6), "shell");
  }
  it.add(round(axle + 1.4, -9, 9, 48), "shell"); it.add(round(axle + 2.2, -6.4, -5, 48), "shade"); it.add(round(axle + 2.2, 5, 6.4, 48), "shade");
  return it;
};
// The harbour at the front of the axis: a mouth that ships come in by, lit all the way, and berths outside it.
const harbour = (the, z, r = 14, deep = 34) => {
  const mouth = [[r, z], [r * 1.12, z + 2], [r * 1.12, z + deep], [r * 0.86, z + deep + 4]], ring = (a) => Array.from({ length: 48 }, (_, n) => [Math.cos((n / 48) * TAU) * a[0], Math.sin((n / 48) * TAU) * a[0], a[1]]);
  // (Open at the front: outside, the lip, and back along the inside.)
  const inner = r * 0.8, rows = [[r * 0.86, z + deep + 4], ...mouth.slice(0, 3).reverse(), [inner, z], [inner, z + deep - 2]], shape = [];
  for (let n = 0; n < rows.length - 1; n += 1) { const a = ring(rows[n]), b = ring(rows[n + 1]); for (let k = 0; k < 48; k += 1) { const m = (k + 1) % 48; for (const v of [a[k], b[k], a[m], b[k], b[m], a[m]]) shape.push(...v); } }
  const cut = 48 * 6 * 3 * 4, geo = (list) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(list), 3)); g.computeVertexNormals(); return g; }, out = geo(shape.slice(0, cut)), in_ = geo(shape.slice(cut)); the.add(out, "shell"); the.add(in_, "inside");
  the.studs(out, 120, 2, (p, n) => Math.hypot(n.x, n.y) > 0.8, "shade"); the.add(tube(0, 0, z + deep - 3, z + deep, inner, inner, 48), "inside");
  for (let n = 0; n < 8; n += 1) { const a = ((n + 0.5) / 8) * TAU, long = box(0, inner - 0.4, z + deep / 2, 1.1, 0.4, deep - 6); long.rotateZ(a); the.add(long, "strip"); }
  for (let n = 0; n < 16; n += 1) { const a = (n / 16) * TAU; the.lamp(Math.cos(a) * r * 1.02, Math.sin(a) * r * 1.02, z - 0.6, 3.2, n % 4 ? WHITE : GREEN); } the.lamp(0, 0, z + deep - 8, 26, WHITE);
};
const spine = (the, from, to, r) => { const body = the.add(round(r, from, to, 40), "homes"); the.studs(body, 160, 2.4, (p, n) => Math.abs(n.z) < 0.5, "shade"); for (let z = from + 8; z < to - 4; z += 14) the.add(round(r * 1.07, z, z + 1.8, 40), "shell"); };
const sails = (the, z, { many = 2, long = 92, wide = 26, off = 22 } = {}) => { for (const side of [-1, 1]) { truss(the, "frame", { along: 1, from: side > 0 ? 8 : -off - long, to: side > 0 ? off + long : -8, at: [0, z], wide: 4, step: 4 }); for (let n = 0; n < many; n += 1) for (const out of [-1, 1]) for (let k = 0; k < 3; k += 1) the.add(box(out * (wide / 2 + 4), side * (off + (long / 3) * (k + 0.5)), z + n * 3, wide, long / 3 - 1.6, 0.2), "wings"); } };
const coolers = (the, z, long = 62) => { for (const side of [-1, 1]) for (let k = 0; k < 4; k += 1) the.add(box(side * (18 + (long / 4) * (k + 0.5)), 0, z, long / 4 - 1.2, 0.3, 26), "cold"); };

// Its harbour takes the longest of his ships (31 m) with room round it, and the hall inside (hall.js) is as large.
export const HARBOURS = Object.freeze({ wheel: { z: -82, r: 20, deep: 44 }, twin: { z: -170, r: 27, deep: 60 } });
const oneWheel = (the, how) => { const turning = wheel(the, { r: 125, ...how }), { z, r, deep } = HARBOURS.wheel; harbour(the, z, r, deep); spine(the, -36, 96, 11); sails(the, 84); coolers(the, 52); the.add(round(6, 96, 108, 24, 3), "shade"); the.lamp(0, 0, 110, 9, RED); return { wide: 268, turning: [turning.group] }; };
const twoWheels = (the, how) => { const { z, r, deep } = HARBOURS.twin, a = wheel(the, { r: 250, z: -48, wide: 34, high: 30, pieces: 20, spokes: 6, axle: 26, ...(how.second ? {} : how) }), b = wheel(the, { r: 250, z: 48, wide: 34, high: 30, pieces: 20, spokes: 6, axle: 26, ...(how.second ? how : {}) }); b.group.rotation.z = TAU / 12; harbour(the, z, r, deep); spine(the, -106, 250, 20); sails(the, 200, { long: 210, wide: 52, off: 34 }); sails(the, 236, { long: 210, wide: 52, off: 34 }); coolers(the, 150, 120); harbourArms(the, -96); the.lamp(0, 0, 254, 16, RED); return { wide: 540, turning: [a.group, b.group], against: true }; };
const harbourArms = (the, z) => { for (let n = 0; n < 4; n += 1) { const s = the.part(); s.group.rotation.z = (n * TAU) / 4 + TAU / 8; truss(s, "frame", { along: 0, from: 20, to: 92, at: [0, z], wide: 5, step: 6 }); s.add(box(94, 0, z, 6, 12, 20), "shell"); s.lamp(98, 0, z, 7, n % 2 ? GREEN : WHITE); } };

// `turns`: how many seconds once round takes, for their full weight at the street.
export const STATIONS = Object.freeze({ outpost: { make: outpost, long: 104, turns: 0 }, wheel: { make: oneWheel, long: 298, turns: 22.4 }, twin: { make: twoWheels, long: 620, turns: 31.7 } });
/** `key`: runtime/space/age/stations.js SIZES. One to look at: { group, set, shade, dispose, wide }, as createShip gives them. `set({ seconds, … })` turns its wheels. */
export const createStation = (key, { shades = true, open = 0, second = false } = {}) => {
  const { make, long, turns } = STATIONS[key]; let made = null;
  // (The wings of cells face the Sun by themselves being thin: what is seen from behind is their back.)
  const ship = createShip("station", { shades, paints: { ...PAINTS, wings: PAINTS.cells }, make: (the) => { the.muzzle(0, 0, 0); made = make(the, { open, second }); return { long: long * METRE }; } }), was = (made.turning || []).map((one) => one.rotation.z); ship.group.scale.setScalar(METRE);
  return { ...ship, wide: made.wide * METRE, set: (how) => { (made.turning || []).forEach((one, n) => { one.rotation.z = was[n] + ((how.seconds || 0) / turns) * TAU * (made.against && n ? -1 : 1); }); ship.set({ burn: 0, ...how }); } };
};
