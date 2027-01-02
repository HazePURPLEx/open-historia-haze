/*! Open Historia — the Mirror Shore, as it would look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// An armoured shore round a whole star (one in size, at its middle): continents of six-sided mirrors, dark steel outside and bright as the star within, with its fire in every joint between them. Open water
// lies between the continents, and four great roads cross it.
import * as THREE from "three";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { HEART, hull, leant, lights, many, shared, workOf } from "../../works/real/kit.js";
import { armour } from "../../made/ships/armour.js";
import { forge, IS } from "../../made/ships/forge.js";

const OUT = 1.85, FINE = 17;
const ROADS = [[0.2, 0.95, 0.25], [0.86, 0.3, -0.42], [-0.5, 0.42, 0.76], [-0.3, 0.5, -0.81]].map((v) => new THREE.Vector3(...v).normalize());
// One mirror: a shallow six-sided pan with a cut rim and its floor sunk. (Its flat sides look along x.)
const pan = () => { const g = new THREE.LatheGeometry([[0, 0], [0.96, 0], [1, 0.62], [0.9, 1], [0.82, 1], [0.66, 0.84], [0, 0.86]].map(([r, y]) => new THREE.Vector2(r, y)), 6).toNonIndexed(); g.computeVertexNormals(); return g; };
let tower = null, deck = null;
const towers = () => { const F = forge({ metre: 1 / 1000, dice: sameDice(5) }), B = F.frame([0, 0, 0], [1, 0, 0], [0, 1, 0]); F.turned([0, 0, 0], [0, 1, 0], [[0, 190, IS.works], [60, 170, IS.plate], [66, 120, IS.works], [150, 104, IS.plate], [156, 70, IS.works]], { many: 6 }); F.mast(F.at(B, 0, 0, 150), 850); return F.done(); };

// What stands on the floor of some: two raised decks with windows and louvres, machines between them and a gun.
const decks = () => { const F = forge({ metre: 1 / 1000, dice: sameDice(8) }), B = F.frame([0, 0, 0], [1, 0, 0], [0, 1, 0]); F.block(B, -150, 60, 420, 300, 0, 60, { cut: 30 }); F.block(B, -190, 80, 220, 170, 60, 130, { cut: 26 }); F.block(B, 220, -140, 300, 220, 0, 46, { cut: 20 }); F.machines(F.at(B, 210, 190), 330, 330, { many: 14, high: 50 }); F.machines(F.at(B, -210, -250), 420, 200, { many: 12, high: 40 }); F.louvres(F.at(B, 220, -140, 46), 0, 0, 200, 140); for (const y of [-60, 0, 60]) F.windows(F.at(B, -40, 60 + y, 60), 0, 0, 60, 14); F.gun(F.at(B, -190, 80, 130, 0.6), 90, { barrels: 2, long: 2.6 }); return F.done(); };

export const createShore = () => {
  const all = shared(), dice = sameDice(63), g = new THREE.IcosahedronGeometry(1, FINE), p = g.attributes.position, knots = new Map(), ties = new Map(), name = (n) => [p.getX(n), p.getY(n), p.getZ(n)].map((v) => (Math.round(v * 1000) / 1000 + 0).toFixed(3)).join(" ");
  for (let n = 0; n < p.count; n += 3) { const three = [n, n + 1, n + 2].map((k) => { const key = name(k); if (!knots.has(key)) knots.set(key, { way: new THREE.Vector3(p.getX(k), p.getY(k), p.getZ(k)), by: [] }); return key; }); for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const key = [three[a], three[b]].sort().join("|"); ties.set(key, [knots.get(three[a]), knots.get(three[b])]); } } g.dispose();
  for (const [a, b] of ties.values()) { a.by.push(b); b.by.push(a); }
  const bare = ({ x, y, z }) => Math.sin(x * 2.7 + 1.3) * Math.cos(y * 3.4 + 0.4) + 0.7 * Math.sin(z * 4.3 + y * 2.1) + 0.45 * Math.sin(x * 7.9 - z * 6.7 + 2) * Math.cos(y * 8.3) < -0.4;
  const mirrors = [], spires = [], built = [], lamps = [], at = (way, by = OUT) => way.clone().multiplyScalar(by).toArray();
  for (const one of knots.values()) one.open = (bare(one.way) && !ROADS.some((road) => Math.abs(road.dot(one.way)) < 0.034)) || dice() < 0.025;
  for (const { way, by, open } of knots.values()) {
    if (open) continue; const near = by.reduce((sum, { way: to }) => sum + to.distanceTo(way), 0) / by.length, x = by[0].way.clone().sub(way); x.addScaledVector(way, -x.dot(way)).normalize(); const e = new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, way, x.clone().cross(way))), turn = [e.x, e.y, e.z], wide = (near * OUT * 0.962) / 1.732, coast = by.some(({ open: gone }) => gone);
    mirrors.push({ at: at(way, OUT - 0.008 + 0.012 * dice()), turn, size: [wide, 0.016 + 0.014 * dice() ** 3, wide] });
    if (dice() < (coast ? 0.10 : 0.035)) { const tall = 0.10 + 0.13 * dice() ** 2; spires.push({ at: at(way, OUT + 0.01), turn, size: [tall, tall, tall] }); if (tall > 0.14) lamps.push({ at: at(way, OUT + tall), size: 0.03, tint: [1, 0.35, 0.22] }); } else if (dice() < 0.42) built.push({ at: at(way, OUT + 0.012), turn, size: [wide * 1.32, wide * 1.1, wide * 1.32] }); else if (coast && dice() < 0.12) lamps.push({ at: at(way, OUT + 0.02), size: 0.035, tint: [0.6, 0.82, 1] });
  }
  // (`gleam`: a band of light that goes over the mirrors from below to above, -1 to 1; off beyond that. `m`: which way a face looks; those that look sideways are the joints.)
  const gleam = { value: -9 }, glass = hull(all, { uniforms: { gleam }, paint: [0.20, 0.205, 0.215], rough: 0.38, metal: 0.7, plates: 46, seams: 0.5, lamps: 5, lamp: [0.5, 0.76, 1], round: true, grow: "o.y * .27 + .5", bare: true, more: `{ vec3 up_ = normalize(o); float out_ = dot(normalize(m), up_), whole_ = dice(floor(o * 3.1) + 6.), side_ = 1. - smoothstep(.1, .5, abs(out_));
      if (out_ < -.5) { own = tint * vec3(1.05, .90, .66) * (.66 + .22 * tone) * (.30 + max(dot(f, toSun), 0.)); lamps_ = 0.; } else { own += tint * vec3(1.05, .58, .22) * side_ * 2.4 + (c + .008) * vec3(.62, .74, .95) * (.10 + .30 * whole_ + .22 * f.y) + vec3(.30, .48, .75) * pow(1. - max(dot(f, v), 0.), 4.) * .30; lamps_ = 1. - side_; }
      own += vec3(.8, .92, 1.) * 2.6 * exp(-pow((up_.y - gleam + (whole_ - .5) * .06) / .085, 2.)); }` });
  const metal = armour(all, { pale: 1.7, head: "uniform float charge;", uniforms: { charge: { value: 0.6 } }, more: "own += c * vec3(.4, .6, .95) * .5;" });
  const shell = new THREE.Group(); shell.add(many(pan(), glass, mirrors), many(tower ||= towers(), metal, spires), many(deck ||= decks(), metal, built), lights(all, lamps));
  glass.fragmentShader = glass.fragmentShader.replace("precision highp float;", "precision highp float; uniform float gleam;");
  const work = workOf(all, [HEART(), leant([shell], 0.35, 0, 0.2)], { moves: (seconds) => { shell.rotation.y = seconds / 240; } }), { set } = work;
  work.set = ({ gleam: now = -9, ...more }) => { gleam.value = now; set(more); }; return work;
};
