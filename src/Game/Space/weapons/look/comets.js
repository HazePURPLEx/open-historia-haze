/*! Open Historia — the Comet Rain, as it would look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Three comets on their way in, each held by a tug: a frame with claws in the ice, a tank and an engine. Their tails go away from the star.
import * as THREE from "three";
import { BEAM, BOX, hull, lights, many, plain, shared, workOf } from "../../works/real/kit.js";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { ground, lump, plume } from "./rock.js";

export const createComets = ({ metres = 0 } = {}) => {
  const all = shared(metres), dice = sameDice(58), parts = [], lamps = [], tails = [], dusty = [], fires = [], ice = ground(all, { paint: [0.15, 0.145, 0.145], other: [0.05, 0.05, 0.055], ice: 0.85, by: 3.2 }), steel = hull(all, { paint: [0.32, 0.31, 0.29], plates: 34, seams: 0.6, lamps: 2, grow: "o.x * .4 + .5" }), gold = hull(all, { paint: [0.5, 0.36, 0.14], plates: 26, seams: 0.5, rough: 0.3, metal: 0.8, grow: "o.x * .4 + .5" }), beams = [], tanks = [], blocks = [];
  for (const [x, y, z, r, lean] of [[0.12, -0.08, 0.35, 0.4, 0.5], [-0.72, 0.5, -0.5, 0.2, 0.2], [0.86, 0.6, -0.9, 0.17, 0.9]]) {
    const g = lump(dice, [r * 1.25, r * 0.92, r], [0.34, 0.14, 0.05], r > 0.3 ? 64 : 34); g.rotateZ(lean); g.translate(x, y, z); parts.push(plain(g, ice));
    tails.push({ at: [x, y, z], long: 4.6 * r + 0.9, wide: r * 2.1, from: r * 0.85, hot: 0.75 }); dusty.push({ at: [x, y, z], long: 3.4 * r + 0.5, wide: r * 3.1, from: r * 0.9, hot: 0.5 });
    // The tug, on the side towards him and the star.
    const out = new THREE.Vector3(-0.45, 0.42, 0.8).normalize(), side = new THREE.Vector3(0.75, 0.66, 0.08).normalize(), up = out.clone().cross(side), at = (a, b, c) => [x + r * (out.x * a + side.x * b + up.x * c), y + r * (out.y * a + side.y * b + up.y * c), z + r * (out.z * a + side.z * b + up.z * c)];
    for (let n = 0; n < 6; n += 1) { const a = (n / 6) * Math.PI * 2, b = a + Math.PI / 3, c = Math.cos(a), s = Math.sin(a), C = Math.cos(b), S = Math.sin(b); beams.push({ at: at(1.3, c * 0.17, s * 0.17), to: at(1.13, c * 0.42, s * 0.42), thick: r * 0.016 }, { at: at(1.13, c * 0.42, s * 0.42), to: at(0.72, c * 0.56, s * 0.56), thick: r * 0.012 }, { at: at(1.13, c * 0.42, s * 0.42), to: at(1.13, C * 0.42, S * 0.42), thick: r * 0.009 }, { at: at(1.3, c * 0.17, s * 0.17), to: at(1.7, c * 0.17, s * 0.17), thick: r * 0.01 }, { at: at(1.3, c * 0.17, s * 0.17), to: at(1.7, C * 0.17, S * 0.17), thick: r * 0.007 }); if (n % 2) tanks.push({ at: at(1.5, c * 0.13, s * 0.13), way: out.toArray(), size: [r * 0.085, r * 0.3, r * 0.085] }); blocks.push({ at: at(1.13, c * 0.42, s * 0.42), size: r * 0.05 }); lamps.push({ at: at(1.18, c * 0.42, s * 0.42), size: r * 0.09, tint: n % 2 ? [1, 0.4, 0.25] : [0.8, 0.9, 1] }); }
    blocks.push({ at: at(1.72, 0, 0), size: r * 0.2 }); lamps.push({ at: at(1.95, 0, 0), size: r * 0.55, tint: [0.45, 0.7, 1] }); fires.push({ at: at(1.84, 0, 0), way: out.toArray(), long: r * 1.5, wide: r * 0.16, from: r * 0.05, hot: 1.3 });
  }
  parts.push(many(BEAM(), steel, beams), many(new THREE.CylinderGeometry(1, 1, 1, 16), gold, tanks), many(BOX(), steel, blocks), plume(all, dusty, { hue: [0.42, 0.36, 0.27], heart: [0, 0, 0], speed: 0.25, soft: 1.5 }), plume(all, tails, { hue: [0.3, 0.52, 0.72], heart: [0.12, 0.18, 0.2], speed: 0.35 }), plume(all, fires, { speed: 5 }), lights(all, lamps)); return workOf(all, parts);
};
