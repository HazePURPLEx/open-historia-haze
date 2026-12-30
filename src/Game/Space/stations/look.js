/*! Open Historia — the stations he builds, seen from outside © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Made in the plates of the ships he flies (fly/ships.js), in metres, and set down so that a ship of his is as large beside one as it really is (runtime/space/shipSizes.js). Up is y, and ships come in at its front (-z).
import * as THREE from "three";
import { nextTask } from "../../../runtime/nextTask.js";
import { METRES } from "../../../runtime/space/shipSizes.js";
import { createShip } from "../fly/ships.js";
import { createRockLook } from "../hideout/outside.js";
import { box, tube } from "../fly/shapes.js";
import { dressed, modelOf, paintOf } from "./models.js";
import { byLevel, slabbed, slabsLit } from "./slabs.js";
import { lampsIn, standsSeen, wallOf } from "./stands.js";
import { PEARL, pearlPaints, pearlParts } from "./pearl.js";
import { BRONZE, bronzePaints, bronzeParts } from "./bronze.js";
import { GREEN as LIVING } from "./greenLiss.js";
import { HOLD } from "./iron.js";
import { harbourPlates } from "./rings.js";
import { MAW } from "./maw.js";
import { SUM } from "./sum.js";
import { DREAM } from "./shell.js";
import { tonesOf } from "./tones.js";
import { LANTERN, lanternPaints, lanternParts } from "./lantern.js";
import { TRENCH, trenchPaints, trenchParts } from "./trench.js";
import { TWIN, twinParts } from "./twin.js";
import { WHEEL, wheelParts } from "./wheel.js";

export const METRE = 1 / METRES;
const TAU = Math.PI * 2, WHITE = [1, 0.93, 0.8], RED = [1, 0.22, 0.16], GREEN = [0.3, 1, 0.45];
// (LIT: put in for each size by paintsFor.)
const LIT = "@LIT@", SKIN = { rough: 0.46, metal: 0.35, seams: 0.4 };
const PAINTS = {
  shell: { ...SKIN, paint: [0.46, 0.465, 0.475], plates: 0.16 }, shade: { ...SKIN, paint: [0.3, 0.315, 0.335], plates: 0.2 }, 
  // (In a harbour the lamps over it are its light: `own`.)
  deck: { paint: [0.2, 0.21, 0.22], rough: 0.5, metal: 0.4, plates: 0.34, seams: 0.6, more: LIT }, rib: { paint: [0.075, 0.09, 0.105], rough: 0.5, metal: 0.3, plates: 0.4, seams: 0.3, more: LIT }, pipe: { paint: [0.27, 0.3, 0.32], rough: 0.4, metal: 0.5, plates: 0.5, seams: 0.4, more: LIT }, mark: { paint: [0.55, 0.36, 0.08], rough: 0.6, metal: 0, plates: 0.6, seams: 0.3, more: LIT }, shaft: { paint: [0.55, 0.55, 0.53], rough: 0.5, metal: 0.1, plates: 0.5, seams: 0.2, more: LIT },
  inside: { paint: [0.32, 0.33, 0.34], rough: 0.6, metal: 0.2, plates: 0.3, seams: 0.5, more: LIT },   strip: { paint: [0.9, 0.8, 0.6], rough: 0.5, metal: 0, plates: 1, seams: 0, glows: [1.5, 1.25, 0.9] },
};

// (LIT, with the light of its own harbour; the smallest has none.)
const paintsFor = (key, tones) => {
  const at = HARBOURS[key], z = at?.z.toFixed(2), more = at ? `{ ${lampsIn({ long: at.deep, r: at.r * 0.8 }, `o - vec3(0., 0., ${z})`, "normalize(cross(dFdx(o), dFdy(o)))", tones)} own += c * lit_; }` : "own += c * .6;";
  return Object.fromEntries(Object.entries({ ...tones.paints, ...PAINTS }).map(([name, one]) => [name, { ...one, ...(one.more === LIT ? { more: (tones.paints[name]?.over || "") + more } : {}), ...tones.paints[name] }]));
};

// The smallest has no harbour: a ship lies with its nose at the port.
export const PORT = -50; const port = (the) => { the.add(tube(0, 0, PORT, PORT + 3, 1.2, 1.6, 24), "shade"); the.add(tube(0, 0, PORT - 0.3, PORT, 1.3, 1.3, 24), "strip"); the.lamp(0, 0, PORT - 0.8, 3, WHITE); };

// The harbour at the front of the axis: a mouth that ships come in by, lit all the way, and berths outside it.
// What is painted and bolted on the ring round the way in: stripes at the lip, the number of the dock over it and under it, hatches, and seams between the plates. `from`, `to`: how far out the ring goes.
const DIGITS = ["abcdef", "bc", "abged", "abgcd", "fgbc", "afgcd", "afgedc", "abc", "abcdefg", "abcdfg"], BARS = { a: [0, 1, 1, 0], b: [0.5, 0.5, 0, 1], c: [0.5, -0.5, 0, 1], d: [0, -1, 1, 0], e: [-0.5, -0.5, 0, 1], f: [-0.5, 0.5, 0, 1], g: [0, 0, 1, 0] };
const ringed = (the, geo, z, from, to, number) => {
  const face = (rows, plate, off) => the.add(geo(rows.flatMap(([a, b, c, d]) => [a, c, b, a, d, c]).flatMap(([out, way]) => [Math.cos(way) * out, Math.sin(way) * out, z - off])), plate), arc = (a, b, way, wide, lean = 0) => [[a, way], [b, way + lean], [b, way + wide + lean], [a, way + wide]], wide = to - from, many = 72, step = TAU / many;
  const lip = from + 0.12, over = from + wide * 0.24; for (const [odd, plate] of [[0, "mark"], [1, "rib"]]) face(Array.from({ length: many / 2 }, (_, n) => arc(lip, over, (n * 2 + odd) * step, step, step * 0.8)), plate, 0.05);
  // (Two dark panels for the number, and thin dark lines between the plates.)
  const low = over + wide * 0.1, high = to - wide * 0.08, half = 4.6 / to; for (const top of [0.25, 0.75]) face(Array.from({ length: 12 }, (_, n) => arc(low, high, top * TAU - half + (n * half) / 6, half / 6)), "rib", 0.06);
  face(Array.from({ length: 24 }, (_, n) => (n + 0.5) * (TAU / 24)).filter((way) => Math.abs(Math.cos(way)) * to > 5).map((way) => arc(low, to, way, 0.07 / to)), "rib", 0.05); face(Array.from({ length: 96 }, (_, n) => arc(high + 0.02, high + 0.1, (n * TAU) / 96, TAU / 96)), "rib", 0.05);
  const tall = (high - low) * 0.32, thick = tall * 0.32, mid = (low + high) / 2, text = String(number).padStart(2, "0"); for (const s of [1, -1]) [...text].forEach((digit, k) => { for (const key of DIGITS[Number(digit)]) { const [u, v, across, up] = BARS[key]; the.add(box(((k - 0.5) * tall * 2.1 + u * tall * 1.2) * -1, s * mid + v * tall, z - 0.1, across ? tall * 1.2 + thick : thick, up ? tall + thick * 0.6 : thick, 0.08), "strip"); } });
  // Hatches with a frame and two hinges, and between them small boxes with a pipe.
  for (let n = 0; n < 12; n += 1) { const way = (n + 0.5) * (TAU / 12), put = (x, y, w, h, l, plate, off) => { const one = box(x, mid + y, z - off, w, h, l); one.rotateZ(way - TAU / 4); the.add(one, plate); }, size = (high - low) * 0.62; if (Math.abs(Math.cos(way)) * mid < 6) continue; if (n % 2) { put(0, 0, size * 1.5, size, 0.16, "rib", 0.08); put(0, 0, size * 1.32, size * 0.82, 0.2, "shade", 0.14); for (const k of [-1, 1]) put(k * size * 0.4, size * 0.42, 0.34, 0.2, 0.2, "pipe", 0.24); put(0, -size * 0.18, 0.7, 0.1, 0.16, "pipe", 0.3); } else { put(-size * 0.4, 0, size * 0.6, size * 0.7, 0.5, "shade", 0.25); put(size * 0.45, size * 0.12, size * 0.5, size * 0.34, 0.34, "pipe", 0.17); put(size * 0.45, -size * 0.25, size * 0.9, 0.14, 0.14, "pipe", 0.12); } }
};
const within = (the, { z, inner, deep }) => {
  // Within, what hall.js has at the same places: a flat deck, ribs, lamps in their cases, pipes, and at the back the wall with the lift.
  const wide = inner * 0.82, low = -Math.sqrt(inner * inner - wide * wide), back = z + deep - 3, half = (y) => Math.sqrt(Math.max(0, inner * inner - y * y)); the.add(box(0, low - 0.2, z + deep / 2, wide * 2, 0.4, deep - 4), "deck");
  for (const s of [-1, 1]) { the.add(box(s * (wide - 3.2), low + 0.02, z + deep / 2, 0.22, 0.05, deep - 12), "mark"); the.add(box(s * (wide - 0.75), low + 0.05, z + deep / 2, 0.16, 0.14, deep - 5), "rib"); for (const [y, off, thick] of [[-0.18, 0.5, 0.2], [-0.13, 0.42, 0.09], [0.3, 0.5, 0.15]]) the.add(tube(s * (half(y * inner) - off), y * inner, z + 1, back, thick, thick, 10), "pipe"); }
  the.add(box(0, low + 0.03, z + 2.4, wide * 2 - 1.6, 0.05, 0.7), "mark"); const ribs = Math.round(deep / 6), step = (deep - 4) / ribs;
  for (let n = 0; n <= ribs; n += 1) { const at = z + 0.7 + n * step, hoop = new THREE.TorusGeometry(inner - 0.12, 0.34, 6, 64); hoop.translate(0, 0, at); the.add(hoop.toNonIndexed(), "rib"); if (n < ribs) for (const turn of [-1.02, -0.34, 0.34, 1.02]) { const lamp = (x, w, h, l, plate, y = inner - 0.3) => { const one = box(x, y, at + step / 2, w, h, l); one.rotateZ(turn); the.add(one, plate); }; lamp(0, 1.1, 0.3, step - 2, "rib"); for (const x of [-0.24, 0.24]) lamp(x, 0.2, 0.16, step - 2.4, "strip", inner - 0.5); } }
  for (const y of [low + 5.6, inner * 0.45]) the.add(box(0, y, back - 0.2, half(y) * 2, 0.45, 0.4), "rib"); for (const s of [-1, 1]) the.add(box(s * 5.2, (low + inner * 0.45) / 2, back - 0.2, 0.44, inner * 0.45 - low, 0.4), "rib");
  const shaft = new THREE.CylinderGeometry(2.6, 2.6, 4.2, 40).toNonIndexed(); shaft.translate(0, low + 2.1, back - 0.4); the.add(shaft, "shaft"); const lid = new THREE.CylinderGeometry(2.92, 2.92, 0.3, 40).toNonIndexed(); lid.translate(0, low + 4.35, back - 0.4); the.add(lid, "rib"); the.add(box(0, low + 1.48, back - 2.92, 3.24, 2.96, 0.3), "rib"); the.add(box(0, low + 1.3, back - 3.02, 2.5, 2.6, 0.2), "pipe"); the.add(box(0, low + 1.3, back - 3.13, 0.05, 2.6, 0.04), "rib"); the.add(box(0, low + 2.78, back - 3.1, 2.4, 0.08, 0.08), "strip");
};
const slabOf = (to, plate, shape, left = null) => { to.add(shape, `slab-${plate}`); const { material } = to.group.children.at(-1); if (!material.userData.slab) { material.userData.slab = true; slabbed(material, left); } };
const harbour = (it, z, r = 14, deep = 34, number = 1, plated = null, tones = tonesOf()) => {
  // (All of one plate is drawn as one.)
  const plates = new Map(), the = { add: (shape, plate) => { if (!plates.has(plate)) plates.set(plate, []); plates.get(plate).push(shape.index ? shape.toNonIndexed() : shape); return shape; }, studs: it.studs, lamp: it.lamp };
  const mouth = [[r, z], [r * 1.12, z + 2], [r * 1.12, z + deep], [r * 0.86, z + deep + 4]], ring = (a) => Array.from({ length: 48 }, (_, n) => [Math.cos((n / 48) * TAU) * a[0], Math.sin((n / 48) * TAU) * a[0], a[1]]);
  // (Open at the front: outside, the lip, and back along the inside.)
  const inner = r * 0.8, rows = [[r * 0.86, z + deep + 4], ...mouth.slice(0, 3).reverse(), [inner, z], [inner, z + deep - 2]], shape = [];
  for (let n = 0; n < rows.length - 1; n += 1) { const a = ring(rows[n]), b = ring(rows[n + 1]); for (let k = 0; k < 48; k += 1) { const m = (k + 1) % 48; for (const v of [a[k], b[k], a[m], b[k], b[m], a[m]]) shape.push(...v); } }
  const cut = 48 * 6 * 3 * 4, geo = (list) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(list), 3)); g.computeVertexNormals(); return g; }, out = geo(shape.slice(0, cut)), in_ = geo(shape.slice(cut)); if (!plated) the.add(out, "shell"); if (!tones.seen) the.add(in_, "inside");
  if (plated) for (const [plate, shape] of harbourPlates(r, z, deep)) slabOf(it, plate, shape, plated.left); else the.studs(out, 120, 2, (p, n) => Math.hypot(n.x, n.y) > 0.8, "shade");
  if (!tones.seen) the.add(tube(0, 0, z + deep - 3, z + deep, inner, inner, 48), "inside");
  if (tones.seen) { const it_ = { r: inner, long: deep, wide: inner * 0.82, high: inner * Math.sqrt(1 - 0.82 * 0.82) }, all = [...tones.seen(it_, wallOf(it_)).map(([plate, shape]) => [plate, shape.translate(0, -it_.high, z + deep / 2)]), ...tones.mouth(inner, r, z)]; for (const [plate, shape] of all) the.add(shape, plate); }
  else { within(the, { z, inner, deep }); ringed(the, geo, z, inner, r, number); }
  for (let n = 0; n < 16; n += 1) { const a = (n / 16) * TAU; the.lamp(Math.cos(a) * r * 1.02, Math.sin(a) * r * 1.02, z - 0.6, 3.2, tones.lamps[n % 4 ? 0 : 1]); }
  for (const [plate, shapes] of plates) { const whole = new THREE.BufferGeometry(); for (const name of ["position", "normal"]) { const all = new Float32Array(shapes.reduce((sum, one) => sum + one.attributes[name].array.length, 0)); let n = 0; for (const { attributes } of shapes) { all.set(attributes[name].array, n); n += attributes[name].array.length; } whole.setAttribute(name, new THREE.BufferAttribute(all, 3)); } it.add(whole, plate); }
};

// Its harbour takes the longest of his ships (31 m) with room round it, and the hall inside (hall.js) is as large. (x, y: how far its middle line is from the middle of the station.)
export const HARBOURS = Object.freeze({ wheel: { x: 0, y: -50, z: -74, r: 20, deep: 44 }, twin: { x: 26.4, y: 1, z: -361, r: 27, deep: 60 }, lair: { x: 0, y: -14, z: -1200, r: 108, deep: 420 } });
// All three are made after a model (models.js). `spin`: how it is turned about its axis for a harbour to be at the front; `docks`: the harbours, [how far round, x]; `streets`: where on the ring each is, as the model has it; `cut`: from how far out the ring is left out over a street he stands in (inside.js draws it there).
const RIGHT = Math.PI / 180, MADE = Object.freeze({
  outpost: { spin: 0, docks: [], streets: [0], cut: 0, long: 104, wide: 100 },
  wheel: { spin: 90, docks: [[0, 0], [180, 0]], streets: [300.5], cut: 104, long: 380, wide: 268 },
  twin: { spin: 135, docks: [[0, 26.4], [-90, -26.4], [180, 26.4], [90, -26.4]], streets: [0, 180], cut: 204, long: 760, wide: 536 },
});
export const SPUN = Object.freeze({ wheel: MADE.wheel.spin, twin: MADE.twin.spin });
// Those that are built here in plates, worked out once: their parts, and their paints.
const slabPaints = (how) => Object.fromEntries(Object.entries(slabsLit(how)).map(([name, one]) => [`slab-${name}`, one]));
// How the stations of other peoples look: { <look>: { size, parts, paints, harbour } }, as BUILT has them. `size`: the one whose street, spokes, docks and way in it has, so that all that is done in one is the same; `harbour`: its colours in there (tones.js); none reaches farther out than that size does (near.js). Which is whose is said by the row of the station (`look`, runtime/space/age/stations.js).
export const LOOKS = { pearl: { size: "wheel", parts: byLevel(pearlParts), paints: pearlPaints(), harbour: PEARL }, bronze: { size: "wheel", parts: byLevel(bronzeParts), paints: bronzePaints(), harbour: BRONZE }, trench: { size: "wheel", parts: byLevel(trenchParts), paints: trenchPaints(), harbour: TRENCH }, lantern: { size: "wheel", parts: byLevel(lanternParts), paints: lanternPaints(), harbour: LANTERN }, green: LIVING, iron: HOLD, dream: DREAM, sum: SUM, maw: MAW };
const BUILT = { wheel: { parts: byLevel(wheelParts, 4), paints: slabPaints(WHEEL) }, twin: { parts: byLevel(twinParts), paints: slabPaints(TWIN) } }, built = (key, look) => (LOOKS[look]?.size === key ? LOOKS[look] : BUILT[key]), about = (x, y, z, turn) => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(x, y, z), turn * RIGHT), stoodUp = (key) => about(1, 0, 0, -90).multiply(about(0, 0, 1, MADE[key].spin));
/** For near.js: the plates it is made of, how it is stood up, and how far round its harbours are, [degrees, x]. None for the smallest, which is a model. */
export const platesOf = (key, look = "") => built(key, look)?.parts || null, uprightOf = (key) => stoodUp(key), docksOf = (key) => MADE[key]?.docks || [];
/** Settles once the plates of all stations of `marks` (fly/marks.js) are worked out: a little at a time, so that none of them holds the game up as it is hung up. */
export const platesAhead = async (marks) => { for (const { dock, size, look } of marks) if (dock) { const parts = platesOf(size, look); while (parts?.some()) await nextTask(); await nextTask(); } };
/** How the station lies round somebody in one of its streets: x along the rim, y up to the axis, z along it. */
export const roundStreet = (key, second = false) => about(0, 0, 1, MADE[key].streets[second ? 1 : 0] - 90).multiply(stoodUp(key).invert());
const modelled = (key) => (the, { open = 0, second = false, filled = null, look = "" }) => {
  const own = built(key, look), tones = tonesOf(LOOKS[look]);
   const { docks, streets, cut, wide } = MADE[key], left = open ? [open, cut, -streets[second ? 1 : 0] * RIGHT] : null, base = the.part(), body = base.part(), rim = body.part(), levels = [[], []], harbours = []; body.group.quaternion.copy(stoodUp(key)); if (open) base.group.quaternion.copy(roundStreet(key, second));
  for (const [index, [round_, x]] of docks.entries()) { const it = base.part(), { y, z, r, deep } = HARBOURS[key]; it.group.rotation.y = round_ * RIGHT; const at = it.part(); at.group.position.set(x, y, 0); harbour(at, z, r, deep, index + 1, own ? { left } : null, tones); harbours.push(at.group); }
  // (The two rings are built in plates, wheel.js and twin.js; the smallest is the model itself.)
  if (own) for (const { level, turns, shapes, lamps } of own.parts()) { const to = (turns ? rim : body).part(); for (const [plate, shape] of shapes) slabOf(to, plate, shape, left); for (const lamp of level ? [] : lamps) to.lamp(...lamp); to.group.visible = !level; levels[level].push(to.group); }
  let gone = false; const { now, ready } = own ? { now: { parts: [] } } : modelOf(key), fill = (model) => { if (gone) return; for (const { level, turns, shape } of model.parts) { const to = turns ? rim : body; to.add(shape, "model"); const mesh = to.group.children.at(-1); mesh.visible = level === 0; levels[level].push(mesh); } if (model.skin) dressed(levels[0][0].material, model, left || undefined); filled?.(body.group); };
  if (now) fill(now); else ready.then(fill, (e) => console.warn("Station:", e));
  if (key === "outpost") port(base);
  // What stands in its harbours is fetched when somebody first comes near.
  let came = false, stands = []; const near = () => { if (came || open || !docks.length || tones.seen) return; came = true; const { z, r, deep } = HARBOURS[key], inner = r * 0.8, wide_ = inner * 0.82; standsSeen({ long: deep, wide: wide_ }, tones).then((all) => { if (gone) return; for (const group of harbours) for (const one of all) { const mesh = one.clone(); mesh.position.set(0, -Math.sqrt(inner * inner - wide_ * wide_) + 0.01, z + deep / 2 - 2.8); group.add(mesh); stands.push(mesh); } }, (e) => console.warn("Station:", e)); };
  return { wide, turning: [rim.group], seenFrom: (far) => { for (const [level, some] of levels.entries()) for (const mesh of some) mesh.visible = far === Boolean(level); for (const mesh of stands) mesh.visible = !far; if (!far) near(); }, leave: () => { gone = true; } };
};

// `turns`: how many seconds once round takes, for their full weight at the street; 0 where it stands still.
export const STATIONS = Object.freeze({ outpost: { make: modelled("outpost"), long: MADE.outpost.long, turns: 0 }, wheel: { make: modelled("wheel"), long: MADE.wheel.long, turns: 23 }, twin: { make: modelled("twin"), long: MADE.twin.long, turns: 0 } });
/** `key`: runtime/space/age/stations.js SIZES. One to look at: { group, set, shade, dispose, wide }, as createShip gives them. `set({ seconds, … })` turns its ring. `open`: somebody is in a street of it, and so far each way of him its ring is left out; `filled(group)` is called once its model is there. `look`: one of LOOKS. */
export const createStation = (key, { shades = true, open = 0, second = false, filled = null, look = "" } = {}) => {
  if (key === "lair") return createRockLook();
  const { make, long, turns } = STATIONS[key]; let made = null; const middle = new THREE.Vector3();
  const ship = createShip("station", { shades, shadow: 2048, paints: { ...paintsFor(key, tonesOf(LOOKS[look])), ...(built(key, look)?.paints || { model: paintOf(key) }) }, make: (the) => { the.muzzle(0, 0, 0); made = make(the, { open, second, filled, look }); return { long: long * METRE }; } }); ship.group.scale.setScalar(METRE);
  return { ...ship, wide: made.wide * METRE, dispose: () => { made.leave?.(); ship.dispose(); }, set: (how) => { for (const one of made.turning || []) one.rotation.z = turns ? ((how.seconds || 0) / turns) * TAU : 0; if (!open && how.eye) { ship.group.updateWorldMatrix(true, false); made.seenFrom?.(middle.setFromMatrixPosition(ship.group.matrixWorld).distanceTo(how.eye) > made.wide * METRE * 4); } ship.set({ burn: 0, ...how }); } };
};
