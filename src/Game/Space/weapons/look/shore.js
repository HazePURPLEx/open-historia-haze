/*! Open Historia — the Mirror Shore, as it would look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A net round a whole star (one in size, at its middle) with a mirror at every knot: pale and thin where the Cage of Light is dark and shut, so that the star is seen through it.
import * as THREE from "three";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { BEAM, HEART, hull, leant, lights, many, shared, workOf } from "../../works/real/kit.js";

const OUT = 1.85, FINE = 15;
export const createShore = () => {
  const all = shared(), dice = sameDice(63), g = new THREE.IcosahedronGeometry(1, FINE), p = g.attributes.position, knots = new Map(), ties = new Map(), name = (n) => [p.getX(n), p.getY(n), p.getZ(n)].map((v) => (Math.round(v * 1000) / 1000 + 0).toFixed(3)).join(" ");
  for (let n = 0; n < p.count; n += 3) { const three = [n, n + 1, n + 2].map((k) => { const key = name(k); if (!knots.has(key)) knots.set(key, [p.getX(k), p.getY(k), p.getZ(k)]); return key; }); for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const key = [three[a], three[b]].sort().join("|"); ties.set(key, [three[a], three[b]]); } } g.dispose();
  // (It lies in great belts and islands, with open water between them.)
  const bare = ([x, y, z]) => Math.sin(x * 2.7 + 1.3) * Math.cos(y * 3.4 + 0.4) + 0.7 * Math.sin(z * 4.3 + y * 2.1) + 0.45 * Math.sin(x * 7.9 - z * 6.7 + 2) * Math.cos(y * 8.3) < -0.42;
  const mirrors = [], blades = [], net = [], lamps = [], far = (key, by = OUT) => knots.get(key).map((v) => v * by); for (const way of knots.values()) { if (dice() < 0.06 || bare(way)) continue; mirrors.push({ at: way.map((v) => v * OUT), way, spin: dice() * 0.12, size: [0.062, 0.005, 0.062] }); if (dice() < 0.03) lamps.push({ at: way.map((v) => v * (OUT + 0.02)), size: 0.04, tint: [0.7, 0.88, 1] }); } for (const [a, b] of ties.values()) net.push({ at: far(a, OUT * 1.004), to: far(b, OUT * 1.004), thick: 0.002 });
  // (Out of every sixth mirror stands a mast, the shore's own guns and ears.)
  for (const { at, way } of mirrors) if (dice() < 0.05) blades.push({ at, to: way.map((v) => v * (OUT + 0.09 + 0.09 * dice())), thick: 0.0055 });
  // (`gleam`: a band of light that goes over the mirrors from below to above, -1 to 1; off beyond that.)
  const gleam = { value: -9 }, glass = hull(all, { uniforms: { gleam }, paint: [0.62, 0.7, 0.8], rough: 0.16, metal: 0.9, plates: 24, seams: 0.5, round: true, grow: "o.y * .27 + .5", bare: true, more: "if (dot(m, o) < 0.) { own = tint * vec3(.75, .88, 1.) * (.42 + .3 * tone) * max(dot(f, toSun), 0.); } else { own += vec3(.16, .25, .38) * (.35 + 1.1 * tone * tone) + vec3(.5, .7, 1.) * pow(1. - max(dot(f, v), 0.), 3.) * .35; } own += vec3(.8, .92, 1.) * 2.6 * exp(-pow((normalize(o).y - gleam + (tone - .5) * .12) / .085, 2.));" }), wire = hull(all, { paint: [0.5, 0.55, 0.62], plates: 20, round: true, grow: "o.y * .27 + .5" });
  const shell = new THREE.Group(); shell.add(many(new THREE.CylinderGeometry(1, 1, 1, 6), glass, mirrors), many(BEAM(), wire, net), many(BEAM(), wire, blades), lights(all, lamps));
  glass.fragmentShader = `uniform float gleam; ${glass.fragmentShader}`.replace("uniform float gleam; precision highp float;", "precision highp float; uniform float gleam;");
  const work = workOf(all, [HEART(), leant([shell], 0.35, 0, 0.2)], { moves: (seconds) => { shell.rotation.y = seconds / 240; } }), { set } = work;
  work.set = ({ gleam: at = -9, ...more }) => { gleam.value = at; set(more); }; return work;
};
