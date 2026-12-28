/*! Open Historia — what the ships of a battle look like, and how a great many are drawn at once © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The four ships of ships.js and those made here are built by the same hands (`the.add`, `the.engine` and so on). Here every ship of one kind becomes ONE shape: each corner of it knows what
// plate it belongs to, so two hundred ships are a few draws. createHulls draws them: hurt, burning, or cut in two. Where a gun stands is written in kinds.js.
import * as THREE from "three";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { BEAM, BOX, NOISE, SEEN } from "../../works/real/kit.js";
import { box, hullOf, mirrored, nozzle, studs, tube, wingOf } from "../shapes.js";
import { MAKE } from "../ships.js";
import { fleetPaint, fleetShip, PICTURED } from "../../ships/fleetShips.js";
import { KINDS } from "../../../../runtime/space/battleKinds.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), BLUE = [0.45, 0.72, 1], WARM = [1, 0.5, 0.18], RED = [1, 0.16, 0.08], GREEN = [0.3, 1, 0.45], WHITE = [0.9, 0.95, 1];
// Each plate: its colour, how rough, how much of a metal, how many plates to a length of one, how deep its seams are, and what light it has of its own (1 lit windows, 2 a strip of glass, 3 a gun that warms, 4 the mouth of an engine; 5: painted in the colour of its side).
const PLATES = {
  grey: [[0.44, 0.46, 0.49], 0.42, 0.5, 4, 0.42], pale: [[0.66, 0.68, 0.7], 0.4, 0.4, 4, 0.36], dark: [[0.1, 0.108, 0.12], 0.45, 0.6, 9, 0.8], dark2: [[0.17, 0.18, 0.2], 0.45, 0.6, 4, 0.8], steel: [[0.27, 0.285, 0.31], 0.3, 0.75, 14, 0.6], night: [[0.075, 0.1, 0.145], 0.34, 0.55, 5, 0.8], edge: [[0.62, 0.7, 0.8], 0.32, 0.45, 6, 0.3], rust: [[0.2, 0.055, 0.035], 0.65, 0.5, 5, 0.42], glass: [[0.012, 0.03, 0.045], 0.12, 0.2, 6, 0.15], trench: [[0.05, 0.055, 0.065], 0.45, 0.6, 9, 0.8, 1], missile: [[0.66, 0.68, 0.7], 0.4, 0.4, 9, 0.36], load: [[0.3, 0.17, 0.09], 0.6, 0.5, 5, 0.42], windows: [[0.1, 0.108, 0.12], 0.45, 0.6, 6, 0.8, 2], charge: [[0.1, 0.108, 0.12], 0.45, 0.6, 6, 0.8, 3], mouth: [[0.05, 0.05, 0.05], 0.9, 0, 1, 0, 4],
  // Those of the large ones, whose plates are larger.
  hull: [[0.5, 0.525, 0.56], 0.42, 0.5, 0.62, 0.5], deck: [[0.62, 0.64, 0.67], 0.4, 0.42, 0.8, 0.42], under: [[0.25, 0.27, 0.3], 0.45, 0.6, 0.62, 0.6], gap: [[0.045, 0.05, 0.06], 0.5, 0.6, 1.5, 0.8, 1], ribs: [[0.2, 0.21, 0.23], 0.35, 0.75, 2.2, 0.6], side: [[1, 1, 1], 0.5, 0.35, 0.8, 0.42, 5],
  old: [[0.2, 0.185, 0.17], 0.68, 0.5, 0.7, 0.7], burnt: [[0.095, 0.085, 0.08], 0.75, 0.55, 0.8, 0.8], ochre: [[0.38, 0.23, 0.07], 0.66, 0.35, 0.9, 0.55], brick: [[0.24, 0.07, 0.045], 0.68, 0.4, 0.85, 0.55], slate: [[0.13, 0.155, 0.17], 0.6, 0.5, 0.8, 0.6], bone: [[0.44, 0.4, 0.33], 0.66, 0.3, 0.9, 0.5],
};

const slab = (x, y, z, w, h, d, cut = 0.72) => { const s = Math.min(0.35 * h, 0.35 * w, 0.4); return hullOf([{ z: z - d / 2, x, y, w: w / 2 - s, top: h / 2 - s * 0.6, flat: cut, side: h * 0.2 }, { z: z - d / 2 + s, x, y, w: w / 2, top: h / 2, flat: cut, side: h * 0.26 }, { z: z + d / 2 - s, x, y, w: w / 2, top: h / 2, flat: cut, side: h * 0.26 }, { z: z + d / 2, x, y, w: w / 2 - s, top: h / 2 - s * 0.6, flat: cut, side: h * 0.2 }]); };
const two = (the, make, plate) => { const made = make(), shape = made.index ? made.toNonIndexed() : made; the.add(shape, plate); the.add(mirrored(shape), plate); return shape; };
// An open frame of beams along the ship, between two places.
const truss = (the, x, y, from, to, w, h, plate, thick = 0.09) => { const rows = [], steps = Math.max(1, Math.round((to - from) / (w * 1.5))), corner = [[-w, -h], [w, -h], [w, h], [-w, h]]; for (const [a, b] of corner) rows.push({ at: [x + a, y + b, from], to: [x + a, y + b, to], thick }); for (let n = 0; n <= steps; n += 1) { const z = from + ((to - from) * n) / steps, next = from + ((to - from) * (n + 1)) / steps; corner.forEach(([a, b], k) => { const [c, d] = corner[(k + 1) % 4]; rows.push({ at: [x + a, y + b, z], to: [x + c, y + d, z], thick: thick * 0.8 }); if (n < steps) rows.push({ at: [x + a, y + b, z], to: [x + c, y + d, next], thick: thick * 0.55 }); }); } the.beams(rows, plate); };

const LARGE = {
  // Theirs who keep order: long, pale and clean, a prow in two halves, armoured cheeks along the sides with lit decks between, the bridge well behind.
  cruiser: (the) => {
    const spine = the.add(hullOf([{ z: -14.6, w: 0.5, top: 0.75, low: -0.7, flat: 0.5, side: 0.3 }, { z: -9.4, w: 1.35, top: 1.52, low: -1.5, flat: 0.62, side: 0.5 }, { z: -2.9, w: 1.95, top: 2, low: -1.95, flat: 0.62, side: 0.6 }, { z: 6, w: 2.25, top: 2.15, low: -2.2, flat: 0.6, side: 0.7 }, { z: 13.4, w: 2.1, top: 1.9, low: -2, flat: 0.6, side: 0.7 }, { z: 15, w: 1.6, top: 1.4, low: -1.5, flat: 0.6, side: 0.5 }]), "hull");
    the.studs(spine, 420, 0.3, (p, n) => Math.abs(n.y) > 0.5 && p.z > -12, "ribs"); the.studs(spine, 90, 0.75, (p, n) => Math.abs(n.y) > 0.6 && p.z > -9, "deck");
    // (The prow: a blade above and one below, and a gun's length of dark between them.)
    for (const s of [1, -1]) { const lip = hullOf([{ z: -17, w: 0.14, top: 0.12, low: -0.1, y: 0.42 * s, flat: 0.5, side: 0.03 }, { z: -14, w: 0.95, top: 0.42, low: -0.3, y: 0.62 * s, flat: 0.6, side: 0.12 }, { z: -9.6, w: 1.75, top: 0.5, low: -0.4, y: 1 * s, flat: 0.7, side: 0.16 }, { z: -7.6, w: 1.7, top: 0.3, low: -0.4, y: 1.15 * s, flat: 0.7, side: 0.14 }]); the.add(lip, "deck"); the.studs(lip, 60, 0.26, (p, n) => n.y * s > 0.4, "ribs"); }
    two(the, () => hullOf([{ z: -13.2, x: 0.55, w: 0.2, top: 0.3, low: -0.3, flat: 0.7, side: 0.1 }, { z: -8, x: 1.35, w: 0.32, top: 0.5, low: -0.5, flat: 0.8, side: 0.2 }]), "gap");
    const cheek = two(the, () => hullOf([{ z: -7.4, x: 2.05, w: 0.3, top: 0.6, low: -0.75, flat: 0.5, side: 0.3 }, { z: -4.6, x: 2.6, w: 0.78, top: 1.05, low: -1.2, flat: 0.45, side: 0.5 }, { z: 4.6, x: 2.95, w: 1.05, top: 1.15, low: -1.35, flat: 0.45, side: 0.55 }, { z: 10.6, x: 2.85, w: 1, top: 1.05, low: -1.25, flat: 0.45, side: 0.5 }, { z: 12, x: 2.6, w: 0.6, top: 0.7, low: -0.8, flat: 0.45, side: 0.35 }]), "hull");
    for (const flip of [false, true]) { const c = flip ? mirrored(cheek) : cheek; the.studs(c, 150, 0.3, (p, n) => Math.abs(n.y) > 0.35, "ribs"); the.studs(c, 34, 0.6, (p, n) => Math.abs(n.x) > 0.7, "under"); }
    // (Bands of its side's colour, and long lit decks.)
    two(the, () => hullOf([{ z: -4.4, x: 2.72, w: 0.72, top: 1.1, low: -1.25, flat: 0.46, side: 0.52 }, { z: -2.9, x: 2.78, w: 0.8, top: 1.12, low: -1.27, flat: 0.46, side: 0.54 }]), "side"); two(the, () => hullOf([{ z: -2.5, x: 2.79, w: 0.79, top: 1.12, low: -1.27, flat: 0.46, side: 0.54 }, { z: -2.15, x: 2.8, w: 0.8, top: 1.12, low: -1.27, flat: 0.46, side: 0.54 }]), "side");
    two(the, () => box(3.62, 0.02, 3.6, 0.9, 0.34, 11), "gap"); two(the, () => box(2.02, 1.28, 2.5, 0.5, 0.3, 13), "gap");
    // The house on its back: three steps up to the bridge.
    const step = the.add(hullOf([{ z: 0.2, w: 1, top: 0.5, low: 0, y: 2, flat: 0.75 }, { z: 1.6, w: 1.4, top: 1, low: 0, y: 2, flat: 0.72 }, { z: 9.6, w: 1.5, top: 1.05, low: 0, y: 2, flat: 0.72 }, { z: 11.4, w: 1, top: 0.4, low: 0, y: 2, flat: 0.72 }]), "deck"); the.studs(step, 130, 0.26, (p, n) => n.y > -0.2, "ribs");
    the.add(hullOf([{ z: 3.4, w: 0.7, top: 0.7, low: 0, y: 2.95, flat: 0.75 }, { z: 4.3, w: 0.95, top: 1.25, low: 0, y: 2.95, flat: 0.7 }, { z: 7.6, w: 0.9, top: 1.2, low: 0, y: 2.95, flat: 0.7 }, { z: 8.8, w: 0.6, top: 0.3, low: 0, y: 2.95, flat: 0.7 }]), "hull");
    the.add(hullOf([{ z: 3.95, w: 1.25, top: 0.24, low: -0.16, y: 4.35, flat: 0.86, side: 0.1 }, { z: 6.2, w: 1.4, top: 0.42, low: -0.2, y: 4.35, flat: 0.8, side: 0.12 }, { z: 7, w: 0.9, top: 0.2, low: -0.2, y: 4.35, flat: 0.8, side: 0.08 }]), "deck"); the.add(box(0, 4.36, 3.96, 2.1, 0.13, 0.12), "windows"); for (const y of [3.35, 3.65]) the.add(box(0, y, 3.72 + (y - 3.35) * 0.6, 1.05, 0.08, 0.5), "windows");
    the.beams([{ at: [0.25, 4.6, 6.1], to: [0.25, 7, 6.3], thick: 0.05 }, { at: [-0.35, 4.6, 6.5], to: [-0.35, 6.1, 6.7], thick: 0.04 }, { at: [-0.35, 5.7, 6.65], to: [0.6, 5.7, 6.65], thick: 0.03 }], "ribs"); the.lamp(0.25, 7.05, 6.3, 0.5, RED);
    two(the, () => wingOf([{ at: [3.4, 0.2], front: 8.2, back: 13.6, thick: 0.4 }, { at: [4.9, 0.9], front: 11, back: 14.6, thick: 0.14 }], [-0.4, 0.92]), "deck"); two(the, () => wingOf([{ at: [2.6, -1], front: 8.4, back: 13.4, thick: 0.4 }, { at: [3.9, -2.7], front: 11.4, back: 14.4, thick: 0.14 }], [0.8, 0.6]), "hull");
    const block = the.add(hullOf([{ z: 11.4, w: 2.9, top: 1.5, low: -1.6, flat: 0.7, side: 0.8 }, { z: 14.4, w: 2.8, top: 1.45, low: -1.55, flat: 0.7, side: 0.8 }]), "under"); the.studs(block, 160, 0.3, (p, n) => Math.abs(n.z) < 0.5, "ribs");
    for (const s of [1, -1]) { the.engine(s * 1.75, 0, 14.5, 0.98, 1.05, BLUE); the.engine(s * 0.62, -0.95, 14.7, 0.5, 0.9, BLUE); the.lamp(s * 4.9, 0.9, 13, 0.6, s > 0 ? GREEN : RED); the.lamp(s * 0.4, -2.25, 4, 0.4, WHITE); } the.engine(0, 0.72, 14.8, 0.62, 1, BLUE);
  },
  // A raider: whatever would fly, with a cockpit off to one side, one long gun, one short, and an engine too large for it.
  raider: (the) => {
    const body = the.add(hullOf([{ z: -1.5, w: 0.05, top: 0.05, low: -0.09, x: 0.1 }, { z: -0.9, w: 0.19, top: 0.13, low: -0.17, x: 0.08, flat: 0.6 }, { z: 0.2, w: 0.3, top: 0.24, low: -0.22, x: 0.02, flat: 0.55, side: 0.06 }, { z: 0.95, w: 0.27, top: 0.24, low: -0.2, flat: 0.55, side: 0.06 }]), "dark2");
    the.studs(body, 100, 0.05, (p, n) => p.z > -0.7 && Math.abs(n.y) > 0.2, "steel"); the.add(hullOf([{ z: -1.02, w: 0.05, top: 0.03, low: -0.05, x: 0.14, y: 0.1 }, { z: -0.7, w: 0.1, top: 0.12, low: -0.05, x: 0.14, y: 0.11 }, { z: -0.25, w: 0.08, top: 0.1, low: -0.05, x: 0.12, y: 0.16 }]), "glass");
    the.add(hullOf([{ z: -0.55, w: 0.12, top: 0.03, low: -0.03, x: -0.08, y: 0.17, flat: 0.8 }, { z: 0.5, w: 0.2, top: 0.05, low: -0.03, x: -0.02, y: 0.24, flat: 0.8 }]), "rust");
    // (One wing whole and swept back, the other short, with plates screwed over it.)
    the.add(wingOf([{ at: [0.25, 0], front: -0.15, back: 0.85, thick: 0.11 }, { at: [0.75, -0.13], front: 0.12, back: 0.95, thick: 0.07 }, { at: [1.35, -0.32], front: 0.62, back: 1.18, thick: 0.03 }]), "dark2"); the.add(wingOf([{ at: [0.55, -0.045], front: 0.02, back: 0.62, thick: 0.13 }, { at: [0.95, -0.17], front: 0.24, back: 0.8, thick: 0.1 }]), "rust");
    the.add(mirrored(wingOf([{ at: [0.25, 0], front: -0.3, back: 0.8, thick: 0.13 }, { at: [0.95, -0.2], front: 0.25, back: 0.95, thick: 0.08 }])), "rust"); const patch = the.add(mirrored(wingOf([{ at: [0.4, -0.01], front: -0.02, back: 0.5, thick: 0.17 }, { at: [0.8, -0.12], front: 0.2, back: 0.66, thick: 0.13 }])), "steel"); the.studs(patch, 20, 0.04, () => true, "dark");
    the.add(wingOf([{ at: [-0.08, 0.2], front: 0.35, back: 1.05, thick: 0.05 }, { at: [-0.3, 0.72], front: 0.85, back: 1.2, thick: 0.02 }], [0.92, 0.38]), "dark2");
    the.add(tube(0.62, -0.16, -0.95, 0.55, 0.045, 0.07), "dark"); the.add(tube(0.62, -0.16, -1.5, -0.9, 0.018, 0.026), "steel"); the.add(tube(-0.5, -0.2, -0.75, 0.45, 0.06, 0.06), "dark"); for (const dx of [-0.03, 0.03]) the.add(tube(-0.5 + dx, -0.2, -1.35, -0.7, 0.015), "steel");
    the.add(tube(0, 0.02, 0.45, 1.05, 0.21, 0.24), "steel"); the.add(tube(-0.34, 0.1, 0.35, 0.95, 0.09, 0.1), "dark"); the.engine(0, 0.02, 1.05, 0.2, 0.95, WARM); the.engine(-0.34, 0.1, 0.95, 0.075, 0.7, WARM); the.lamp(-0.3, 0.74, 1.05, 0.09, RED);
  },
  // A tug with guns: a blunt nose, a cab, two drums of fuel and armour hung on its sides.
  gunboat: (the) => {
    const body = the.add(hullOf([{ z: -5.3, w: 0.7, top: 0.35, low: -0.5, flat: 0.75, side: 0.12 }, { z: -4.2, w: 1.05, top: 0.8, low: -0.8, flat: 0.75, side: 0.25 }, { z: 0.6, w: 1.1, top: 1, low: -0.9, flat: 0.72, side: 0.3 }, { z: 3.6, w: 1, top: 0.85, low: -0.85, flat: 0.7, side: 0.3 }, { z: 4.4, w: 0.7, top: 0.6, low: -0.6, flat: 0.7, side: 0.2 }]), "old"); the.studs(body, 230, 0.17, (p, n) => Math.abs(n.z) < 0.7, "ribs");
    the.add(slab(0, -0.25, -5.1, 1.9, 0.5, 0.9), "burnt"); for (const x of [-0.7, 0, 0.7]) the.add(box(x, -0.2, -5.62, 0.26, 0.7, 0.3), "ochre");
    const cab = the.add(hullOf([{ z: 0.1, w: 0.5, top: 0.45, low: 0, y: 0.95, flat: 0.8 }, { z: 0.7, w: 0.62, top: 0.85, low: 0, y: 0.95, flat: 0.7 }, { z: 2.3, w: 0.6, top: 0.8, low: 0, y: 0.95, flat: 0.7 }]), "slate"); the.add(box(0, 1.5, 0.36, 0.85, 0.14, 0.2), "windows"); the.studs(cab, 40, 0.12, (p, n) => n.y > 0.4, "ribs");
    for (const s of [1, -1]) { the.add(tube(s * 1.42, -0.35, 0.8, 3.8, 0.45, 0.45, 16), "brick"); for (const z of [1.2, 2.3, 3.4]) the.add(tube(s * 1.42, -0.35, z - 0.07, z + 0.07, 0.5, 0.5, 16), "ribs"); the.engine(s * 1.42, -0.35, 3.9, 0.36, 0.95, WARM); the.lamp(s * 1.95, 0.5, -1, 0.25, RED); }
    the.add(slab(1.45, 0.25, -1.9, 0.35, 1.3, 2.6), "brick"); the.add(slab(-1.45, 0.2, -2.4, 0.35, 1.2, 1.7), "slate"); the.add(slab(-1.5, 0.3, -0.6, 0.35, 1.4, 1.5), "old"); the.add(slab(1.55, 0.3, 0.2, 0.35, 1, 1.2), "burnt"); two(the, () => slab(1.35, 0.35, 0.4, 0.5, 0.35, 0.7), "ribs");
    the.add(box(0.2, 1.02, -1, 0.9, 0.06, 1.1), "side"); the.beams([{ at: [-0.3, 1.75, 1.6], to: [-0.3, 3.1, 1.8], thick: 0.025 }, { at: [0.25, 1.7, 2], to: [0.25, 2.4, 2.1], thick: 0.025 }], "ribs"); the.engine(0, 0.1, 4.4, 0.5, 1.05, WARM);
  },
  // Somebody's proper warship once: a jaw of rams welded to its nose, the armour of three others over the holes, a rack of missiles bolted to one side.
  warship: (the) => {
    const body = the.add(hullOf([{ z: -11.6, w: 1, top: 1, low: -1.1, flat: 0.7, side: 0.4 }, { z: -9, w: 1.9, top: 2, low: -2, flat: 0.66, side: 0.6 }, { z: -1, w: 2.4, top: 2.45, low: -2.5, flat: 0.62, side: 0.8 }, { z: 7.6, w: 2.5, top: 2.3, low: -2.5, flat: 0.62, side: 0.8 }, { z: 11.4, w: 2.1, top: 1.8, low: -1.9, flat: 0.62, side: 0.7 }]), "old"); the.studs(body, 420, 0.32, (p, n) => Math.abs(n.z) < 0.6, "ribs"); the.studs(body, 60, 0.9, (p, n) => Math.abs(n.z) < 0.4, "burnt");
    for (const s of [1, -1]) { const jaw = hullOf([{ z: -14, x: s * 0.5, w: 0.12, top: 0.14, low: -0.14, y: -0.1 }, { z: -12, x: s * 1.05, w: 0.42, top: 0.7, low: -0.6, y: -0.1, flat: 0.6 }, { z: -8.6, x: s * 1.75, w: 0.6, top: 1.3, low: -1.2, flat: 0.6, side: 0.3 }]); the.add(jaw, "burnt"); the.studs(jaw, 40, 0.24, () => true, "ribs"); }
    the.add(box(0, 0, -11.65, 1.1, 0.7, 0.2), "gap");
    // (Slabs of armour, no two from the same ship.)
    const from = ["brick", "slate", "bone", "old", "ochre", "burnt"], { dice } = the; for (const s of [1, -1]) for (let n = 0; n < 7; n += 1) { const z = -7 + n * 2.35, one = slab(s * (2.75 + 0.3 * dice()), (dice() - 0.5) * 0.7, z, 0.5, 1.6 + 1.2 * dice(), 2 + 0.5 * dice()); the.add(one, from[Math.floor(dice() * 6)]); the.studs(one, 14, 0.16, (p, k) => Math.abs(k.x) > 0.6, "ribs"); }
    for (const s of [1, -1]) the.add(box(s * 2.35, 1.35, 2, 0.4, 0.26, 10), "gap"); the.add(slab(0.2, 2.5, -5.4, 1.6, 0.3, 1.6), "side"); the.add(slab(-0.3, 2.62, 0.4, 2, 0.25, 1.3), "ochre");
    const house = the.add(hullOf([{ z: 2.4, x: -0.5, w: 0.9, top: 0.8, low: 0, y: 2.2, flat: 0.75 }, { z: 3.4, x: -0.5, w: 1.15, top: 1.5, low: 0, y: 2.2, flat: 0.7 }, { z: 7.6, x: -0.5, w: 1.1, top: 1.3, low: 0, y: 2.2, flat: 0.7 }]), "slate"); the.studs(house, 90, 0.22, (p, n) => n.y > -0.3, "ribs"); the.add(slab(-0.5, 4.05, 4.7, 1.9, 0.6, 1.8), "old"); the.add(box(-0.5, 4.1, 3.76, 1.5, 0.16, 0.12), "windows"); the.beams([{ at: [-0.9, 4.3, 5], to: [-0.9, 6.6, 5.2], thick: 0.05 }, { at: [-0.1, 4.3, 5.4], to: [0.3, 5.7, 5.7], thick: 0.04 }], "ribs"); the.lamp(-0.9, 6.65, 5.2, 0.5, RED);
    truss(the, 3, 1.1, 0.8, 4.6, 0.55, 0.45, "ribs"); for (const z of [2.2, 3.1]) the.add(slab(3, 1.75, z, 1.5, 0.45, 0.75), "burnt");
    the.add(slab(-3.1, -0.4, 8.2, 1, 1.6, 4.2), "brick"); the.engine(1.15, 0.45, 11.4, 1, 1, WARM); the.engine(-1.2, 0.35, 11.4, 0.85, 1, WARM); the.engine(0.1, -1.15, 11.4, 0.6, 0.9, WARM); the.engine(-3.1, -0.4, 10.4, 0.5, 0.8, WARM); the.lamp(3.6, 0.4, -2, 0.5, RED); the.lamp(-3.6, 0.4, 6, 0.5, RED);
  },
  // A hauler that carries a gun as long as itself. Loads down one side, armour down the other, and a tower that was never meant for it.
  flagship: (the) => {
    const { dice } = the, keel = the.add(hullOf([{ z: -22, w: 1.6, top: 2.2, low: -1.2, flat: 0.7, side: 0.6 }, { z: -18, w: 3.4, top: 3.9, low: -2.4, flat: 0.62, side: 1 }, { z: -2, w: 4, top: 4.4, low: -4.9, flat: 0.6, side: 1.3 }, { z: 14, w: 4.2, top: 4.3, low: -5.1, flat: 0.6, side: 1.4 }, { z: 22, w: 3.8, top: 3.6, low: -4, flat: 0.6, side: 1.3 }]), "old"); the.studs(keel, 900, 0.45, (p, n) => Math.abs(n.z) < 0.6, "ribs"); the.studs(keel, 150, 1.3, (p, n) => Math.abs(n.z) < 0.4, "burnt");
    // The gun: two rails and their coils under its nose, held in a frame.
    for (const s of [1, -1]) the.add(hullOf([{ z: -29.4, x: s * 0.62, y: -2.6, w: 0.22, top: 0.5, flat: 0.8, side: 0.3 }, { z: -27.5, x: s * 0.7, y: -2.6, w: 0.34, top: 0.9, flat: 0.8, side: 0.5 }, { z: -9, x: s * 0.85, y: -2.6, w: 0.5, top: 1.15, flat: 0.8, side: 0.6 }]), "ribs");
    for (let n = 0; n < 12; n += 1) { const z = -27 + n * 1.5; the.add(box(0, -2.6, z, 2.2 + n * 0.06, 1.9 + n * 0.06, 0.42), "burnt"); the.add(box(0, -2.6, z + 0.75, 0.75, 0.85, 0.85), "charge"); } truss(the, 0, -2.6, -23, -10, 1.75, 1.6, "ribs", 0.13); the.core(0, -2.6, -29.2, 0.55);
    // Loads to the right, in rows of three.
    const loads = ["brick", "ochre", "slate", "bone", "old", "load"]; for (let k = 0; k < 7; k += 1) for (let y = 0; y < 3; y += 1) { if (dice() < 0.14) continue; const one = box(5.4 + (y === 1 ? 0.35 : 0) + dice() * 0.12, -2.3 + y * 1.95, -11.5 + k * 3.7, 2, 1.75, 3.4), plate = loads[Math.floor(dice() * 6)]; the.add(one, plate); the.studs(one, 20, 0.2, (p, n) => Math.abs(n.x) + Math.abs(n.z) > 0.6, "ribs"); } truss(the, 5.4, -0.3, -13.6, 13.4, 1.25, 3.1, "ribs", 0.12);
    // Armour to the left.
    for (let n = 0; n < 9; n += 1) for (let k = 0; k < 2; k += 1) { const one = slab(-5 - 0.6 * dice() - k * 0.3, 1.7 - k * 3.1 + (dice() - 0.5) * 0.5, -14.4 + n * 3.4, 0.9, 2.5 + 0.7 * dice(), 3.1); the.add(one, ["burnt", "brick", "old", "slate", "burnt", "bone"][Math.floor(dice() * 6)]); the.studs(one, 24, 0.24, (p, m) => Math.abs(m.x) > 0.6, "ribs"); } for (const y of [0.15, -2.95]) the.add(box(-4.5, y, -1, 0.8, 0.3, 27), "gap"); the.add(box(4.15, 1.2, -1, 0.5, 0.3, 26), "gap");
    // The tower, out to the left at the back, and a dish.
    const foot = the.add(hullOf([{ z: 7, x: -1.6, w: 1.9, top: 1.6, low: 0, y: 4, flat: 0.8 }, { z: 8.6, x: -1.6, w: 2.2, top: 2.6, low: 0, y: 4, flat: 0.74 }, { z: 17, x: -1.6, w: 2.1, top: 2.2, low: 0, y: 4, flat: 0.74 }]), "slate"); the.studs(foot, 200, 0.36, (p, n) => n.y > -0.3, "ribs");
    the.add(slab(-2, 8.1, 11.8, 2.4, 3.4, 3.2, 0.8), "old"); the.add(slab(-2, 10, 11.2, 3.8, 0.9, 3, 0.85), "burnt"); the.add(box(-2, 10.05, 9.66, 3, 0.26, 0.14), "windows"); for (const y of [7.4, 8.2, 9]) the.add(box(-2, y, 10.14, 1.7, 0.14, 0.14), "windows"); the.add(slab(-2, 10.6, 11.6, 1.8, 0.4, 1.6), "side");
    the.beams([{ at: [-1.2, 10.4, 12], to: [-1.2, 15, 12.4], thick: 0.09 }, { at: [-2.9, 10.4, 12.4], to: [-3.3, 13.6, 13], thick: 0.07 }, { at: [-1.2, 13.4, 12.3], to: [0.7, 13.4, 12.3], thick: 0.05 }], "ribs"); the.lamp(-1.2, 15.1, 12.4, 0.9, RED); const dish = new THREE.LatheGeometry([[0, 0], [0.9, 0.14], [1.6, 0.5], [2, 1]].map(([r, y]) => new THREE.Vector2(r, y)), 20); dish.rotateX(-1.1); dish.translate(2, 6.2, 9.4); the.add(dish.toNonIndexed(), "bone"); the.beams([{ at: [2, 4.2, 9.4], to: [2, 6.2, 9.5], thick: 0.16 }], "ribs");
    for (const [z, w] of [[-12.4, 4.4], [-6.8, 4.8]]) the.add(slab(0.2, 4.3, z, w, 0.34, 2.2), z < -10 ? "side" : "ochre"); the.add(slab(0, 4.45, 1.6, 4.4, 0.34, 2.4), "side");
    for (let n = 0; n < 5; n += 1) { const spike = hullOf([{ z: -25 + n * 0.5, x: -2.4 + n * 1.2, w: 0.05, top: 0.06, y: 1.6 - Math.abs(n - 2) * 0.5 }, { z: -20, x: -2 + n * 1, w: 0.32, top: 0.35, y: 1.8 - Math.abs(n - 2) * 0.4 }]); the.add(spike, "burnt"); }
    the.engine(-1.9, 1.2, 22, 1.75, 1.05, WARM); the.engine(2, 1, 22, 1.6, 1.05, WARM); the.engine(0.1, -2.1, 22, 1.35, 1, WARM); the.add(tube(-5, -1.2, 15, 22, 1, 1.05, 16), "brick"); the.engine(-5, -1.2, 22, 0.85, 0.9, WARM); the.add(tube(5.2, 2.4, 14.5, 20, 0.75, 0.8, 16), "ribs"); the.engine(5.2, 2.4, 20, 0.62, 0.85, WARM); for (const x of [-1, 0, 1]) the.engine(x * 1.1 + 0.1, 3.05, 22, 0.36, 0.7, WARM);
    the.lamp(-5.9, 1, -14, 0.8, RED); the.lamp(6.6, 1, 12, 0.8, RED); the.lamp(-5.9, -3, 13, 0.8, RED);
  },
  // What shoots from them: two long barrels for a large one's guns, four short ones against fighters.
  slug: (the) => { the.add(tube(0, 0, -0.01, 0.01, 0.01), "ribs"); const base = the.add(hullOf([{ z: -0.75, w: 0.45, top: 0.3, low: -0.35, flat: 0.75 }, { z: -0.2, w: 0.72, top: 0.55, low: -0.35, flat: 0.72 }, { z: 0.7, w: 0.6, top: 0.5, low: -0.35, flat: 0.72 }]), "under"); the.studs(base, 26, 0.13, (p, n) => n.y > 0.3, "ribs"); for (const x of [-0.27, 0.27]) { the.add(tube(x, 0.12, -1.6, -0.5, 0.1, 0.13, 10), "ribs"); the.add(tube(x, 0.12, -2.9, -1.5, 0.07, 0.08, 10), "steel"); the.add(tube(x, 0.12, -3.05, -2.75, 0.1, 0.1, 10), "dark"); } },
  flak: (the) => { the.add(hullOf([{ z: -0.22, w: 0.2, top: 0.14, low: -0.2, flat: 0.7 }, { z: 0.25, w: 0.24, top: 0.2, low: -0.2, flat: 0.7 }]), "ribs"); for (const x of [-0.1, 0.1]) for (const y of [-0.02, 0.1]) the.add(tube(x, y, -0.85, -0.15, 0.025, 0.035, 6), "steel"); },
};
const MADE = { ...MAKE, ...LARGE };

// How much larger or smaller than it is written above a ship is drawn, so that it is as long as it really is (kinds.js).
const sizeOf = (look) => Object.values(KINDS).find((k) => k.look === look)?.size || 1;
// The same for a ship out of a file (ships/fleetShips.js), with the mouths of its engines put on. `pictures`: it is painted by those.
const bakeFound = (key, ship, fine) => {
  const { long } = ship, plates = long < 4 ? 5 : 0.62 * Math.sqrt(49 / long), part = ship.parts[fine ? "near" : "far"], mouths = bake(key, { size: 1, make: (the) => { for (const { at, r, tint } of ship.engines) the.engine(at[0], at[1], at[2], r, 1, tint); } }), { shape: extra } = mouths, more = extra.attributes.position.count, all = part.points + more;
  const fill = (size, first, name) => { const list = new Float32Array(all * size); if (typeof first === "function") for (let n = 0; n < part.points; n += 1) list.set(first(n), n * size); else list.set(first); if (name) list.set(extra.attributes[name].array, part.points * size); else list.fill(9, part.points * size); return new THREE.BufferAttribute(list, size); };
  const shape = new THREE.BufferGeometry(), corners = new Uint32Array(part.corners.length + more); corners.set(part.corners); for (let n = 0; n < more; n += 1) corners[part.corners.length + n] = part.points + n;
  for (const [name, one] of [["position", fill(3, part.places, "position")], ["normal", fill(3, part.normals, "normal")], ["own", fill(1, part.own, "own")], ["paint", fill(3, part.tone, "paint")], ["how", fill(4, (n) => [part.rough[n], 0.5, plates, 0.62], "how")], ["uv", fill(2, part.uv)]]) shape.setAttribute(name, one);
  shape.setIndex(new THREE.BufferAttribute(corners, 1)); extra.dispose(); return { shape, engines: mouths.engines, lamps: ship.lamps.map(({ at, tint }) => ({ at: V(...at), size: long < 4 ? 0.09 : 0.45, tint })), muzzles: [], pictures: ship };
};
// One ship as one shape. `fine`: with all its small things. Gives { shape, engines, lamps, muzzles }: `engines` [{ at, r, long, tint }].
export const bake = (key, { make = MADE[key], fine = true, paints = {}, size = sizeOf(key) } = {}) => {
  if (!make) return bakeFound(key, fleetShip(key), fine);
  const dice = sameDice(key.length * 97 + key.charCodeAt(0)), solids = [], engines = [], lamps = [], muzzles = [], root = new THREE.Group(), kept = new Set(), spot = V();
  const into = (group) => { const it = {
    group, dice, parts: [], add: (shape, plate) => { solids.push({ shape, plate, group }); return shape; },
    blocks: (rows, plate) => { if (!fine) return; const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); for (const { at, turn = [0, 0, 0], size } of rows) solids.push({ shape: BOX(), plate, group, at: m.clone().compose(V(...at), q.setFromEuler(e.set(...turn)), V(...size)) }); },
    studs: (shape, count, size, where, plate) => it.blocks(studs(shape, dice, count, size, where), plate),
    beams: (rows, plate) => { const up = V(0, 1, 0); for (const { at, to, thick } of rows) { const a = V(...at), b = V(...to), way = b.clone().sub(a), long = way.length(); solids.push({ shape: BEAM(), plate, group, at: new THREE.Matrix4().compose(a.add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(up, way.divideScalar(long)), V(thick, long, thick)) }); } },
    lamp: (x, y, z, size, tint) => lamps.push({ at: V(x, y, z), size, tint, group }), muzzle: (x, y, z) => muzzles.push({ at: V(x, y, z), group }),
    part: () => { const g = new THREE.Group(), one = into(g); group.add(g); it.parts.push(one); return one; },
    engine: (x, y, z, r, long, tint) => { it.add(nozzle(x, y, z, r, r * 1.5), key.length && r > 0.3 ? "ribs" : "steel"); const disc = new THREE.CircleGeometry(r * 0.8, 20); disc.translate(x, y, z + r * 0.22); it.add(disc, "mouth"); engines.push({ at: V(x, y, z + r * 0.9), r, long, tint, group }); },
    core: (x, y, z, r) => { const ball = new THREE.SphereGeometry(r, 16, 10); ball.translate(x, y, z); it.add(ball, "charge"); },
  }; return it; };
  const made = make(into(root)); made?.opens?.(0); root.scale.setScalar(size); root.updateMatrixWorld(true);
  const flat = solids.map((one) => { const shape = one.shape.index ? one.shape.toNonIndexed() : one.shape; kept.add(one.shape).add(shape); return { ...one, shape, many: shape.attributes.position.count }; }), all = flat.reduce((sum, { many }) => sum + many, 0), at = new Float32Array(all * 3), way = new Float32Array(all * 3), paint = new Float32Array(all * 3), how = new Float32Array(all * 4), own = new Float32Array(all), m = new THREE.Matrix4(), turn = new THREE.Matrix3(); let n = 0;
  for (const { shape, plate, group, at: where } of flat) {
    const [colour, rough, metal, plates, seams, light = 0] = PLATES[plate], tint = paints[plate]?.paint || colour, p = shape.attributes.position, k = shape.attributes.normal; m.copy(group.matrixWorld); if (where) m.multiply(where); turn.getNormalMatrix(m);
    for (let i = 0; i < p.count; i += 1, n += 1) { spot.fromBufferAttribute(p, i).applyMatrix4(m).toArray(at, n * 3); spot.fromBufferAttribute(k, i).applyMatrix3(turn).normalize().toArray(way, n * 3); paint.set(tint, n * 3); how.set([rough, metal, plates, seams], n * 4); own[n] = light; }
  }
  for (const one of kept) one.dispose();
  const shape = new THREE.BufferGeometry(); for (const [name, list, size] of [["position", at, 3], ["normal", way, 3], ["paint", paint, 3], ["how", how, 4], ["own", own, 1]]) shape.setAttribute(name, new THREE.BufferAttribute(list, size));
  const placed = (one) => ({ ...one, at: one.at.applyMatrix4(one.group.matrixWorld) }); return { shape, engines: engines.map((one) => ({ ...placed(one), r: one.r * size })), lamps: lamps.map(placed), muzzles: muzzles.map(placed) };
};

export const FLASHES = 6;
// The one paint of them all. `state` of each: how hurt it is, a number of its own, how its engines burn, how warm its gun is. `cut`: only what lies on one side of this plane is there; `hot`: how hot the edge of that still is.
const paintOf = (all, pictures = null) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...all, ...pictures },
  vertexShader: `${pictures ? "varying vec2 uv_;" : ""} attribute vec3 paint, mark; attribute vec4 how, state, cut; attribute float own, hot; varying vec3 o, p, n, m, tint_; varying vec4 how_, state_, cut_; varying float own_, hot_; void main() { ${pictures ? "uv_ = uv;" : ""} o = position; m = normal; tint_ = own > 4.5 ? mark : paint; how_ = how; state_ = state; cut_ = cut; own_ = own; hot_ = hot; vec4 w = instanceMatrix * vec4(position, 1.); p = w.xyz; n = normalize(mat3(instanceMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `precision highp float; varying vec3 o, p, n, m, tint_; varying vec4 how_, state_, cut_; varying float own_, hot_; uniform vec3 sun, eye, earth, below; uniform float seconds, reach; uniform vec4 flash[${FLASHES}]; uniform vec3 flashTint[${FLASHES}]; uniform sampler2D near; uniform mat4 nearAt; ${NOISE} ${SEEN} ${pictures ? `varying vec2 uv_; ${PICTURED}` : ""}
  float seam(vec2 q, float wide) { vec2 f = abs(fract(q) - .5) * 2., d = fwidth(q) * 2.; vec2 s = smoothstep(1. - wide - d, 1. - wide + d * .5, f) * min(vec2(1.), wide * 1.6 / max(d, .0001)); return max(s.x, s.y); }
  float unshaded(vec3 at, vec3 face) { vec3 q = (nearAt * vec4(at + face * reach * .0022, 1.)).xyz * .5 + .5; vec2 e = min(q.xy, 1. - q.xy); float edge = smoothstep(0., .06, min(e.x, e.y)); if (edge <= 0. || q.z > 1.) return 1.; float sum = 0.; for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) sum += step(q.z - .0009, texture2D(near, q.xy + vec2(x, y) * .0006).r); return mix(1., sum / 9., edge); }
  void main() { vec3 a = abs(m), f = normalize(n), v = normalize(eye - p), own = vec3(0.); bool in_ = !gl_FrontFacing; if (in_) f = -f; float edge_ = 9.; vec3 tint = tint_; float rough_ = how_.x, metal = how_.y;
    ${pictures ? "{ vec3 face; pictured(uv_, p - eye, f, tint, rough_, metal, face, own); if (!in_) f = face; tint *= 1.75 * mix(.7, 1., smoothstep(-.7, .5, m.y)); if (own_ > 4.5) tint = mix(tint, tint_ * (.35 + 3.2 * dot(tint, vec3(.33))), .85); }" : ""}
    if (dot(cut_.xyz, cut_.xyz) > .01) { float size = how_.z > 3. ? 5. : 1.; edge_ = dot(o, cut_.xyz) - cut_.w + (cloudy(o * .45 * size + state_.y * 9., 4) - .5) * 5.5 / size; if (edge_ < 0.) discard; edge_ *= size; }
    vec2 q = (a.y > a.x && a.y > a.z ? o.xz : a.x > a.z ? o.zy : o.xy) * how_.z; vec2 cell = floor(q * vec2(1., 1.7)), part = floor(q * vec2(3., 4.1)); float tone = dice(vec3(cell, 3.)), small = dice(vec3(part, 7.)), far = max(fwidth(q.x), fwidth(q.y)), fine = 1. - smoothstep(.25, 1.2, far), dust = cloudy(o * how_.z * .7 + state_.y * 3., 4);
    vec3 c = tint * (1. + (tone - .5) * .34 + (small - .5) * .16 * fine + (dust - .5) * .5); float rough = clamp(rough_ + (tone - .5) * .18 + (dust - .5) * .2, .1, 1.), shut = max(seam(q * vec2(1., 1.7), .05), .6 * seam(q * vec2(3., 4.1), .06) * fine) * how_.w; c *= 1. - .6 * shut;
    // (Long streaks of dirt along the hull.)
    c *= 1. - .28 * smoothstep(.45, .8, cloudy(vec3(o.xy * how_.z * 1.6, o.z * how_.z * .12) + state_.y, 3));
    if (own_ > .5 && own_ < 1.5) ${pictures ? "own += windows(o, m) * step(state_.x * .9, dice(vec3(floor(o.z * .8), 8. + state_.y, 1.))) * 1.5;" : ""}
    ${pictures ? "else if (false)" : ""} { vec2 w = q * vec2(5., 4.), id = floor(w), k = fract(w) - .5; float on = step(.52, dice(vec3(id, 11.))) * step(.25, dice(vec3(floor(id / 5.), 5.))) * step(state_.x * .9, dice(vec3(floor(id / 3.), 8. + state_.y))), dot_ = mix(smoothstep(.42, .2, max(abs(k.x), abs(k.y) * 1.5)), .3, smoothstep(.5, 1.6, far * 6.)); own += vec3(1., .78, .5) * on * dot_ * (.5 + dice(vec3(id, 2.))) * 1.3; }
    else if (own_ > 1.5 && own_ < 2.5) own += vec3(1., .82, .55) * step(.16, fract(o.x * how_.z * .8)) * (1. - state_.x * .8) * 1.1;
    else if (own_ > 2.5 && own_ < 3.5) own += mix(vec3(.35, .65, 1.), vec3(1., .45, .12), step(.5, fract(state_.y * 1.))) * (.08 + 2.6 * state_.w * state_.w);
    else if (own_ > 3.5 && own_ < 4.5) own += tint_ * 4. + vec3(1., .85, .7) * (.06 + 1.6 * state_.z);
    // Where it has been hit it is black, and burns at the rim of that.
    float hurt = state_.x; if (hurt > .02) { float w = cloudy(o * (how_.z > 3. ? 2.2 : .34) + state_.y * 40., 5), line = 1. - hurt * .62, burnt = smoothstep(line - .1, line + .02, w), rim = smoothstep(line - .015, line + .015, w) * smoothstep(line + .07, line + .03, w), beat = .55 + .45 * wave(vec3(o.xy * .7, o.z * .7 + seconds * 2.3)); c *= 1. - .88 * burnt; rough = mix(rough, .95, burnt); float ember = cloudy(o * (how_.z > 3. ? 7. : 1.5) + state_.y * 7., 4), parts = smoothstep(.45, .7, cloudy(o * (how_.z > 3. ? 1.1 : .16) + state_.y * 21., 3)); own += vec3(1.5, .36, .05) * rim * beat * parts * smoothstep(.15, .6, hurt); own += (.25 + .75 * parts) * vec3(1., .3, .05) * smoothstep(line + .1, line + .2, w) * smoothstep(.52, .78, ember) * beat * 1.3; }
    if (in_) { float decks = max(step(.82, fract(o.y * 1.1)), step(.9, fract(o.z * .55))); c = vec3(.05) * (1. + decks * 2.); own *= .15; own += vec3(1.4, .34, .05) * hot_ * (.12 + .5 * decks) * (.4 + .9 * cloudy(o * .8 + seconds * .4, 3)) * exp(-edge_ * .22); }
    if (edge_ < 8.) own += (vec3(2.6, 1.1, .28) * exp(-edge_ * 3.2) + vec3(1.3, .28, .04) * exp(-edge_ * .8) * .6) * hot_;
    float nl = dot(f, sun), day = max(nl, 0.); if (day > 0.) day *= unshaded(p, normalize(n) * (in_ ? -1. : 1.)); float nv = max(dot(f, v), .001); vec3 h = normalize(sun + v); float g = rough * rough, nh = max(dot(f, h), 0.), t = nh * nh * (g * g - 1.) + 1., shine = min(g * g / (3.14159 * t * t) * .25 / max(.12, mix(nv, 1., g) * mix(day, 1., g)), 14.);
    vec3 back = mix(vec3(.04), c, metal), lift = back + (1. - back) * pow(1. - nv, 5.), light = vec3(1., .96, .88) * day * (c * (1. - .6 * metal) * 2.1 + lift * shine * 2.2);
    light += c * (vec3(.05, .06, .08) * (1. + .6 * f.y) + vec3(.035) * max(0., .4 + nl)) + lift * vec3(.05, .06, .08) * pow(1. - nv, 3.) + c * below * max(0., dot(f, earth) * .8 + .2) * .8;
    for (int k = 0; k < ${FLASHES}; k++) { if (flash[k].w <= 0.) continue; vec3 to = flash[k].xyz - p; float d = length(to), by = flash[k].w; light += flashTint[k] * (c + lift * .25) * max(0., dot(f, to / d) * .8 + .2) * by * by * 2.6 / (d * d + by * by * .08); }
    gl_FragColor = vec4(seenAs(light + own), 1.); }` });

const NEVER = new THREE.Vector4();
// Every kind there is in this battle, each near (with all its small things) and far. `begin`, then `put` for each that is seen, then `end`.
export const createHulls = (looks, most, all) => {
  const plain = paintOf(all), paints = [plain], group = new THREE.Group(), kinds = new Map();
  const listOf = (shape, room, paint) => { const g = shape, put = (name, size) => { const one = new THREE.InstancedBufferAttribute(new Float32Array(room * size), size); one.setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, one); return one; }, state = put("state", 4), cut = put("cut", 4), hot = put("hot", 1), mark = put("mark", 3), mesh = new THREE.InstancedMesh(g, paint, room); mesh.frustumCulled = false; mesh.count = 0; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); group.add(mesh); return { mesh, state, cut, hot, mark, room }; };
  for (const [key, make] of Object.entries(looks)) { const near = bake(key, make || {}), far = bake(key, { ...make, fine: false }), room = most(key), pictures = near.pictures && fleetPaint(near.pictures), paint = pictures ? paintOf(all, pictures.uniforms) : plain; if (pictures) paints.push(paint, pictures); kinds.set(key, { ...near, near: listOf(near.shape, Math.min(room, 60), paint), far: listOf(far.shape, room, paint) }); }
  return {
    group, kinds, begin: () => { for (const { near, far } of kinds.values()) { near.mesh.count = 0; far.mesh.count = 0; } },
    put: (key, matrix, { close = true, hurt = 0, seed = 0, burn = 0, warm = 0, cut = NEVER, hot = 0, mark = [1, 1, 1] }) => { const kind = kinds.get(key), list = close && kind.near.mesh.count < kind.near.room ? kind.near : kind.far, n = list.mesh.count; if (n >= list.room) return; list.mesh.count += 1; list.mesh.setMatrixAt(n, matrix); list.state.setXYZW(n, hurt, seed, burn, warm); list.cut.setXYZW(n, cut.x, cut.y, cut.z, cut.w); list.hot.setX(n, hot); list.mark.setXYZ(n, ...mark); },
    end: () => { for (const { near, far } of kinds.values()) for (const list of [near, far]) { const { count } = list.mesh; for (const one of [list.mesh.instanceMatrix, list.state, list.cut, list.hot, list.mark]) { one.clearUpdateRanges(); one.addUpdateRange(0, count * one.itemSize); one.needsUpdate = true; } } },
    dispose: () => { for (const { near, far } of kinds.values()) for (const list of [near, far]) { list.mesh.geometry.dispose(); list.mesh.dispose(); } for (const one of paints) one.dispose(); },
  };
};
// Which look a kind has, for whoever draws it.
export const lookOf = (kind) => KINDS[kind].look;
