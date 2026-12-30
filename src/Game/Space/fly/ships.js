/*! Open Historia — four ships to fly yourself © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A trial: nothing in the game opens these yet. Each ship is made here out of plates, in the look of the great works (works/real/kit.js), and says where its
// shots leave it. What it can do is in flight.js (`SHIPS`). `createShip(key)` gives { group, muzzles, long, set, shade, dispose }.
import * as THREE from "three";
import { screenReady } from "../zoom/madeReady.js";
import { sameDice } from "../../../runtime/space/age/galaxyShape.js";
import { ADDED, BOX, hull, lights, many, NOISE, plain, shared } from "../works/real/kit.js";
import { foundNow, putFound } from "./found.js";
import { box, hullOf, mirrored, nozzle, solid, studs, tube, wingOf } from "./shapes.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z), SHADOW = 2048;
const GREY = { paint: [0.44, 0.46, 0.49], rough: 0.42, metal: 0.5, seams: 0.42 }, PALE = { paint: [0.66, 0.68, 0.7], rough: 0.4, metal: 0.4, seams: 0.36 }, DARK = { paint: [0.1, 0.108, 0.12], rough: 0.45, metal: 0.6, seams: 0.8 }, STEEL = { paint: [0.27, 0.285, 0.31], rough: 0.3, metal: 0.75, seams: 0.6 }, NIGHT = { paint: [0.075, 0.1, 0.145], rough: 0.34, metal: 0.55, seams: 0.8 }, EDGE = { paint: [0.62, 0.7, 0.8], rough: 0.32, metal: 0.45, seams: 0.3 }, GLASS = { paint: [0.012, 0.03, 0.045], rough: 0.12, metal: 0.2, seams: 0.15 };
// The beam's own gun, as the Splinter has it: a barrel, four rods and the rings round its core.
export const beamOf = (the) => {
  the.add(tube(0, 0, -0.75, 0, 0.05, 0.09), "steel"); for (let n = 0; n < 4; n += 1) { const a = (n * Math.PI) / 2; the.add(tube(Math.cos(a) * 0.15, Math.sin(a) * 0.15, -1.35, 0.02, 0.011, 0.018, 8), "steel"); }
  for (const [z, r] of [[-1.3, 0.15], [-0.95, 0.155], [-0.6, 0.16], [-0.25, 0.165]]) { const ring = new THREE.TorusGeometry(r, 0.016, 8, 36); ring.translate(0, 0, z); the.add(ring, "steel"); }
  the.core(0, 0, -0.98, 0.12);
};
const BLUE = [0.45, 0.72, 1], WARM = [1, 0.55, 0.2];

// (`bare`: the hull alone, for a design of his own, design.js: without its guns and engines, and it says where those can go: `sides`, `middle`, `back` and `engines`.)
// Whether it can come out of its file: whole, it may come in later, but not where all of it is made at once (`the.now`, battle/models.js), nor as the hull of a design.
const filed = (the, key, bare) => (bare || the.now ? the.has?.(key) : the.found);
// The four, each out of parts it hands to `the.add(shape, plate)`. `the.studs`: small blocks over a body; `the.engine`: a mouth, its fire and its light; `the.lamp`: a small light.
export const MAKE = {
  // A quick, narrow one, its wings swept forward, a gun at the end of each.
  kestrel: (the, bare = false) => {
    // (Whole, it comes out of a file, found.js. Here are its hull for a design of his own, which wears his paint and other guns, and all of it for whoever draws a great many at once.)
    if (!bare && filed(the, "kestrel")) { the.found("kestrel"); for (const side of [1, -1]) { the.engine(side * 0.3203, 0, 1.0078, 0.08, 0.85, BLUE, false); the.muzzle(side * 1.2156, -0.0906, -1.0391); } return { long: 2.5 }; }
    // (A design of his own wears that same body, in his colours, once it is here: with the guns and the engines it was built with, or without.)
    if (bare && filed(the, "kestrel", bare)) { const guns = bare.gun === "bolt", drive = bare.engine === "drive"; the.found("kestrel", { guns, drive, paints: bare.paints, tint: bare.tint }); if (guns) for (const side of [1, -1]) the.muzzle(side * 1.2156, -0.0906, -1.0391); if (drive) for (const side of [1, -1]) the.engine(side * 0.3203, 0, 1.0078, 0.08, 0.85, bare.tint, false); return { long: 2.5, guns, drive, middle: [0, -0.15, -0.3], back: [0.32, 0.12, 0.3], size: 0.62, engines: [[0.32, 0, 0.96, 0.088, 0.85], [-0.32, 0, 0.96, 0.088, 0.85]] }; }
    const body = the.add(hullOf([{ z: -1.5, w: 0.018, top: 0.014, low: -0.02, y: -0.03 }, { z: -1.15, w: 0.085, top: 0.045, low: -0.055, y: -0.02, side: 0.012 }, { z: -0.6, w: 0.16, top: 0.1, low: -0.1, side: 0.025 }, { z: 0, w: 0.21, top: 0.15, low: -0.12, side: 0.035 }, { z: 0.62, w: 0.2, top: 0.15, low: -0.11, side: 0.035 }, { z: 0.95, w: 0.12, top: 0.09, low: -0.07 }]), "grey");
    the.add(hullOf([{ z: -0.86, w: 0.03, top: 0.02, low: -0.05, flat: 0.4, y: 0.075 }, { z: -0.6, w: 0.082, top: 0.085, low: -0.05, flat: 0.45, y: 0.09 }, { z: -0.3, w: 0.088, top: 0.095, low: -0.05, flat: 0.45, y: 0.11 }, { z: 0.02, w: 0.05, top: 0.045, low: -0.05, flat: 0.5, y: 0.135 }]), "glass");
    the.add(hullOf([{ z: -0.01, w: 0.065, top: 0.06, low: -0.05, y: 0.135 }, { z: 0.25, w: 0.07, top: 0.055, low: -0.05, y: 0.14 }, { z: 0.8, w: 0.035, top: 0.03, low: -0.05, y: 0.13 }]), "pale");
    the.studs(body, 90, 0.026, (p, n) => p.z > -0.1 && Math.abs(n.y) > 0.3, "steel");
    for (const side of [1, -1]) {
      const both = (shape) => (side > 0 ? shape : mirrored(shape)), pod = the.add(both(hullOf([{ z: -0.28, x: 0.31, w: 0.075, top: 0.07, low: -0.08, flat: 0.75, side: 0.04 }, { z: -0.1, x: 0.32, w: 0.115, top: 0.11, low: -0.11, flat: 0.62, side: 0.045 }, { z: 0.6, x: 0.32, w: 0.125, top: 0.12, low: -0.115, flat: 0.58, side: 0.05 }, { z: 1, x: 0.32, w: 0.1, top: 0.1, low: -0.1, flat: 0.55, side: 0.045 }])), "grey");
      the.add(box(side * 0.31, 0, -0.283, 0.1, 0.1, 0.012), "dark"); the.studs(pod, 70, 0.028, (p, n) => p.z > 0 && p.z < 0.95 && Math.abs(n.z) < 0.5, "steel");
      the.add(both(wingOf([{ at: [0.4, -0.01], front: 0.02, back: 0.82, thick: 0.07 }, { at: [0.8, -0.05], front: -0.22, back: 0.4, thick: 0.045 }, { at: [1.2, -0.09], front: -0.46, back: 0, thick: 0.022 }])), "grey");
      the.add(both(wingOf([{ at: [0.62, -0.005], front: -0.095, back: 0.1, thick: 0.05 }, { at: [1.19, -0.075], front: -0.455, back: -0.36, thick: 0.024 }])), "pale");
      the.add(both(wingOf([{ at: [0.34, 0.09], front: 0.5, back: 1.02, thick: 0.035 }, { at: [0.52, 0.42], front: 0.86, back: 1.14, thick: 0.014 }], [0.88, -0.47])), "pale");
      if (!bare) { the.add(tube(side * 1.215, -0.09, -0.62, 0.05, 0.026, 0.03), "dark"); the.add(tube(side * 1.215, -0.09, -1.02, -0.6, 0.011), "steel"); the.muzzle(side * 1.215, -0.09, -1.04); the.engine(side * 0.32, 0, 0.98, 0.088, 0.85, BLUE); }
      the.lamp(side * 1.22, -0.06, 0.03, 0.05, side > 0 ? [0.3, 1, 0.45] : [1, 0.25, 0.2]);
    }
    return { long: 2.5, sides: [1.215, -0.09, -0.2], middle: [0, -0.15, -0.3], back: [0.32, 0.12, 0.3], size: 0.62, engines: [[0.32, 0, 0.98, 0.088, 0.85], [-0.32, 0, 0.98, 0.088, 0.85]] };
  },
  // A heavy one: two armoured sides with a long gun between them.
  anvil: (the, bare = false) => {
    // (Out of its file as the Kestrel is.)
    const its = { long: 3.6, sides: [0.54, -0.03, -1.15], middle: [0, -0.05, -0.4], back: [0.61, 0.235, 0.35], size: 1, engines: [1, -1].flatMap((side) => [[side * 0.62, 0.02, 1.3, 0.165, 0.95], [side * 0.17, 0.02, 1.22, 0.115, 0.7]]) };
    if (filed(the, "anvil", bare)) {
      const guns = !bare || bare.gun === "slug", drive = !bare || bare.engine === "drive"; the.found("anvil", bare ? { guns, drive, paints: bare.paints, tint: bare.tint } : undefined); if (guns) the.muzzle(0, -0.05, -2.1719);
      if (drive) for (const side of [1, -1]) { the.engine(side * 0.6203, 0.0203, 1.4922, 0.134, 0.95, bare ? bare.tint : BLUE, false); the.engine(side * 0.1703, 0.0203, 1.4031, 0.096, 0.7, bare ? bare.tint : BLUE, false); }
      return { ...its, guns, drive };
    }
    const middle = the.add(hullOf([{ z: -0.5, w: 0.24, top: 0.12, low: -0.16, flat: 0.8, side: 0.05 }, { z: -0.2, w: 0.36, top: 0.27, low: -0.24, flat: 0.62, side: 0.07 }, { z: 0.75, w: 0.4, top: 0.31, low: -0.26, flat: 0.6, side: 0.08 }, { z: 1.25, w: 0.34, top: 0.22, low: -0.2, flat: 0.6, side: 0.07 }]), "grey");
    the.add(hullOf([{ z: -0.24, w: 0.15, top: 0.03, low: -0.09, flat: 0.8, y: 0.27, side: 0.02 }, { z: -0.02, w: 0.19, top: 0.12, low: -0.05, flat: 0.72, y: 0.28, side: 0.03 }, { z: 0.5, w: 0.17, top: 0.1, low: -0.05, flat: 0.7, y: 0.31, side: 0.02 }]), "pale");
    the.add(hullOf([{ z: -0.262, w: 0.11, top: 0.012, low: -0.03, flat: 0.9, y: 0.285, side: 0.004 }, { z: -0.07, w: 0.14, top: 0.1, low: -0.03, flat: 0.86, y: 0.278, side: 0.03 }]), "glass");
    the.studs(middle, 260, 0.042, (p, n) => n.y > 0.2 || n.y < -0.4, "steel");
    for (const side of [1, -1]) {
      const both = (shape) => (side > 0 ? shape : mirrored(shape)), flank = the.add(both(hullOf([{ z: -1.35, x: 0.5, w: 0.05, top: 0.05, low: -0.09, y: -0.06, side: 0.03 }, { z: -1.05, x: 0.54, w: 0.15, top: 0.13, low: -0.17, y: -0.03, side: 0.05, flat: 0.6 }, { z: -0.2, x: 0.6, w: 0.22, top: 0.22, low: -0.23, side: 0.08, flat: 0.6 }, { z: 0.95, x: 0.62, w: 0.24, top: 0.24, low: -0.23, side: 0.09, flat: 0.6 }, { z: 1.32, x: 0.6, w: 0.2, top: 0.2, low: -0.19, side: 0.08, flat: 0.6 }])), "dark2");
      // (Slabs of armour that stand off the side.)
      for (const [from, to] of [[-0.95, -0.32], [-0.27, 0.36], [0.41, 1.04]]) { const one = the.add(both(wingOf([{ at: [0.8 + 0.045 * (from + 1), 0.17], front: from + 0.05, back: to - 0.03, thick: 0.05 }, { at: [0.875 + 0.05 * (from + 1) * 0.5, 0], front: from, back: to, thick: 0.06 }, { at: [0.8 + 0.045 * (from + 1), -0.19], front: from + 0.05, back: to - 0.03, thick: 0.05 }], [1, 0])), "grey"); the.studs(one, 16, 0.03, (p, n) => n.x * side > 0.6, "steel"); }
      the.studs(flank, 170, 0.038, (p, n) => p.z > -1 && Math.abs(n.y) > 0.4, "steel");
      the.add(both(hullOf([{ z: 0.1, x: 0.61, w: 0.1, top: 0.05, low: -0.05, flat: 0.7, y: 0.235 }, { z: 0.85, x: 0.62, w: 0.1, top: 0.05, low: -0.05, flat: 0.7, y: 0.25 }])), "rust");
      // The gun's two rails, and the coils along them.
      if (!bare) the.add(both(hullOf([{ z: -2.15, x: 0.075, w: 0.028, top: 0.05, low: -0.05, flat: 0.8, y: -0.05 }, { z: -1.95, x: 0.08, w: 0.036, top: 0.075, low: -0.075, flat: 0.8, y: -0.05, side: 0.04 }, { z: -0.35, x: 0.1, w: 0.05, top: 0.1, low: -0.1, flat: 0.8, y: -0.05, side: 0.05 }])), "steel");
      if (!bare) { the.engine(side * 0.62, 0.02, 1.3, 0.165, 0.95, WARM); the.engine(side * 0.17, 0.02, 1.22, 0.115, 0.7, WARM); }
      the.lamp(side * 0.9, 0.05, 1.02, 0.07, side > 0 ? [0.3, 1, 0.45] : [1, 0.25, 0.2]);
    }
    if (bare) return its;
    for (let n = 0; n < 7; n += 1) { const z = -1.8 + n * 0.21; the.add(box(0, -0.05, z, 0.24 + n * 0.012, 0.19 + n * 0.012, 0.06), "dark"); the.add(box(0, -0.05, z + 0.1, 0.075, 0.09, 0.1), "charge"); }
    the.muzzle(0, -0.05, -2.2); return { long: 3.6 };
  },
  // Four dark blades, shut into one splinter. They open round a burning core, and the beam leaves from it.
  splinter: (the, bare = false) => {
    const opens = (open) => { for (const { group } of the.parts) { const turn = group.userData.turn; if (turn === undefined) continue; group.rotation.set(0, 0, turn); group.position.set(-Math.sin(turn), Math.cos(turn), 0).multiplyScalar(0.13 + 0.12 * open); group.position.z = 0.1 - 0.12 * open; group.rotateX(open * 0.2 - 0.04); } };
    const its = { long: 3.8, opens, sides: [0.42, 0, -0.05], middle: [0, 0, -0.1], back: [0.43, -0.05, 0.05], size: 0.9, engines: [[0.25, 0, 0.42, 0.062, 0.8], [0, 0.25, 0.42, 0.062, 0.8], [-0.25, 0, 0.42, 0.062, 0.8], [0, -0.25, 0.42, 0.062, 0.8], [0, 0, 0.78, 0.115, 1.1]] };
    // (Out of its file as the Kestrel is: one blade is in there, two lengths above it.)
    if (filed(the, "splinter", bare)) {
      const guns = !bare || bare.gun === "beam", drive = !bare || bare.engine === "drive", paints = bare ? bare.paints : null; the.found("splinter", { guns, drive, paints, tint: bare ? bare.tint : null });
      if (guns) { the.core(0, 0, -0.98, 0.085); the.muzzle(0, 0, -0.98); }
      if (drive) { for (let n = 0; n < 4; n += 1) { const a = (n * Math.PI) / 2; the.engine(Math.cos(a) * 0.25, Math.sin(a) * 0.25, 0.4094, 0.064, 0.8, bare ? bare.tint : BLUE, false); } the.engine(0, 0, 0.7734, 0.115, 1.1, bare ? bare.tint : BLUE, false); }
      for (let n = 0; n < 4; n += 1) { const blade = the.part(); blade.found("splinter", { only: 3, move: [0, -2, 0], paints }); blade.group.userData.turn = Math.PI / 4 + (n * Math.PI) / 2; }
      return { ...its, guns, drive };
    }
    const LONG = 2.6, half = (t) => 0.012 + 0.3 * (t < 0.84 ? (t / 0.84) ** 0.9 : 1 - ((t - 0.84) / 0.16) * 0.45), thick = (t) => 0.012 + 0.1 * Math.sin(Math.min(1, t * 1.25) * 1.57) * (t > 0.86 ? 1 - ((t - 0.86) / 0.14) * 0.6 : 1);
    for (let n = 0; n < 4; n += 1) {
      // (Each in a frame of its own: its foot, where it turns, is at 0; it reaches forward from there; its back looks up.)
      const blade = the.part(), rows = [], up = [], down = [], steps = 50;
      for (let k = 0; k <= steps; k += 1) { const t = k / steps, w = half(t), h = thick(t), z = -LONG * (1 - t); rows.push([[w, 0, z], [w * 0.46, h, z], [-w * 0.46, h, z], [-w, 0, z], [-w * 0.7, -h * 0.3, z], [w * 0.7, -h * 0.3, z]]); up.push([w, 0.004, z]); down.push([-w, 0.004, z]); }
      const body = blade.add(solid(rows), "night"); blade.studs(body, 60, 0.03, (p, m) => m.y < -0.5 && p.z > -2.2, "steel"); blade.studs(body, 26, 0.035, (p, m) => m.y > 0.8 && p.z > -1.6, "night");
      for (const line of [up, down]) blade.add(solid(line.map(([x, y, z], k) => { const r = 0.009 + 0.012 * (k / steps); return [[x + r, y, z], [x, y + r, z], [x - r, y, z], [x, y - r, z]]; })), "edge");
      blade.lamp(0, 0.03, -LONG + 0.03, 0.05, [1, 0.35, 0.2]); blade.group.userData.turn = Math.PI / 4 + (n * Math.PI) / 2;
    }
    const stern = the.add(hullOf([{ z: -0.05, w: 0.13, top: 0.13, flat: 0.45, side: 0.055 }, { z: 0.12, w: 0.19, top: 0.19, flat: 0.45, side: 0.08 }, { z: 0.6, w: 0.15, top: 0.15, flat: 0.45, side: 0.062 }, { z: 0.8, w: 0.11, top: 0.11, flat: 0.45, side: 0.045 }]), "night"); the.studs(stern, 130, 0.026, (p) => p.z > 0.02 && p.z < 0.78, "steel");
    // (Four short blades behind, which stay as they are, standing round its engine.)
    for (let n = 0; n < 4; n += 1) {
      const tail = the.part(), rows = [], edges = [[], []]; for (let k = 0; k <= 24; k += 1) { const t = k / 24, w = half(t) * 0.86, h = thick(t) * 0.8, z = 1.05 * (1 - t), y = 0.115 + 0.12 * (1 - t) ** 1.4; rows.push([[w, y, z], [w * 0.46, y + h, z], [-w * 0.46, y + h, z], [-w, y, z], [-w * 0.7, y - h * 0.3, z], [w * 0.7, y - h * 0.3, z]]); edges[0].push([w, y, z]); edges[1].push([-w, y, z]); }
      tail.add(solid(rows), "night"); for (const line of edges) tail.add(solid(line.map(([x, y, z], k) => { const r = 0.008 + 0.01 * (k / 24); return [[x + r, y, z], [x, y + r, z], [x - r, y, z], [x, y - r, z]]; })), "edge"); tail.group.rotation.z = Math.PI / 4 + (n * Math.PI) / 2; tail.group.position.z = 0.03;
    }
    if (bare) return its;
    beamOf(the); for (let n = 0; n < 4; n += 1) { const a = (n * Math.PI) / 2; the.engine(Math.cos(a) * 0.25, Math.sin(a) * 0.25, 0.42, 0.062, 0.8, WARM); } the.engine(0, 0, 0.78, 0.115, 1.1, WARM);
    the.muzzle(0, 0, -0.98); return { long: 3.8, opens };
  },
  // A small grey warship: a long hull with a trench down each side, turrets on its deck and missiles behind them.
  bastion: (the, bare = false) => {
    const its = { long: 4.8, sides: [0.5, 0.045, -0.15], middle: [0, 0.2, -0.75], back: [0.17, 0.215, -0.25], size: 1.05, engines: [[0.24, 0, 2.02, 0.12, 0.8], [-0.24, 0, 2.02, 0.12, 0.8], [0, 0, 2.05, 0.15, 1]] };
    // (Out of its file as the Kestrel is.)
    if (filed(the, "bastion", bare)) {
      const guns = !bare || bare.gun === "missile", drive = !bare || bare.engine === "drive"; the.found("bastion", bare ? { guns, drive, paints: bare.paints, tint: bare.tint } : undefined); if (guns) for (const side of [1, -1]) the.muzzle(side * 0.1703, 0.2656, -0.7031);
      if (drive) { for (const side of [1, -1]) the.engine(side * 0.2406, 0, 2.1984, 0.111, 0.8, bare ? bare.tint : BLUE, false); the.engine(0, 0, 2.2391, 0.142, 1, bare ? bare.tint : BLUE, false); }
      return { ...its, guns, drive };
    }
    const under = the.add(hullOf([{ z: -2.7, w: 0.022, top: 0.02, low: -0.05, flat: 0.8, side: 0.01, y: 0 }, { z: -2.2, w: 0.14, top: 0.045, low: -0.13, flat: 0.95, keel: 0.4, side: 0.018, y: -0.015 }, { z: -2.1, w: 0.16, top: -0.02, low: -0.145, flat: 0.95, keel: 0.4, side: 0.018, y: -0.02 }, { z: -1.8, w: 0.23, top: -0.03, low: -0.2, flat: 0.95, keel: 0.4, side: 0.02, y: -0.03 }, { z: -0.4, w: 0.42, top: -0.03, low: -0.32, flat: 0.95, keel: 0.42, side: 0.025, y: -0.03 }, { z: 1.4, w: 0.46, top: -0.03, low: -0.34, flat: 0.95, keel: 0.45, side: 0.025, y: -0.03 }, { z: 2.05, w: 0.38, top: -0.03, low: -0.27, flat: 0.95, keel: 0.5, side: 0.025, y: -0.03 }]), "grey");
    the.add(hullOf([{ z: -2.3, w: 0.07, top: 0.05, low: -0.05, flat: 0.95 }, { z: -0.4, w: 0.34, top: 0.07, low: -0.07, flat: 0.98 }, { z: 1.4, w: 0.37, top: 0.07, low: -0.07, flat: 0.98 }, { z: 1.98, w: 0.3, top: 0.07, low: -0.07, flat: 0.98 }]), "trench");
    const deck = the.add(hullOf([{ z: -2.69, w: 0.022, top: 0.02, low: -0.02, flat: 0.6, side: 0.008, y: 0.015 }, { z: -2.2, w: 0.142, top: 0.055, low: -0.02, flat: 0.55, side: 0.015, y: 0.045 }, { z: -1.8, w: 0.22, top: 0.09, low: 0, flat: 0.55, keel: 0.95, side: 0.02, y: 0.06 }, { z: -0.4, w: 0.41, top: 0.15, low: 0, flat: 0.55, keel: 0.95, side: 0.025, y: 0.06 }, { z: 1.4, w: 0.45, top: 0.17, low: 0, flat: 0.55, keel: 0.95, side: 0.03, y: 0.06 }, { z: 2.05, w: 0.37, top: 0.13, low: 0, flat: 0.55, keel: 0.95, side: 0.025, y: 0.06 }]), "grey");
    for (const side of [1, -1]) { const rows = []; for (let n = 0; n < 120; n += 1) { const z = -1.9 + 3.8 * the.dice(), w = z < -0.4 ? 0.07 + (0.27 * (z + 2.3)) / 1.9 : 0.345, big = 0.02 + 0.04 * the.dice() ** 2; rows.push({ at: [side * (w + big * 0.4), 0.018 + (the.dice() - 0.5) * 0.06, z], size: [big, big * 0.8, big * (1 + 2 * the.dice())] }); } the.blocks(rows, "steel"); }
    const step = the.add(hullOf([{ z: -0.1, w: 0.12, top: 0.05, low: 0, flat: 0.7, y: 0.2 }, { z: 0.3, w: 0.2, top: 0.12, low: 0, flat: 0.7, y: 0.21 }, { z: 1.55, w: 0.22, top: 0.12, low: 0, flat: 0.7, y: 0.21 }, { z: 1.85, w: 0.17, top: 0.05, low: 0, flat: 0.7, y: 0.2 }]), "pale");
    the.add(hullOf([{ z: 0.62, w: 0.09, top: 0.07, low: 0, flat: 0.75, y: 0.32, side: 0.02 }, { z: 0.78, w: 0.13, top: 0.2, low: 0, flat: 0.7, y: 0.32, side: 0.04 }, { z: 1.12, w: 0.12, top: 0.2, low: 0, flat: 0.7, y: 0.32, side: 0.04 }, { z: 1.3, w: 0.08, top: 0.06, low: 0, flat: 0.7, y: 0.32, side: 0.02 }]), "grey");
    the.add(hullOf([{ z: 0.665, w: 0.16, top: 0.025, low: -0.02, flat: 0.85, y: 0.485, side: 0.01 }, { z: 0.95, w: 0.17, top: 0.045, low: -0.03, flat: 0.8, y: 0.49, side: 0.012 }]), "pale"); the.add(box(0, 0.487, 0.668, 0.27, 0.018, 0.02), "windows"); the.add(tube(0.05, 0.62, 0.99, 1.0, 0.004), "steel");
    for (const [x, z, h] of [[0.03, 1.02, 0.34], [-0.05, 1.08, 0.24]]) { const mast = new THREE.CylinderGeometry(0.005, 0.009, h, 6); mast.translate(x, 0.52 + h / 2, z); the.add(mast, "steel"); }
    the.studs(deck, 240, 0.03, (p, n) => n.y > 0.2 && p.z > -2.1, "steel"); the.studs(step, 90, 0.026, (p, n) => n.y > -0.1, "steel"); the.studs(under, 150, 0.04, (p, n) => n.y < -0.2 && p.z > -1.8, "steel");
    // Turrets: along the middle of the deck.
    if (!bare) for (const [z, y, size] of [[-1.35, 0.17, 0.85], [-0.75, 0.195, 1], [1.7, 0.27, 0.8]]) { const at = (shape) => { shape.scale(size, size, size); shape.translate(0, y, z); return shape; }; the.add(at(hullOf([{ z: -0.13, w: 0.075, top: 0.045, low: 0, flat: 0.7 }, { z: 0, w: 0.115, top: 0.085, low: 0, flat: 0.7 }, { z: 0.13, w: 0.09, top: 0.075, low: 0, flat: 0.7 }])), "pale"); for (const x of [-0.045, 0.045]) the.add(at(tube(x, 0.045, -0.46, -0.08, 0.012, 0.018, 8)), "dark"); }
    // The missiles' hatches, four by two on each shoulder.
    for (const side of [1, -1]) { if (!bare) for (let n = 0; n < 4; n += 1) { the.add(box(side * 0.155, 0.225, -0.32 + n * 0.115 - 0.05, 0.075, 0.03, 0.09), "dark"); } if (!bare) the.muzzle(side * 0.16, 0.27, -0.2); the.lamp(side * 0.47, 0.06, 1.42, 0.07, side > 0 ? [0.3, 1, 0.45] : [1, 0.25, 0.2]); if (!bare) the.engine(side * 0.24, 0.0, 2.02, 0.12, 0.8, BLUE); { const fin = wingOf([{ at: [0.4, -0.12], front: 1.05, back: 1.85, thick: 0.05 }, { at: [0.72, -0.26], front: 1.5, back: 1.98, thick: 0.02 }]); the.add(side > 0 ? fin : mirrored(fin), "grey"); } }
    if (!bare) the.engine(0, 0.0, 2.05, 0.15, 1, BLUE); the.lamp(0.03, 0.87, 1.02, 0.05, [1, 0.3, 0.2]);
    return its;
  },
  // Those he found (found.js): their shape is in a file. What is here is where their fire comes out and where they shoot from, as bake.py wrote it down in lengths of ours.
  orionis: (the) => {
    the.found("orionis"); for (const side of [1, -1]) { the.engine(side * 1.0828, -0.1453, 2.1875, 0.15, 1.35, BLUE, false); the.engine(side * 0.1453, -0.1031, 2.3906, 0.085, 1.2, BLUE, false); the.muzzle(side * 0.7656, -0.35, -1.02); }
    return { long: 5, legs: [[0, -0.12], [-0.085, 0.15], [0.085, 0.15]], over: 0.17 };
  },
  raptor: (the) => {
    the.found("raptor"); for (const side of [1, -1]) { the.engine(side * 0.1609, -0.0641, 0.5344, 0.0562, 1.5, BLUE, false); the.muzzle(side * 0.7219, -0.1031, -0.45); }
    return { long: 2.1875, over: 0.06 };
  },
};

// Its fire, seen from the side: hottest at the mouth and at its middle, with the bright knots a strong engine has.
// Its jet has no skin: how much of it one looks through is added up along the way one looks (in its own measure: 1 wide at the mouth, 1 long), so it is round and soft from every side.
const flameOf = (all, tint) => new THREE.ShaderMaterial({ ...ADDED, side: THREE.FrontSide, uniforms: { ...all, tint2: { value: new THREE.Vector3(...tint) } },
  vertexShader: "varying vec3 at, from; void main() { at = position; from = (inverse(modelMatrix) * vec4(eye, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.); }".replace("varying", "uniform vec3 eye; varying"),
  fragmentShader: `varying vec3 at, from; uniform vec3 tint2; uniform float burn, seconds; ${NOISE} void main() {
    vec3 way = at - from; float a = dot(way.xy, way.xy), b = dot(at.xy, way.xy), far = a > 1e-6 ? max(0., (sqrt(max(0., b * b - a * (dot(at.xy, at.xy) - 2.25))) - b) / a) : 9.; if (way.z > 1e-5) far = min(far, (1. - at.z) / way.z); if (way.z < -1e-5) far = min(far, -at.z / way.z);
    float pace = length(way * vec3(1., 1., 3.)) * far / 14., core = 0., rim = 0., off = fract(sin(dot(gl_FragCoord.xy, vec2(12.99, 78.23))) * 43758.5);
    for (int i = 0; i < 14; i++) { vec3 q = at + way * far * (float(i) + off) / 14.; float t = q.z, r = length(q.xy), stir = wave(vec3(q.xy * 1.6, t * 7. - seconds * 26.)), wide = mix(.42, .62, smoothstep(0., .3, t)) * (.82 + .36 * stir) * (1. - .35 * t), thin = pow(max(0., 1. - t), 1.7) * smoothstep(0., .03, t) * smoothstep(1.5, .8, r); core += exp(-r * r / (wide * wide * .16)) * pow(max(0., 1. - t * 1.7), 2.) * smoothstep(0., .03, t); rim += exp(-r * r / (wide * wide)) * thin * (.7 + .6 * stir); }
    vec3 c = (tint2 * rim * 3.4 + (tint2 * .4 + .6) * core * 7.) * pace * burn * (.9 + .2 * wave(vec3(seconds * 11., 3., 7.))); gl_FragColor = vec4(1. - exp(-c), 0.); }` });
// (`over`: only the light of it, over a mouth the ship has already.)
const discOf = (all, tint, over) => new THREE.ShaderMaterial({ ...(over ? ADDED : {}), uniforms: { ...all, tint2: { value: new THREE.Vector3(...tint) } }, vertexShader: "varying vec2 q; void main() { q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: `varying vec2 q; uniform vec3 tint2; uniform float burn; void main() { float r = length(q); vec3 c = mix(vec3(1.), tint2, smoothstep(.1, .9, r)) * (.08 + 1.1 * burn) * (1.15 - .55 * r); gl_FragColor = vec4(1. - exp(-c * 1.8), 1.)${over ? " * smoothstep(1., .55, r) * smoothstep(.05, .3, burn)" : ""}; }` });

// `make`: another way to make it than its key's, and `paints`: other colours for some plates, both for a design of his own (design.js).
// `simple`: out of the plates here, also where there is a file for its hull.
// `shades`: whether it throws a shadow on itself (not worth it for what is seen from far). `shadow`: how many points across that is; with more than a ship has, its edges run smoothly from one to the next too (a station is so large that one would see them as teeth).
export const createShip = (key, { shades = true, shadow = SHADOW, make = MAKE[key], paints = {}, simple = false } = {}) => {
  const all = { ...shared(), burn: { value: 0 }, charge: { value: 0 }, earth: { value: V(0, -1, 0) }, below: { value: V(0.14, 0.24, 0.42) }, glow: { value: V(0, 0, 0) }, warm: { value: new THREE.Vector3(...WARM) }, near: { value: null }, nearAt: { value: new THREE.Matrix4() }, reach: { value: 1 } }, group = new THREE.Group(), dice = sameDice(key.length * 97 + key.charCodeAt(0)), muzzles = [], plates = new Map(), own = new Set(), solids = [], found = [];
  // What every plate here has besides the kit's: the ship's own shadow, the Earth's light from below, and the light of its core while it burns.
  const metal = (what) => {
    const { more = "", base = "c = paint * (1. + (tone - .5) * .2 + (small - .5) * .13 * fine + (dust - .5) * .3) * (1. - .55 * shut); rough = clamp(how.x + (tone - .5) * .16 + (dust - .5) * .15, .1, 1.);", ...rest } = what, m = hull(all, { grow: "0.", ...rest, more: `${base} shade = unshaded(p, normalize(n)); own += c * below * max(0., dot(f, earth) * .8 + .2) * (.25 + .75 * day_()); { vec3 to_ = glow - p; float far_ = length(to_); own += (c + .02) * warm * charge * max(0., dot(f, to_ / far_) * .85 + .15) * 1.1 / (.08 + far_ * far_ * 2.); } ${more}` });
    m.transparent = false; m.uniforms.near = all.near; m.uniforms.nearAt = all.nearAt;
    m.fragmentShader = m.fragmentShader.replace("void main() {", `uniform vec3 earth, below, glow, warm; uniform float charge, burn, reach; uniform sampler2D near; uniform mat4 nearAt;
      float day_() { return clamp(-dot(earth, sun) * 1.4 + .35, 0., 1.); }
      float unshaded(vec3 at, vec3 face) { vec3 q = (nearAt * vec4(at + face * reach * .006, 1.)).xyz * .5 + .5; if (min(min(q.x, q.y), min(1. - q.x, 1. - q.y)) < 0.) return 1.; ${shadow > SHADOW ? `float sum = 0.; vec2 s = q.xy * ${shadow.toFixed(1)} - .5, part = fract(s), from = (floor(s) + .5) / ${shadow.toFixed(1)}; for (int x = -1; x <= 2; x++) for (int y = -1; y <= 2; y++) sum += (x < 0 ? 1. - part.x : x > 1 ? part.x : 1.) * (y < 0 ? 1. - part.y : y > 1 ? part.y : 1.) * step(q.z - .0016, texture2D(near, from + vec2(x, y) / ${shadow.toFixed(1)}).r); return sum / 9.;` : `vec2 at_ = q.xy * ${SHADOW.toFixed(1)} - .5, in_ = fract(at_); at_ = (floor(at_) + .5) / ${SHADOW.toFixed(1)}; float sum = 0., all_ = 0.; for (int x = -2; x < 4; x++) for (int y = -2; y < 4; y++) { vec2 k_ = max(vec2(0.), 1. - abs(vec2(x, y) - in_) / 2.5); k_ *= k_ * (3. - 2. * k_); all_ += k_.x * k_.y; sum += k_.x * k_.y * step(q.z - .0016, texture2D(near, at_ + vec2(x, y) / ${SHADOW.toFixed(1)}).r); } return sum / all_;`} }
      void main() {`);
    return m;
  };
  const PLATES = { grey: { ...GREY, plates: 4 }, pale: { ...PALE, plates: 4 }, dark: { ...DARK, plates: 9 }, dark2: { ...DARK, paint: [0.17, 0.18, 0.2], plates: 4 }, steel: { ...STEEL, plates: 14 }, night: { ...NIGHT, plates: 5 }, edge: { ...EDGE, plates: 6 }, rust: { ...GREY, paint: [0.2, 0.055, 0.035], rough: 0.65, plates: 5 }, glass: { ...GLASS, plates: 6 }, trench: { ...DARK, paint: [0.05, 0.055, 0.065], plates: 9, lamps: 26, lamp: [1, 0.78, 0.5] }, missile: { ...PALE, plates: 9 }, load: { ...GREY, paint: [0.3, 0.17, 0.09], rough: 0.6, plates: 5 }, windows: { ...DARK, plates: 6, more: "own += vec3(1., .8, .52) * step(.24, fract(o.x * 32.)) * .9;" }, charge: { ...DARK, plates: 6, more: "own += vec3(.35, .65, 1.) * (.18 + 1.5 * charge);" } };
  const plateOf = (name) => { if (!plates.has(name)) plates.set(name, metal({ ...PLATES[name], ...paints[name] })); return plates.get(name); };
  const lampsAt = new Map(), engines = [];
  const into = (to) => {
    const it = {
      group: to, dice, parts: [],
      add: (shape, plate) => { const mesh = plain(shape, plateOf(plate)); mesh.layers.enable(1); to.add(mesh); own.add(shape); solids.push(mesh); return shape; },
      blocks: (rows, plate) => { const shape = BOX(), mesh = many(shape, plateOf(plate), rows); mesh.layers.enable(1); to.add(mesh); own.add(shape); solids.push(mesh); },
      studs: (shape, count, size, where, plate) => it.blocks(studs(shape, dice, count, size, where), plate),
      lamp: (x, y, z, size, tint) => { if (!lampsAt.has(to)) lampsAt.set(to, []); lampsAt.get(to).push({ at: [x, y, z], size, tint }); },
      muzzle: (x, y, z) => muzzles.push(V(x, y, z)),
      part: () => { const g = new THREE.Group(), one = into(g); to.add(g); it.parts.push(one); return one; },
      // One of those he found: its parts come in by themselves (found.js).
      has: (name) => !simple && foundNow(name),
      found: (name, how = {}) => { found.push(putFound(name, { ...how, plate: metal, into: (shape, material, { solid: whole }) => { const mesh = plain(shape, material); if (whole) { mesh.layers.enable(1); solids.push(mesh); } to.add(mesh); own.add(shape); return mesh; }, halo: (rows) => { const mesh = lights(all, rows); mesh.material.fragmentShader = "uniform float much; varying vec2 q; varying vec3 c; void main() { float d = min(1., length(q)); gl_FragColor = vec4(c * much * (1. - d) * (1. - d) * (.35 + .65 * exp(-d * d * 9.)), 0.); }"; mesh.renderOrder = 6; to.add(mesh); own.add(mesh.geometry); } })); },
      // (`mouth`: whether it has none of its own yet.)
      engine: (x, y, z, r, long, tint, mouth = true) => {
        if (mouth) it.add(nozzle(x, y, z, r, r * 1.5), "steel"); const disc = plain(new THREE.CircleGeometry(1, 28), discOf(all, tint, !mouth)); disc.position.set(x, y, z + r * 0.22); disc.scale.setScalar(r * 0.8); to.add(disc);
        const fire = new THREE.CylinderGeometry(1.5, 1.5, 1, 20); fire.rotateX(-Math.PI / 2); fire.translate(0, 0, 0.5);
        const flame = plain(fire, flameOf(all, tint)); flame.position.set(x, y, z + r * (mouth ? 0.9 : 0.2)); flame.renderOrder = 5; to.add(flame); engines.push({ flame, r, long }); own.add(fire).add(disc.geometry);
        const shine = lights({ ...all, much: all.burn }, [{ at: [x, y, z + r * (mouth ? 1.6 : 0.5)], size: r * (mouth ? 6 : 4.5), tint }]); shine.renderOrder = 6; to.add(shine); own.add(shine.geometry);
      },
      core: (x, y, z, r) => {
        const ball = plain(new THREE.SphereGeometry(r, 32, 20), new THREE.ShaderMaterial({ uniforms: all, vertexShader: "varying vec3 o, n, p; void main() { o = position; n = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }", fragmentShader: `varying vec3 o, n, p; uniform vec3 eye; uniform float charge, seconds; ${NOISE} void main() { float a = cloudy(o * 26. + seconds * .7, 4), v = max(0., dot(normalize(n), normalize(eye - p))); vec3 c = mix(vec3(1.5, .42, .06), vec3(3.2, 2.5, 1.5), smoothstep(.15, .8, v + (a - .5) * .6)) * (.12 + charge); gl_FragColor = vec4(1. - exp(-c * 1.6), 1.); }` }));
        ball.position.set(x, y, z); to.add(ball); own.add(ball.geometry); const shine = lights({ ...all, much: all.charge }, [{ at: [x, y, z], size: r * 8, tint: WARM }]); shine.renderOrder = 6; to.add(shine); own.add(shine.geometry);
      },
    }; return it;
  };
  const made = make(into(group));
  for (const [to, rows] of lampsAt) { const mesh = lights(all, rows); mesh.renderOrder = 6; to.add(mesh); own.add(mesh.geometry); }
  made.opens?.(0);
  // Its shadow on itself: the ship as its star sees it, once a picture.
  const target = new THREE.WebGLRenderTarget(shadow, shadow, { depthTexture: new THREE.DepthTexture(shadow, shadow, THREE.FloatType) }), half = made.long * 0.62, camera = new THREE.OrthographicCamera(-half, half, half, -half, 0, half * 4), flat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false }), alone = new THREE.Scene(), way = V(); all.near.value = target.depthTexture; all.reach.value = made.long; camera.layers.set(1); alone.overrideMaterial = flat; alone.matrixWorldAutoUpdate = false;
  if (!shades) all.nearAt.value.makeTranslation(9, 9, 9);
  return {
    key, group, muzzles, long: made.long, legs: made.legs, over: made.over,
    // `burn`: how hard its engines go, 0 to 1 (more with a boost). `open`: how far its blades are, 0 to 1. `charge`: how hot its gun is. `earth`: the way down to the world he is over, and `below` the colour of the light it sends up.
    // `far`: how many times as far off as usual he looks at it from (behind.js): its flames are larger then, and never quite out, or the ship would be lost before a sun.
    set: ({ burn, far = 1, open = 0, charge = 0, sun, eye, earth, below = null, seconds }) => {
      const goes = Math.max(burn, Math.min(0.5, (far - 1) * 0.08)); all.burn.value = Math.min(1.25, goes); all.charge.value = charge; all.sun.value.copy(sun); all.eye.value.copy(eye); all.earth.value.copy(earth); if (below) all.below.value.copy(below); all.seconds.value = seconds; made.opens?.(open);
      for (const { flame, r, long } of engines) { const wide = r * (0.9 + 0.28 * (far - 1)); flame.scale.set(wide, wide, r * 9 * long * (0.05 + goes) * (1 + 0.3 * (far - 1))); flame.visible = goes > 0.01; }
      group.updateMatrixWorld(true); all.glow.value.copy(muzzles[0]).applyMatrix4(group.matrixWorld);
    },
    /** Settles once the graphics card has what its shadow is drawn with. */
    shadeReady: (renderer, gone) => { const one = new THREE.Scene(), shape = new THREE.PlaneGeometry(); one.add(new THREE.Mesh(shape, flat)); return screenReady(renderer, one, camera, { gone }).finally(() => shape.dispose()); },
    shade: (renderer) => {
      way.setFromMatrixPosition(group.matrixWorld); camera.position.copy(way).addScaledVector(all.sun.value, half * 2); camera.up.set(0, Math.abs(all.sun.value.y) > 0.9 ? 0 : 1, Math.abs(all.sun.value.y) > 0.9 ? 1 : 0); camera.lookAt(way); camera.updateMatrixWorld(true); all.nearAt.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      // (`children` by hand: `add` would take the ship out of the scene it is seen in.)
      alone.children = [group]; const before = renderer.getRenderTarget(); renderer.setRenderTarget(target); renderer.clear(); renderer.render(alone, camera); renderer.setRenderTarget(before); alone.children = [];
    },
    dispose: () => { for (const one of found) one.dispose(); group.removeFromParent(); group.traverse((one) => { if (one.isMesh) { one.geometry.dispose(); one.material.dispose(); one.dispose?.(); } }); for (const one of own) one.dispose(); target.depthTexture.dispose(); target.dispose(); flat.dispose(); },
  };
};
