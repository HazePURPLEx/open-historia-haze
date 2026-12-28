/*! Open Historia — the stations he builds, seen from outside © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Made in the plates of the ships he flies (fly/ships.js), in metres, and set down so that a ship of his is as large beside one as it really is (runtime/space/shipSizes.js). Up is y, and ships come in at its front (-z).
import * as THREE from "three";
import { METRES } from "../../../runtime/space/shipSizes.js";
import { createShip } from "../fly/ships.js";
import { box, tube } from "../fly/shapes.js";
import { dressed, modelOf, paintOf } from "./models.js";
import { standsSeen } from "./stands.js";

export const METRE = 1 / METRES;
const TAU = Math.PI * 2, WHITE = [1, 0.93, 0.8], RED = [1, 0.22, 0.16], GREEN = [0.3, 1, 0.45];
const LIT = "own += c * vec3(1., .94, .84) * (.95 + .35 * n.y);", SKIN = { rough: 0.46, metal: 0.35, seams: 0.4 };
export const PAINTS = {
  shell: { ...SKIN, paint: [0.46, 0.465, 0.475], plates: 0.16 }, shade: { ...SKIN, paint: [0.3, 0.315, 0.335], plates: 0.2 }, 
  // (In a harbour the lamps over it are its light: `own`.)
  deck: { paint: [0.2, 0.21, 0.22], rough: 0.5, metal: 0.4, plates: 0.34, seams: 0.6, more: LIT }, rib: { paint: [0.075, 0.09, 0.105], rough: 0.5, metal: 0.3, plates: 0.4, seams: 0.3, more: LIT }, pipe: { paint: [0.27, 0.3, 0.32], rough: 0.4, metal: 0.5, plates: 0.5, seams: 0.4, more: LIT }, mark: { paint: [0.55, 0.36, 0.08], rough: 0.6, metal: 0, plates: 0.6, seams: 0.3, more: LIT }, shaft: { paint: [0.55, 0.55, 0.53], rough: 0.5, metal: 0.1, plates: 0.5, seams: 0.2, more: LIT },
  inside: { paint: [0.32, 0.33, 0.34], rough: 0.6, metal: 0.2, plates: 0.3, seams: 0.5, more: "own += c * vec3(1., .93, .82) * 1.05;" },   strip: { paint: [0.9, 0.8, 0.6], rough: 0.5, metal: 0, plates: 1, seams: 0, glows: [1.5, 1.25, 0.9] },
};

// The smallest has no harbour: a ship lies with its nose at the port.
export const PORT = -50; const port = (the) => { the.add(tube(0, 0, PORT, PORT + 3, 1.2, 1.6, 24), "shade"); the.add(tube(0, 0, PORT - 0.3, PORT, 1.3, 1.3, 24), "strip"); the.lamp(0, 0, PORT - 0.8, 3, WHITE); };

// The harbour at the front of the axis: a mouth that ships come in by, lit all the way, and berths outside it.
const harbour = (it, z, r = 14, deep = 34) => {
  // (All of one plate is drawn as one.)
  const plates = new Map(), the = { add: (shape, plate) => { if (!plates.has(plate)) plates.set(plate, []); plates.get(plate).push(shape.index ? shape.toNonIndexed() : shape); return shape; }, studs: it.studs, lamp: it.lamp };
  const mouth = [[r, z], [r * 1.12, z + 2], [r * 1.12, z + deep], [r * 0.86, z + deep + 4]], ring = (a) => Array.from({ length: 48 }, (_, n) => [Math.cos((n / 48) * TAU) * a[0], Math.sin((n / 48) * TAU) * a[0], a[1]]);
  // (Open at the front: outside, the lip, and back along the inside.)
  const inner = r * 0.8, rows = [[r * 0.86, z + deep + 4], ...mouth.slice(0, 3).reverse(), [inner, z], [inner, z + deep - 2]], shape = [];
  for (let n = 0; n < rows.length - 1; n += 1) { const a = ring(rows[n]), b = ring(rows[n + 1]); for (let k = 0; k < 48; k += 1) { const m = (k + 1) % 48; for (const v of [a[k], b[k], a[m], b[k], b[m], a[m]]) shape.push(...v); } }
  const cut = 48 * 6 * 3 * 4, geo = (list) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(list), 3)); g.computeVertexNormals(); return g; }, out = geo(shape.slice(0, cut)), in_ = geo(shape.slice(cut)); the.add(out, "shell"); the.add(in_, "inside");
  the.studs(out, 120, 2, (p, n) => Math.hypot(n.x, n.y) > 0.8, "shade"); the.add(tube(0, 0, z + deep - 3, z + deep, inner, inner, 48), "inside");
  // Within, what hall.js has at the same places: a flat deck, ribs, lamps in their cases, pipes, and at the back the wall with the lift.
  const wide = inner * 0.82, low = -Math.sqrt(inner * inner - wide * wide), back = z + deep - 3, half = (y) => Math.sqrt(Math.max(0, inner * inner - y * y)); the.add(box(0, low - 0.2, z + deep / 2, wide * 2, 0.4, deep - 4), "deck");
  for (const s of [-1, 1]) { the.add(box(s * (wide - 3.2), low + 0.02, z + deep / 2, 0.22, 0.05, deep - 12), "mark"); the.add(box(s * (wide - 0.75), low + 0.05, z + deep / 2, 0.16, 0.14, deep - 5), "rib"); for (const [y, off, thick] of [[-0.18, 0.5, 0.2], [-0.13, 0.42, 0.09], [0.3, 0.5, 0.15]]) the.add(tube(s * (half(y * inner) - off), y * inner, z + 1, back, thick, thick, 10), "pipe"); }
  the.add(box(0, low + 0.03, z + 2.4, wide * 2 - 1.6, 0.05, 0.7), "mark"); const ribs = Math.round(deep / 6), step = (deep - 4) / ribs;
  for (let n = 0; n <= ribs; n += 1) { const at = z + 0.7 + n * step, hoop = new THREE.TorusGeometry(inner - 0.12, 0.34, 6, 64); hoop.translate(0, 0, at); the.add(hoop.toNonIndexed(), "rib"); if (n < ribs) for (const turn of [-1.02, -0.34, 0.34, 1.02]) { const lamp = (x, w, h, l, plate, y = inner - 0.3) => { const one = box(x, y, at + step / 2, w, h, l); one.rotateZ(turn); the.add(one, plate); }; lamp(0, 1.1, 0.3, step - 2, "rib"); for (const x of [-0.24, 0.24]) lamp(x, 0.2, 0.16, step - 2.4, "strip", inner - 0.5); } }
  for (const y of [low + 5.6, inner * 0.45]) the.add(box(0, y, back - 0.2, half(y) * 2, 0.45, 0.4), "rib"); for (const s of [-1, 1]) the.add(box(s * 5.2, (low + inner * 0.45) / 2, back - 0.2, 0.44, inner * 0.45 - low, 0.4), "rib");
  const shaft = new THREE.CylinderGeometry(2.6, 2.6, 4.2, 40).toNonIndexed(); shaft.translate(0, low + 2.1, back - 0.4); the.add(shaft, "shaft"); const lid = new THREE.CylinderGeometry(2.92, 2.92, 0.3, 40).toNonIndexed(); lid.translate(0, low + 4.35, back - 0.4); the.add(lid, "rib"); the.add(box(0, low + 1.48, back - 2.92, 3.24, 2.96, 0.3), "rib"); the.add(box(0, low + 1.3, back - 3.02, 2.5, 2.6, 0.2), "pipe"); the.add(box(0, low + 1.3, back - 3.13, 0.05, 2.6, 0.04), "rib"); the.add(box(0, low + 2.78, back - 3.1, 2.4, 0.08, 0.08), "strip");
  for (let n = 0; n < 16; n += 1) { const a = (n / 16) * TAU; the.lamp(Math.cos(a) * r * 1.02, Math.sin(a) * r * 1.02, z - 0.6, 3.2, n % 4 ? WHITE : GREEN); }
  for (const [plate, shapes] of plates) { const whole = new THREE.BufferGeometry(); for (const name of ["position", "normal"]) { const all = new Float32Array(shapes.reduce((sum, one) => sum + one.attributes[name].array.length, 0)); let n = 0; for (const { attributes } of shapes) { all.set(attributes[name].array, n); n += attributes[name].array.length; } whole.setAttribute(name, new THREE.BufferAttribute(all, 3)); } it.add(whole, plate); }
};

// Its harbour takes the longest of his ships (31 m) with room round it, and the hall inside (hall.js) is as large. (x, y: how far its middle line is from the middle of the station.)
export const HARBOURS = Object.freeze({ wheel: { x: 0, y: -50, z: -74, r: 20, deep: 44 }, twin: { x: 26.4, y: 1, z: -361, r: 27, deep: 60 } });
// All three are made after a model (models.js). `spin`: how it is turned about its axis for a harbour to be at the front; `docks`: the harbours, [how far round, x]; `streets`: where on the ring each is, as the model has it; `cut`: from how far out the ring is left out over a street he stands in (inside.js draws it there).
const RIGHT = Math.PI / 180, MADE = Object.freeze({
  outpost: { spin: 0, docks: [], streets: [0], cut: 0, long: 104, wide: 100 },
  wheel: { spin: 90, docks: [[0, 0], [180, 0]], streets: [300.5], cut: 104, long: 380, wide: 268 },
  twin: { spin: 135, docks: [[0, 26.4], [-90, -26.4], [180, 26.4], [90, -26.4]], streets: [0, 180], cut: 204, long: 760, wide: 536 },
});
export const SPUN = Object.freeze({ wheel: MADE.wheel.spin, twin: MADE.twin.spin });
const about = (x, y, z, turn) => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(x, y, z), turn * RIGHT), stoodUp = (key) => about(1, 0, 0, -90).multiply(about(0, 0, 1, MADE[key].spin));
/** How the station lies round somebody in one of its streets: x along the rim, y up to the axis, z along it. */
export const roundStreet = (key, second = false) => about(0, 0, 1, MADE[key].streets[second ? 1 : 0] - 90).multiply(stoodUp(key).invert());
const modelled = (key) => (the, { open = 0, second = false, filled = null }) => {
  const { docks, streets, cut, wide } = MADE[key], base = the.part(), body = base.part(), rim = body.part(), levels = [[], []], harbours = []; body.group.quaternion.copy(stoodUp(key)); if (open) base.group.quaternion.copy(roundStreet(key, second));
  for (const [round_, x] of docks) { const it = base.part(), { y, z, r, deep } = HARBOURS[key]; it.group.rotation.y = round_ * RIGHT; const at = it.part(); at.group.position.set(x, y, 0); harbour(at, z, r, deep); harbours.push(at.group); }
  let gone = false; const { now, ready } = modelOf(key), fill = (model) => { if (gone) return; for (const { level, turns, shape } of model.parts) { const to = turns ? rim : body; to.add(shape, "model"); const mesh = to.group.children.at(-1); mesh.visible = level === 0; levels[level].push(mesh); } dressed(levels[0][0].material, model, open ? [open, cut, -streets[second ? 1 : 0] * RIGHT] : undefined); filled?.(body.group); };
  if (now) fill(now); else ready.then(fill, (e) => console.warn("Station:", e));
  if (key === "outpost") port(base);
  // What stands in its harbours is fetched when somebody first comes near.
  let came = false, stands = []; const near = () => { if (came || open || !docks.length) return; came = true; const { z, r, deep } = HARBOURS[key], inner = r * 0.8, wide_ = inner * 0.82; standsSeen({ long: deep, wide: wide_ }).then((all) => { if (gone) return; for (const group of harbours) for (const one of all) { const mesh = one.clone(); mesh.position.set(0, -Math.sqrt(inner * inner - wide_ * wide_) + 0.01, z + deep / 2 - 2.8); group.add(mesh); stands.push(mesh); } }, (e) => console.warn("Station:", e)); };
  return { wide, turning: [rim.group], seenFrom: (far) => { for (const [level, some] of levels.entries()) for (const mesh of some) mesh.visible = far === Boolean(level); for (const mesh of stands) mesh.visible = !far; if (!far) near(); }, leave: () => { gone = true; } };
};

// `turns`: how many seconds once round takes, for their full weight at the street; 0 where it stands still.
export const STATIONS = Object.freeze({ outpost: { make: modelled("outpost"), long: MADE.outpost.long, turns: 0 }, wheel: { make: modelled("wheel"), long: MADE.wheel.long, turns: 23 }, twin: { make: modelled("twin"), long: MADE.twin.long, turns: 0 } });
/** `key`: runtime/space/age/stations.js SIZES. One to look at: { group, set, shade, dispose, wide }, as createShip gives them. `set({ seconds, … })` turns its ring. `open`: somebody is in a street of it, and so far each way of him its ring is left out; `filled(group)` is called once its model is there. */
export const createStation = (key, { shades = true, open = 0, second = false, filled = null } = {}) => {
  const { make, long, turns } = STATIONS[key]; let made = null; const middle = new THREE.Vector3();
  const ship = createShip("station", { shades, shadow: 2048, paints: { ...PAINTS, model: paintOf(key) }, make: (the) => { the.muzzle(0, 0, 0); made = make(the, { open, second, filled }); return { long: long * METRE }; } }); ship.group.scale.setScalar(METRE);
  return { ...ship, wide: made.wide * METRE, dispose: () => { made.leave?.(); ship.dispose(); }, set: (how) => { for (const one of made.turning || []) one.rotation.z = turns ? ((how.seconds || 0) / turns) * TAU : 0; if (!open && how.eye) made.seenFrom?.(middle.setFromMatrixPosition(ship.group.matrixWorld).distanceTo(how.eye) > made.wide * METRE * 9); ship.set({ burn: 0, ...how }); } };
};
