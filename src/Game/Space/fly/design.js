/*! Open Historia — a ship of his own design © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A design is six words (runtime/space/age/design.js, which has the lists). `designShip` makes it out of the four ships' hulls (ships.js), `rowOf` gives what
// it can do, in the same shape as a row of `SHIPS` (flight.js). Every part goes with every other.
import * as THREE from "three";
import { designKey, engineOf, GUNS, HULLS, LIGHTS, PAINTS } from "../../../runtime/space/age/design.js";
import { SHIPS } from "./flight.js";
import { beamOf, createShip, MAKE } from "./ships.js";
import { box, hullOf, mirrored, tube } from "./shapes.js";

// What it can do. The hull says how fast it is and how it turns, the gun what it shoots, the engine what is better by a part of that
// (`starts`: how many times as soon it is up to its speed), in the numbers of this scenario's rules.
export const rowOf = ({ hull, gun, engine }, world) => { const base = SHIPS[hull], more = engineOf(world, engine); return { name: base.name, what: HULLS[hull].what, gun: GUNS[gun].name, speed: base.speed * more.speed, boost: base.boost * more.speed, turn: base.turn * more.turn, starts: more.starts, long: base.long, shot: SHIPS[GUNS[gun].from].shot }; };
// What a gun does to one thing in a second, on the average.
export const harmOf = ({ kind, harm, every }) => (kind === "beam" ? harm : harm / every);

// A part made round 0, set where it belongs at a size.
const setAt = (shape, [x, y, z], size) => { shape.scale(size, size, size); shape.translate(x, y, z); return shape; };
const FIT = {
  // At each side a long gun in a housing of its own. (`sides`)
  bolt: (the, at, paints) => {
    const k = at.size, [x, y, z] = at.sides;
    // (Those from the ends of the Kestrel's wings, once its file is here, and so with the three others.)
    if (the.has?.("kestrel")) { const big = 1.35 * k; the.found("kestrel", { only: 1, size: big, apart: x - 1.2156 * big, move: [0, y + 0.0906 * big, z - 1.35 * k + 1.0391 * big], paints }); for (const side of [1, -1]) the.muzzle(side * x, y, z - 1.35 * k); return; }
    for (const side of [1, -1]) {
      const spot = [side * x, y, z], put = (shape, plate) => the.add(setAt(shape, spot, k), plate);
      put(hullOf([{ z: -0.62, w: 0.05, top: 0.05, flat: 0.6, side: 0.02 }, { z: -0.45, w: 0.085, top: 0.085, flat: 0.6, side: 0.035 }, { z: 0.35, w: 0.095, top: 0.09, flat: 0.6, side: 0.04 }, { z: 0.6, w: 0.05, top: 0.055, flat: 0.6, side: 0.02 }]), "pale");
      for (const dx of [-0.035, 0.035]) { put(tube(dx, 0, -1.25, -0.5, 0.017, 0.022, 10), "steel"); put(tube(dx, 0, -1.33, -1.17, 0.027, 0.027, 10), "dark"); }
      put(box(0, 0.095, 0, 0.07, 0.03, 0.4), "dark"); the.muzzle(side * x, y, z - 1.35 * k);
    }
  },
  // Two rails down its middle, and the coils between them. (`middle`)
  slug: (the, at, paints) => {
    if (the.has?.("anvil")) { const k = at.size, [x, y, z] = at.middle; the.found("anvil", { only: 1, size: k, move: [x, y + 0.05 * k, z + 0.4 * k], paints }); the.muzzle(x, y, z - 1.772 * k); return; }
    const k = at.size, put = (shape, plate) => the.add(setAt(shape, at.middle, k), plate), rail = () => hullOf([{ z: -1.75, x: 0.075, w: 0.028, top: 0.05, flat: 0.8 }, { z: -1.55, x: 0.08, w: 0.036, top: 0.075, flat: 0.8, side: 0.04 }, { z: 0.05, x: 0.1, w: 0.05, top: 0.1, flat: 0.8, side: 0.05 }]);
    put(rail(), "steel"); put(mirrored(rail()), "steel"); put(hullOf([{ z: -0.05, w: 0.17, top: 0.14, flat: 0.7, side: 0.06 }, { z: 0.2, w: 0.2, top: 0.16, flat: 0.7, side: 0.07 }, { z: 0.75, w: 0.12, top: 0.1, flat: 0.7, side: 0.04 }]), "pale");
    for (let n = 0; n < 7; n += 1) { const z = -1.4 + n * 0.21; put(box(0, 0, z, 0.24 + n * 0.012, 0.19 + n * 0.012, 0.06), "dark"); put(box(0, 0, z + 0.1, 0.075, 0.09, 0.1), "charge"); }
    the.muzzle(at.middle[0], at.middle[1], at.middle[2] - 1.8 * k);
  },
  // The Splinter's own core and rings, in a mount that holds them. (`middle`)
  beam: (the, at, paints) => {
    if (the.has?.("splinter")) { const k = at.size, [x, y, z] = at.middle; the.found("splinter", { only: 1, size: k, move: at.middle, paints }); the.core(x, y, z - 0.98 * k, 0.085 * k); the.muzzle(x, y, z - 0.98 * k); return; }
    const k = at.size, part = the.part(); part.group.position.set(...at.middle); part.group.scale.setScalar(k); beamOf(part);
    part.add(hullOf([{ z: -0.32, w: 0.2, top: 0.2, flat: 0.45, side: 0.083 }, { z: -0.1, w: 0.23, top: 0.23, flat: 0.45, side: 0.095 }, { z: 0.3, w: 0.21, top: 0.21, flat: 0.45, side: 0.087 }, { z: 0.6, w: 0.1, top: 0.1, flat: 0.45, side: 0.04 }]), "pale");
    the.muzzle(at.middle[0], at.middle[1], at.middle[2] - 0.98 * k);
  },
  // A box of six on each shoulder, their noses showing. (`back`)
  missile: (the, at, paints) => {
    const k = at.size, [x, y, z] = at.back;
    if (the.has?.("bastion")) { the.found("bastion", { only: 1, size: k, apart: x - 0.1703 * k, move: [0, y - 0.215 * k, z + 0.25 * k], paints }); for (const side of [1, -1]) the.muzzle(side * x, y + 0.05 * k, z - 0.4531 * k); return; }
    for (const side of [1, -1]) {
      const spot = [side * x, y, z], put = (shape, plate) => the.add(setAt(shape, spot, k), plate);
      put(hullOf([{ z: -0.42, w: 0.135, top: 0.14, low: -0.04, flat: 0.8, side: 0.03 }, { z: 0.15, w: 0.14, top: 0.145, low: -0.04, flat: 0.8, side: 0.03 }, { z: 0.6, w: 0.07, top: 0.03, low: -0.04, flat: 0.8, side: 0.01 }]), "pale"); put(box(0, 0.147, -0.12, 0.2, 0.012, 0.42), "dark");
      put(box(0, 0.05, -0.421, 0.215, 0.145, 0.012), "dark"); for (const dx of [-0.07, 0, 0.07]) for (const dy of [0.014, 0.086]) put(tube(dx, dy, -0.475, -0.4, 0.007, 0.026, 10), "missile");
      the.muzzle(side * x, y + 0.05 * k, z - 0.55 * k);
    }
  },
};
const DRIVE = {
  drive: (the, at, tint) => { for (const [x, y, z, r, long] of at.engines) the.engine(x, y, z, r, long, tint); },
  // Five small ones round where one was.
  cluster: (the, at, tint, paints) => {
    // (Out of the file of engines, once it is here, made in metres of 6.4 to a length.)
    if (the.has?.("drives")) { for (const [x, y, z, r, long] of at.engines) { the.found("drives", { only: 1, size: r * 6.4, move: [x, y, z], paints, tint }); for (let n = 0; n < 5; n += 1) { const a = Math.PI / 2 + (n * Math.PI * 2) / 5; the.engine(x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82, z + r * 0.97, r * 0.33, long * 1.15, tint, false); } } return; }
    for (const [x, y, z, r, long] of at.engines) { the.add(tube(x, y, z - r * 0.9, z + r * 0.5, r * 1.32, r * 1.38, 10), "dark"); for (let n = 0; n < 5; n += 1) { const a = Math.PI / 2 + (n * Math.PI * 2) / 5; the.engine(x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82, z + r * 0.35, r * 0.43, long * 1.15, tint); } }
  },
  // A long straight chamber behind the hull, ringed, with pipes along it.
  burner: (the, at, tint, paints) => {
    if (the.has?.("drives")) { for (const [x, y, z, r, long] of at.engines) { the.found("drives", { only: 2, size: r * 6.4, move: [x, y - 8 * r, z], paints, tint }); the.engine(x, y, z + r * 2.7, r * 0.8, long * 1.7, tint, false); } return; }
    for (const [x, y, z, r, long] of at.engines) {
      const far = r * 3.4; the.add(tube(x, y, z - r * 0.5, z + far, r * 0.86, r * 0.8, 20), "steel");
      for (let n = 0; n < 4; n += 1) { const ring = new THREE.TorusGeometry(r * 0.93, r * 0.11, 8, 28); ring.translate(x, y, z + r * (0.35 + n * 0.85)); the.add(ring, n % 2 ? "dark" : "pale"); }
      for (let n = 0; n < 4; n += 1) { const a = Math.PI / 4 + (n * Math.PI) / 2; the.add(tube(x + Math.cos(a) * r, y + Math.sin(a) * r, z - r * 0.3, z + far * 0.9, r * 0.09, r * 0.09, 6), "dark"); }
      the.engine(x, y, z + far - r * 0.35, r * 0.9, long * 1.7, tint);
    }
  },
};

// How hot its gun is drawn when it isn't shooting: only the big gun and the beam glow. And how far its blades stand open, or they would hide any other gun.
export const hotOf = ({ gun }) => (gun === "beam" || gun === "slug" ? 0.75 : 0), openOf = ({ hull }) => (hull === "splinter" ? 0.8 : 0);
const darker = (paint, by) => paint.map((v) => v * by);
export const paintsOf = ({ main, second }) => { const one = PAINTS[main].paint, two = PAINTS[second].paint; return { grey: { paint: one }, night: { paint: one }, pale: { paint: two }, edge: { paint: two }, rust: { paint: two }, dark2: { paint: darker(one, 0.55) } }; };
// What it is made from: for createShip, and for a battle, where a great many are drawn at once (battle/designed.js).
export const designMade = (design) => ({ paints: paintsOf(design), open: openOf(design), make: (the) => {
  const { tint } = LIGHTS[design.light], paints = { main: PAINTS[design.main].paint, second: PAINTS[design.second].paint }, at = MAKE[design.hull](the, { ...design, tint, paints }); if (!at.guns) FIT[design.gun](the, at, paints); if (!at.drive) DRIVE[design.engine](the, at, tint, paints); return at;
} });
export const designShip = (design, how = {}) => { const { paints, make } = designMade(design); return createShip(design.hull, { ...how, paints, make }); };

// His design as scene.js takes a ship to fly (craftOf there). `hull`: which of the four it is built on, for how much it holds in a battle (battle/battle.js). Blades that would hide a gun of another ship never close further than they stand in the designer.
export const craftOfDesign = (design, world) => ({ key: `design-${designKey(design)}`, hull: design.hull, row: rowOf(design, world), make: () => {
  const ship = designShip(design), least = design.gun === "beam" ? 0 : openOf(design); return { ...ship, set: (how) => ship.set({ ...how, open: Math.max(least, how.open || 0) }) };
} });

// The ships that don't fight, in the same colours: the shapes they have on the map (`ships`: readShips of ships/pictures.js), in these plates.
const PLATE = ["grey", "steel", "dark", "steel", "pale", "windows", "glass", "windows", "windows", "grey", "pale"];
/** What one of them is made from, as `designMade` has it. */
export const workMade = ({ ships }, kind, design, long) => ({ paints: paintsOf(design), make: (the) => {
  const { places, paints, corners, solid, long: whole, middle, flames } = ships[kind], k = long / whole, byPlate = new Map();
  // (There x is ahead and z up; here ahead is -z and up is y.)
  for (let n = 0; n < solid; n += 3) { const name = PLATE[paints[corners[n]]] || "load"; if (!byPlate.has(name)) byPlate.set(name, []); for (let j = 0; j < 3; j += 1) { const p = corners[n + j] * 3; byPlate.get(name).push(-places[p + 1] * k, places[p + 2] * k, -(places[p] - middle) * k); } }
  for (const [name, points] of byPlate) { const shape = new THREE.BufferGeometry(); shape.setAttribute("position", new THREE.BufferAttribute(new Float32Array(points), 3)); shape.computeVertexNormals(); the.add(shape, name); }
  for (const [x, y, z, r] of flames) the.engine(-y * k, z * k, -(x - middle) * k - r * k * 1.4, r * k * 1.05, 0.8, LIGHTS[design.light].tint);
  the.muzzle(0, 0, -long / 2); return { long };
} });
export const createWorkShips = (told) => (kind, design, long) => createShip(kind, workMade(told, kind, design, long));
