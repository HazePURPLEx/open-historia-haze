/*! Open Historia — a ship of his own design © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A trial: nothing in the game opens this yet. A design is six words: { hull, gun, engine, main, second, light }, each a key of a list below. `designShip` makes
// it out of the four ships' hulls (ships.js), `rowOf` gives what it can do, in the same shape as a row of `SHIPS` (flight.js). Every part goes with every other.
import * as THREE from "three";
import { readShips } from "../ships/pictures.js";
import { SHIPS } from "./flight.js";
import { beamOf, createShip, MAKE } from "./ships.js";
import { box, hullOf, mirrored, tube } from "./shapes.js";

// `only`: what nothing else does. (Planned with the flying, not built: docs/integration/space-age/next/flying.md.)
export const HULLS = Object.freeze({
  kestrel: { name: "Kestrel", what: "Small and quick", only: "Turns on the spot" },
  anvil: { name: "Anvil", what: "Broad, with heavy armour", only: "" },
  splinter: { name: "Splinter", what: "Four long blades", only: "" },
  bastion: { name: "Bastion", what: "A warship with a bridge", only: "Ships near it shoot faster" },
});
export const GUNS = Object.freeze({
  bolt: { name: "Fast guns", from: "kestrel", what: "Two guns that never stop", only: "" },
  slug: { name: "Big gun", from: "anvil", what: "One hard hit at a time", only: "Goes through a base's shield" },
  beam: { name: "Beam", from: "splinter", what: "Burns for as long as you hold it", only: "Cuts a whole asteroid open" },
  missile: { name: "Missiles", from: "bastion", what: "Chase what you aim at", only: "" },
});
// Each is better at one thing, and none is worse at anything. `starts`: how fast it comes up to its speed.
export const ENGINES = Object.freeze({
  drive: { name: "Main drive", what: "Up to speed in half the time", speed: 1, turn: 1, starts: 2 },
  cluster: { name: "Cluster", what: "Turns a fifth quicker", speed: 1, turn: 1.2, starts: 1 },
  burner: { name: "Long burner", what: "Flies a fifth faster", speed: 1.2, turn: 1, starts: 1 },
});
// Paint as it is before the light falls on it, and what stands for it on a button.
export const PAINTS = Object.freeze({
  white: { name: "White", paint: [0.66, 0.68, 0.7], dot: "#dfe3e6" }, grey: { name: "Grey", paint: [0.3, 0.32, 0.345], dot: "#8d959e" }, graphite: { name: "Graphite", paint: [0.075, 0.08, 0.09], dot: "#43484f" }, sand: { name: "Sand", paint: [0.46, 0.36, 0.22], dot: "#c3a878" }, gold: { name: "Gold", paint: [0.33, 0.185, 0.04], dot: "#b98a34" }, orange: { name: "Orange", paint: [0.42, 0.105, 0.018], dot: "#d0691f" },
  red: { name: "Red", paint: [0.23, 0.02, 0.016], dot: "#a92a26" }, green: { name: "Green", paint: [0.07, 0.105, 0.045], dot: "#5f7447" }, teal: { name: "Teal", paint: [0.03, 0.2, 0.21], dot: "#2b8487" }, blue: { name: "Blue", paint: [0.028, 0.066, 0.17], dot: "#2d579c" },
});
export const LIGHTS = Object.freeze({ blue: { name: "Blue", tint: [0.45, 0.72, 1], dot: "#8fc4ff" }, white: { name: "White", tint: [0.95, 0.95, 1], dot: "#f4f6ff" }, orange: { name: "Orange", tint: [1, 0.55, 0.2], dot: "#ff9d4d" }, red: { name: "Red", tint: [1, 0.22, 0.12], dot: "#ff5b43" }, green: { name: "Green", tint: [0.35, 1, 0.55], dot: "#6ff09a" } });

// What it can do. The hull says how fast it is and how it turns, the gun what it shoots, the engine what is better by a part of that.
export const rowOf = ({ hull, gun, engine }) => { const base = SHIPS[hull], more = ENGINES[engine]; return { name: base.name, what: HULLS[hull].what, gun: GUNS[gun].name, speed: base.speed * more.speed, boost: base.boost * more.speed, turn: base.turn * more.turn, starts: more.starts, long: base.long, shot: SHIPS[GUNS[gun].from].shot }; };
// What a gun does to one thing in a second, on the average.
export const harmOf = ({ kind, harm, every }) => (kind === "beam" ? harm : harm / every);

// A part made round 0, set where it belongs at a size.
const setAt = (shape, [x, y, z], size) => { shape.scale(size, size, size); shape.translate(x, y, z); return shape; };
const FIT = {
  // At each side a long gun in a housing of its own. (`sides`)
  bolt: (the, at) => {
    const k = at.size, [x, y, z] = at.sides;
    for (const side of [1, -1]) {
      const spot = [side * x, y, z], put = (shape, plate) => the.add(setAt(shape, spot, k), plate);
      put(hullOf([{ z: -0.62, w: 0.05, top: 0.05, flat: 0.6, side: 0.02 }, { z: -0.45, w: 0.085, top: 0.085, flat: 0.6, side: 0.035 }, { z: 0.35, w: 0.095, top: 0.09, flat: 0.6, side: 0.04 }, { z: 0.6, w: 0.05, top: 0.055, flat: 0.6, side: 0.02 }]), "pale");
      for (const dx of [-0.035, 0.035]) { put(tube(dx, 0, -1.25, -0.5, 0.017, 0.022, 10), "steel"); put(tube(dx, 0, -1.33, -1.17, 0.027, 0.027, 10), "dark"); }
      put(box(0, 0.095, 0, 0.07, 0.03, 0.4), "dark"); the.muzzle(side * x, y, z - 1.35 * k);
    }
  },
  // Two rails down its middle, and the coils between them. (`middle`)
  slug: (the, at) => {
    const k = at.size, put = (shape, plate) => the.add(setAt(shape, at.middle, k), plate), rail = () => hullOf([{ z: -1.75, x: 0.075, w: 0.028, top: 0.05, flat: 0.8 }, { z: -1.55, x: 0.08, w: 0.036, top: 0.075, flat: 0.8, side: 0.04 }, { z: 0.05, x: 0.1, w: 0.05, top: 0.1, flat: 0.8, side: 0.05 }]);
    put(rail(), "steel"); put(mirrored(rail()), "steel"); put(hullOf([{ z: -0.05, w: 0.17, top: 0.14, flat: 0.7, side: 0.06 }, { z: 0.2, w: 0.2, top: 0.16, flat: 0.7, side: 0.07 }, { z: 0.75, w: 0.12, top: 0.1, flat: 0.7, side: 0.04 }]), "pale");
    for (let n = 0; n < 7; n += 1) { const z = -1.4 + n * 0.21; put(box(0, 0, z, 0.24 + n * 0.012, 0.19 + n * 0.012, 0.06), "dark"); put(box(0, 0, z + 0.1, 0.075, 0.09, 0.1), "charge"); }
    the.muzzle(at.middle[0], at.middle[1], at.middle[2] - 1.8 * k);
  },
  // The Splinter's own core and rings, in a mount that holds them. (`middle`)
  beam: (the, at) => {
    const k = at.size, part = the.part(); part.group.position.set(...at.middle); part.group.scale.setScalar(k); beamOf(part);
    part.add(hullOf([{ z: -0.32, w: 0.2, top: 0.2, flat: 0.45, side: 0.083 }, { z: -0.1, w: 0.23, top: 0.23, flat: 0.45, side: 0.095 }, { z: 0.3, w: 0.21, top: 0.21, flat: 0.45, side: 0.087 }, { z: 0.6, w: 0.1, top: 0.1, flat: 0.45, side: 0.04 }]), "pale");
    the.muzzle(at.middle[0], at.middle[1], at.middle[2] - 0.98 * k);
  },
  // A box of six on each shoulder, their noses showing. (`back`)
  missile: (the, at) => {
    const k = at.size, [x, y, z] = at.back;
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
  cluster: (the, at, tint) => { for (const [x, y, z, r, long] of at.engines) { the.add(tube(x, y, z - r * 0.9, z + r * 0.5, r * 1.32, r * 1.38, 10), "dark"); for (let n = 0; n < 5; n += 1) { const a = Math.PI / 2 + (n * Math.PI * 2) / 5; the.engine(x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82, z + r * 0.35, r * 0.43, long * 1.15, tint); } } },
  // A long straight chamber behind the hull, ringed, with pipes along it.
  burner: (the, at, tint) => {
    for (const [x, y, z, r, long] of at.engines) {
      const far = r * 3.4; the.add(tube(x, y, z - r * 0.5, z + far, r * 0.86, r * 0.8, 20), "steel");
      for (let n = 0; n < 4; n += 1) { const ring = new THREE.TorusGeometry(r * 0.93, r * 0.11, 8, 28); ring.translate(x, y, z + r * (0.35 + n * 0.85)); the.add(ring, n % 2 ? "dark" : "pale"); }
      for (let n = 0; n < 4; n += 1) { const a = Math.PI / 4 + (n * Math.PI) / 2; the.add(tube(x + Math.cos(a) * r, y + Math.sin(a) * r, z - r * 0.3, z + far * 0.9, r * 0.09, r * 0.09, 6), "dark"); }
      the.engine(x, y, z + far - r * 0.35, r * 0.9, long * 1.7, tint);
    }
  },
};

const darker = (paint, by) => paint.map((v) => v * by);
export const paintsOf = ({ main, second }) => { const one = PAINTS[main].paint, two = PAINTS[second].paint; return { grey: { paint: one }, night: { paint: one }, pale: { paint: two }, edge: { paint: two }, rust: { paint: two }, dark2: { paint: darker(one, 0.55) } }; };
export const designShip = (design, how = {}) => createShip(design.hull, { ...how, paints: paintsOf(design), make: (the) => {
  const at = MAKE[design.hull](the, true); FIT[design.gun](the, at); DRIVE[design.engine](the, at, LIGHTS[design.light].tint); return at;
} });

// The ships that don't fight, in the same colours: the shapes they have on the map (public/space-age/ships.bin, the ships' own file), in these plates.
const PLATE = ["grey", "steel", "dark", "steel", "pale", "windows", "glass", "windows", "windows", "grey", "pale"];
export const createWorkShips = (file) => {
  const { ships } = readShips(file);
  return (kind, design, long) => createShip(kind, { paints: paintsOf(design), make: (the) => {
    const { places, paints, corners, solid, long: whole, middle, flames } = ships[kind], k = long / whole, byPlate = new Map();
    // (There x is ahead and z up; here ahead is -z and up is y.)
    for (let n = 0; n < solid; n += 3) { const name = PLATE[paints[corners[n]]] || "load"; if (!byPlate.has(name)) byPlate.set(name, []); for (let j = 0; j < 3; j += 1) { const p = corners[n + j] * 3; byPlate.get(name).push(-places[p + 1] * k, places[p + 2] * k, -(places[p] - middle) * k); } }
    for (const [name, points] of byPlate) { const shape = new THREE.BufferGeometry(); shape.setAttribute("position", new THREE.BufferAttribute(new Float32Array(points), 3)); shape.computeVertexNormals(); the.add(shape, name); }
    for (const [x, y, z, r] of flames) the.engine(-y * k, z * k, -(x - middle) * k - r * k * 1.4, r * k * 1.05, 0.8, LIGHTS[design.light].tint);
    the.muzzle(0, 0, -long / 2); return { long };
  } });
};
