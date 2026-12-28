/*! Open Historia — the stations he builds, seen from outside © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Made in the plates of the ships he flies (fly/ships.js), in metres, and set down so that a ship of his is as large beside one as it really is (runtime/space/shipSizes.js). Up is y, and ships come in at its front (-z).
import * as THREE from "three";
import { METRES } from "../../../runtime/space/shipSizes.js";
import { createShip } from "../fly/ships.js";
import { box, solid, tube } from "../fly/shapes.js";
import { dressed, modelOf, paintOf } from "./models.js";

export const METRE = 1 / METRES;
const TAU = Math.PI * 2, WHITE = [1, 0.93, 0.8], RED = [1, 0.22, 0.16], GREEN = [0.3, 1, 0.45];
const SKIN = { rough: 0.46, metal: 0.35, seams: 0.4 };
const CELLS = "{ vec2 g_ = abs(fract(o.xy / vec2(1.6, 2.4)) - .5); vec2 w_ = fwidth(o.xy / vec2(1.6, 2.4)); float l_ = mix(smoothstep(.47 - max(w_.x, w_.y), .47 + max(w_.x, w_.y) * .5, max(g_.x, g_.y)), .1, smoothstep(.12, .4, max(w_.x, w_.y))); c = mix(vec3(.022, .042, .15), vec3(.34, .35, .37), l_ * .7); rough = .45; own += c * tint * abs(dot(f, sun)) * .8; }";
export const PAINTS = {
  shell: { ...SKIN, paint: [0.46, 0.465, 0.475], plates: 0.16 }, shade: { ...SKIN, paint: [0.3, 0.315, 0.335], plates: 0.2 }, frame: { ...SKIN, paint: [0.36, 0.375, 0.4], plates: 0.5, metal: 0.6 },
  foil: { paint: [0.55, 0.36, 0.12], rough: 0.34, metal: 0.85, plates: 0.4, seams: 0.3 }, cold: { paint: [0.78, 0.79, 0.8], rough: 0.5, metal: 0.05, plates: 0.3, seams: 0.5 }, cells: { paint: [0.02, 0.03, 0.08], rough: 0.2, metal: 0.3, plates: 0.1, seams: 0, more: CELLS },
  inside: { paint: [0.32, 0.33, 0.34], rough: 0.6, metal: 0.2, plates: 0.3, seams: 0.5, more: "own += c * vec3(1., .9, .72) * .75;" }, module: { paint: [0.55, 0.55, 0.54], rough: 0.55, metal: 0.1, plates: 0.35, seams: 0.45 }, dim: { paint: [0.1, 0.105, 0.115], rough: 0.6, metal: 0.4, plates: 0.4, seams: 0.4 }, strip: { paint: [0.9, 0.8, 0.6], rough: 0.5, metal: 0, plates: 1, seams: 0, glows: [1.5, 1.25, 0.9] },
};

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

// Its harbour takes the longest of his ships (31 m) with room round it, and the hall inside (hall.js) is as large. (x, y: how far its middle line is from the middle of the station.)
export const HARBOURS = Object.freeze({ wheel: { x: 0, y: -50, z: -74, r: 20, deep: 44 }, twin: { x: 26.4, y: 1, z: -361, r: 27, deep: 60 } });
// The two after a model (models.js). `spin`: how it is turned about its axis for a harbour to be at the front; `docks`: the harbours, [how far round, x]; `streets`: where on the ring each is, as the model has it; `cut`: from how far out the ring is left out over a street he stands in (inside.js draws it there).
const RIGHT = Math.PI / 180, MADE = Object.freeze({
  wheel: { spin: 90, docks: [[0, 0], [180, 0]], streets: [300.5], cut: 104, long: 380 },
  twin: { spin: 135, docks: [[0, 26.4], [-90, -26.4], [180, 26.4], [90, -26.4]], streets: [0, 180], cut: 204, long: 760 },
});
export const SPUN = Object.freeze({ wheel: MADE.wheel.spin, twin: MADE.twin.spin });
const about = (x, y, z, turn) => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(x, y, z), turn * RIGHT), stoodUp = (key) => about(1, 0, 0, -90).multiply(about(0, 0, 1, MADE[key].spin));
/** How the station lies round somebody in one of its streets: x along the rim, y up to the axis, z along it. */
export const roundStreet = (key, second = false) => about(0, 0, 1, MADE[key].streets[second ? 1 : 0] - 90).multiply(stoodUp(key).invert());
const modelled = (key) => (the, { open = 0, second = false, filled = null }) => {
  const { docks, streets, cut } = MADE[key], base = the.part(), body = base.part(), rim = body.part(), levels = [[], []]; body.group.quaternion.copy(stoodUp(key)); if (open) base.group.quaternion.copy(roundStreet(key, second));
  for (const [round_, x] of docks) { const it = base.part(), { y, z, r, deep } = HARBOURS[key]; it.group.rotation.y = round_ * RIGHT; const at = it.part(); at.group.position.set(x, y, 0); harbour(at, z, r, deep); }
  let gone = false; const { now, ready } = modelOf(key), fill = (model) => { if (gone) return; for (const { level, turns, shape } of model.parts) { const to = turns ? rim : body; to.add(shape, "model"); const mesh = to.group.children.at(-1); mesh.visible = level === 0; levels[level].push(mesh); } dressed(levels[0][0].material, model, open ? [open, cut, -streets[second ? 1 : 0] * RIGHT] : undefined); filled?.(body.group); };
  if (now) fill(now); else ready.then(fill, (e) => console.warn("Station:", e));
  return { wide: 268 * (key === "twin" ? 2 : 1), turning: [rim.group], seenFrom: (far) => { for (const [level, some] of levels.entries()) for (const mesh of some) mesh.visible = far === Boolean(level); }, leave: () => { gone = true; } };
};

// `turns`: how many seconds once round takes, for their full weight at the street; 0 where it stands still.
export const STATIONS = Object.freeze({ outpost: { make: outpost, long: 104, turns: 0 }, wheel: { make: modelled("wheel"), long: MADE.wheel.long, turns: 23 }, twin: { make: modelled("twin"), long: MADE.twin.long, turns: 0 } });
/** `key`: runtime/space/age/stations.js SIZES. One to look at: { group, set, shade, dispose, wide }, as createShip gives them. `set({ seconds, … })` turns its ring. `open`: somebody is in a street of it, and so far each way of him its ring is left out; `filled(group)` is called once its model is there. */
export const createStation = (key, { shades = true, open = 0, second = false, filled = null } = {}) => {
  const { make, long, turns } = STATIONS[key]; let made = null; const middle = new THREE.Vector3();
  // (The wings of cells face the Sun by themselves being thin: what is seen from behind is their back.)
  const ship = createShip("station", { shades, paints: { ...PAINTS, wings: PAINTS.cells, ...(MADE[key] ? { model: paintOf(key) } : {}) }, make: (the) => { the.muzzle(0, 0, 0); made = make(the, { open, second, filled }); return { long: long * METRE }; } }); ship.group.scale.setScalar(METRE);
  return { ...ship, wide: made.wide * METRE, dispose: () => { made.leave?.(); ship.dispose(); }, set: (how) => { for (const one of made.turning || []) one.rotation.z = turns ? ((how.seconds || 0) / turns) * TAU : 0; if (!open && how.eye) made.seenFrom?.(middle.setFromMatrixPosition(ship.group.matrixWorld).distanceTo(how.eye) > made.wide * METRE * 9); ship.set({ burn: 0, ...how }); } };
};
