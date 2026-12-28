/*! Open Historia — the Long Stone, as it would look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A mountain of metal that lies along x, its engine at the left. While it is thrown the engine burns.
import * as THREE from "three";
import { BEAM, BOX, hull, lights, many, plain, shared, workOf } from "../../works/real/kit.js";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { ground, lump, plume } from "./rock.js";

export const createStone = ({ metres = 0 } = {}) => {
  const all = shared(metres), burn = { value: 0 }, dice = sameDice(91), parts = [], beams = [], blocks = [], lamps = [], fires = [], steel = hull(all, { paint: [0.24, 0.25, 0.27], plates: 22, seams: 0.7, lamps: 3, grow: "-o.x * .55 + .25" }), dark = hull(all, { paint: [0.07, 0.072, 0.08], plates: 30, seams: 0.6, grow: "-o.x * .55 + .25" });
  const rock = lump(dice, [1.1, 0.34, 0.33], [0.3, 0.15, 0.06], 96, 26); rock.translate(0.28, 0, 0); parts.push(plain(rock, ground(all, { paint: [0.2, 0.165, 0.14], other: [0.1, 0.09, 0.085], shine: 0.8, by: 3.4 })));
  // Straps round its waist, and the frame that holds the engine to it.
  for (const [x, r] of [[-0.42, 0.4], [-0.1, 0.44]]) { const g = new THREE.TorusGeometry(r, 0.012, 6, 90); g.rotateY(Math.PI / 2); g.scale(2.4, 1, 1); g.translate(x, 0, 0); parts.push(plain(g, steel)); for (let n = 0; n < 16; n += 1) { const a = (n / 16) * Math.PI * 2; blocks.push({ at: [x, Math.cos(a) * r, Math.sin(a) * r], turn: [a, 0, 0], size: [0.07, 0.035, 0.05] }); if (n % 2) lamps.push({ at: [x, Math.cos(a) * (r + 0.02), Math.sin(a) * (r + 0.02)], size: 0.04, tint: [1, 0.62, 0.3] }); } }
  const at = (x, r, a) => [x, Math.cos(a) * r, Math.sin(a) * r]; for (let n = 0; n < 12; n += 1) { const a = (n / 12) * Math.PI * 2, b = ((n + 1) / 12) * Math.PI * 2; beams.push({ at: at(-0.42, 0.4, a), to: at(-1.0, 0.27, a), thick: 0.008 }, { at: at(-0.42, 0.4, a), to: at(-1.0, 0.27, b), thick: 0.0045 }, { at: at(-0.42, 0.4, b), to: at(-1.0, 0.27, a), thick: 0.0045 }, { at: at(-0.72, 0.333, a), to: at(-0.72, 0.333, b), thick: 0.006 }); }
  const drum = new THREE.CylinderGeometry(0.28, 0.3, 0.16, 12); drum.rotateZ(Math.PI / 2); drum.translate(-1.07, 0, 0); parts.push(plain(drum, steel)); for (let n = 0; n < 90; n += 1) { const a = dice() * 6.283; blocks.push({ at: at(-1.07 + (dice() - 0.5) * 0.14, 0.295, a), turn: [a, 0, 0], size: [0.02 + 0.04 * dice(), 0.02 + 0.03 * dice(), 0.02 + 0.03 * dice()] }); }
  for (let n = 0; n < 7; n += 1) { const a = (n / 6) * Math.PI * 2, r = n === 6 ? 0 : 0.185, [, y, z] = at(0, r, a), g = new THREE.CylinderGeometry(0.05, 0.078, 0.13, 22, 1, true); g.rotateZ(-Math.PI / 2); g.translate(-1.21, y, z); parts.push(plain(g, dark)); fires.push({ at: [-1.24, y, z], way: [-1, 0, 0], long: 1.15, wide: 0.13, from: 0.06, hot: 1.2 }); }
  parts.push(many(BEAM(), steel, beams), many(BOX(), steel, blocks), plume({ ...all, burn }, fires, { hue: [0.35, 0.5, 1], speed: 6, drive: "BURN" }), lights(all, lamps));
  parts.forEach((one) => { if (one.material.fragmentShader.includes("(BURN)")) { one.material.fragmentShader = `uniform float burn; ${one.material.fragmentShader.replace("(BURN)", "burn")}`.replace("uniform float burn; precision highp float;", "precision highp float; uniform float burn;"); } });
  const work = workOf(all, parts), { set } = work; work.set = ({ charge = 1, ...more }) => { burn.value = (more.built ?? 1) < 1 ? 0 : charge; set(more); }; return work;
};
