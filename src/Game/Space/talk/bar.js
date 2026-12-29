/*! Open Historia — a small bar, a back alley and a front door in a city he walks through © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Built like the rest of the city (walk/shapes.js) and drawn with its material. Each is made round 0, looking along z, and set down on its spot (spots.js).
// Metres. Gives { mesh, solid: what stands in his way, lights, stands: where people stand, `turn` the way they look }.
import { Matrix4, Mesh } from "three";
import { hash } from "../ground/land.js";
import { builder, circle, KIND } from "../walk/shapes.js";
import { SHIPPED } from "../human/tones.js";
import { ALLEY, fromSpot } from "./spots.js";

const { printed, panel, metal, lamp, wood, water, paint, grass, trodden } = KIND, OAK = "#8a5a35", DARK_WOOD = "#4a2f1f", STEEL = "#8d9499", BRASS = "#b98a45", INK = "#24282c";
const setDown = (spot, b, held, lights, stands, wet = null) => {
  const mesh = new Mesh(b.done(), held), put = new Matrix4().makeRotationY(spot.turn).setPosition(spot.x, 0, spot.z), solid = mesh.geometry.clone().applyMatrix4(put); mesh.position.set(spot.x, 0, spot.z); mesh.rotation.y = spot.turn; mesh.castShadow = mesh.receiveShadow = true;
  if (wet) { const pool = new Mesh(wet.done(), held); pool.receiveShadow = true; mesh.add(pool); } mesh.updateMatrixWorld(true);
  return { mesh, solid: { position: solid.attributes.position.array, stuff: solid.attributes.stuff.array, index: solid.index.array }, lights: lights.map(({ x, z, ...one }) => ({ ...one, ...fromSpot(spot, x, z) })), stands: Object.fromEntries(Object.entries(stands).map(([key, [x, z, turn]]) => [key, { ...fromSpot(spot, x, z), turn: spot.turn + turn }])), dispose() { mesh.removeFromParent(); mesh.traverse((one) => one.geometry?.dispose()); solid.dispose(); } };
};

const BOTTLES = ["#7a3a0c", "#1f4a28", "#a3611a", "#6e1616", "#2b4654", "#c8a45a", "#4a2208", "#b9c4bd"];
const bottle = (b, x, y, z, n) => { const r = 0.034 + 0.012 * hash(n, 1, 21), h = 0.19 + 0.08 * hash(n, 2, 21); b.lathe(x, z, [[y, r], [y + h, r], [y + h + 0.05, 0.013], [y + h + 0.12, 0.013], [y + h + 0.121, 0.001]], paint, BOTTLES[Math.floor(hash(n, 3, 21) * BOTTLES.length)], { sides: 8 }); if (n % 3) b.lathe(x, z, [[y + h * 0.25, r + 0.0015], [y + h * 0.7, r + 0.0015]], paint, n % 2 ? "#d9ceb4" : "#a88d5a", { sides: 8 }); };
const glassware = (b, x, y, z) => b.lathe(x, z, [[y, 0.03], [y + 0.11, 0.036], [y + 0.11, 0.032], [y + 0.02, 0.027]], paint, "#c8d2d4", { sides: 10 });
const stool = (b, x, z) => { b.lathe(x, z, [[0.07, 0.2], [0.1, 0.18], [0.1, 0.03], [0.72, 0.03]], metal, BRASS, { sides: 14 }).lathe(x, z, [[0.72, 0.17], [0.74, 0.19], [0.8, 0.19], [0.82, 0.16], [0.82, 0.001]], paint, "#6e2b20", { sides: 18 }); };
const table = (b, x, z) => { b.lathe(x, z, [[0.07, 0.24], [0.09, 0.22], [0.09, 0.03], [0.71, 0.03]], metal, INK, { sides: 14 }).block(circle(x, z, 0.4, 28), 0.71, 0.75, wood, OAK, { under: true }); };
const chair = (b, x, z, turn) => {
  const c = Math.cos(turn), s = Math.sin(turn), at = (px, pz) => [x + px * c + pz * s, z - px * s + pz * c]; b.box(x, z, 0.21, 0.21, 0.44, 0.47, wood, OAK, { turn: -turn, r: 0.05 }); const [bx, bz] = at(0, -0.2); b.box(bx, bz, 0.2, 0.012, 0.66, 0.86, wood, OAK, { turn: -turn });
  for (const [px, pz, h] of [[-0.18, -0.2, 0.86], [0.18, -0.2, 0.86], [-0.18, 0.18, 0.44], [0.18, 0.18, 0.44]]) { const [lx, lz] = at(px, pz); b.bar([lx, 0.05, lz], [lx, h, lz], 0.013, metal, INK, { sides: 6 }); }
};
// The three letters over it, of bent glass tube.
const LETTERS = { B: [[[0, 0], [0, 1]], [[0, 1], [0.38, 1]], [[0.38, 1], [0.5, 0.88]], [[0.5, 0.88], [0.5, 0.65]], [[0.5, 0.65], [0.38, 0.53]], [[0, 0.53], [0.38, 0.53]], [[0.38, 0.53], [0.54, 0.4]], [[0.54, 0.4], [0.54, 0.13]], [[0.54, 0.13], [0.4, 0]], [[0.4, 0], [0, 0]]], A: [[[0, 0], [0.29, 1]], [[0.29, 1], [0.58, 0]], [[0.11, 0.36], [0.47, 0.36]]], R: [[[0, 0], [0, 1]], [[0, 1], [0.38, 1]], [[0.38, 1], [0.52, 0.86]], [[0.52, 0.86], [0.52, 0.63]], [[0.52, 0.63], [0.38, 0.5]], [[0.38, 0.5], [0, 0.5]], [[0.28, 0.5], [0.54, 0]]] };
const sign = (b, x, y, z, high) => { let at = x; for (const key of ["B", "A", "R"]) { for (const [[ax, ay], [bx, by]] of LETTERS[key]) b.bar([at + ax * high, y + ay * high, z], [at + bx * high, y + by * high, z], 0.02, lamp, "#ff8a2c", { sides: 8 }); at += high * 0.82; } };

/** Open to its terrace: a counter with stools, a wall of bottles, two tables under a string of bulbs. */
export const createBar = (spot, held) => {
  const b = builder(), hang = 3.05;
  b.box(0, 0, 4.4, 3.4, 0, 0.05, wood, "#7b5638").box(0, -3.15, 4.4, 0.14, 0, hang, printed, "#7d5a49"); for (const s of [-1, 1]) b.box(s * 4.28, -2.05, 0.12, 1.2, 0, hang, wood, DARK_WOOD);
  // the wall of bottles
  b.box(0, -2.86, 3.7, 0.16, 0, 0.95, wood, DARK_WOOD, { top: paint, lid: INK }).box(0, -2.99, 3.5, 0.02, 1.05, 2.6, paint, "#1c2023"); let n = 0;
  for (const y of [1.18, 1.62, 2.06]) { b.box(0, -2.86, 3.5, 0.13, y - 0.03, y, wood, OAK).box(0, -2.965, 3.45, 0.006, y + 0.02, y + 0.045, lamp, "#c9741f"); for (let x = -3.38; x < 3.4; x += 0.118) { n += 1; if (hash(n, 5, 21) > 0.12) bottle(b, x + 0.03 * hash(n, 6, 21), y, -2.85 + 0.05 * hash(n, 7, 21), n); } } for (const x of [-3.5, -1.17, 1.17, 3.5]) b.box(x, -2.86, 0.02, 0.13, 0.95, 2.62, wood, OAK);
  // the counter
  b.box(-0.55, -1.35, 2.85, 0.27, 0.05, 1.04, wood, OAK).box(-0.55, -1.32, 2.97, 0.36, 1.04, 1.1, paint, "#2c2622").box(-0.55, -1.045, 2.75, 0.012, 0.98, 1, lamp, "#c9741f").bar([-3.3, 0.2, -0.93], [2.2, 0.2, -0.93], 0.022, metal, BRASS, { sides: 10 }); for (const x of [-3.2, -0.55, 2.1]) b.bar([x, 0.2, -0.93], [x, 0.2, -1.08], 0.016, metal, BRASS);
  for (const x of [-2.75, -1.95, -1.15, 1.55]) stool(b, x, -0.55); for (let k = 0; k < 3; k += 1) b.bar([-2.9 + k * 0.13, 1.1, -1.42], [-2.9 + k * 0.13, 1.42, -1.42], 0.02, metal, BRASS, { sides: 10 }).bar([-2.9 + k * 0.13, 1.42, -1.42], [-2.9 + k * 0.13, 1.4, -1.33], 0.014, metal, BRASS).lathe(-2.9 + k * 0.13, -1.42, [[1.42, 0.018], [1.55, 0.022], [1.56, 0.001]], paint, ["#7a1f1a", "#20403a", "#caa24a"][k], { sides: 10 });
  for (const [x, z] of [[-2.3, -1.2], [-1.7, -1.15], [-1.5, -1.2], [0.3, -1.12], [0.95, -1.2]]) glassware(b, x, 1.1, z); bottle(b, 0.42, 1.1, -1.2, 40);
  // the roof over it, with its sign, and the bulbs over the terrace
  b.box(0, -1.75, 4.45, 1.6, hang, hang + 0.1, wood, DARK_WOOD).box(0, -0.18, 4.45, 0.04, hang - 0.16, hang + 0.24, wood, DARK_WOOD); for (const x of [-4.25, 4.25]) b.box(x, -0.25, 0.06, 0.06, 0, hang, wood, DARK_WOOD).box(x, 3.2, 0.05, 0.05, 0, 2.9, wood, DARK_WOOD); for (let x = -3.6; x < 4; x += 1.2) b.box(x, -1.75, 0.04, 1.55, hang - 0.1, hang, wood, OAK);
  sign(b, -0.9, hang + 0.34, -0.16, 0.72); for (const x of [-0.75, 0.75]) b.bar([x, hang + 0.2, -0.2], [x, hang + 0.42, -0.2], 0.012, metal, INK);
  const string = (from, to) => { const at = (t) => from.map((v, k) => v + (to[k] - v) * t - (k === 1 ? Math.sin(t * Math.PI) * 0.34 : 0)); for (let k = 0; k < 12; k += 1) { b.bar(at(k / 12), at((k + 1) / 12), 0.006, paint, INK, { sides: 4 }); if (k) { const [x, y, z] = at(k / 12); b.lathe(x, z, [[y - 0.11, 0.001], [y - 0.095, 0.022], [y - 0.07, 0.03], [y - 0.045, 0.022], [y - 0.02, 0.01]], lamp, "#ff9d42", { sides: 10 }); } } };
  string([-4.25, 2.95, -0.2], [-4.25, 2.88, 3.2]); string([4.25, 2.95, -0.2], [4.25, 2.88, 3.2]); string([-4.25, 2.88, 3.2], [4.25, 2.88, 3.2]); string([-4.25, 2.95, -0.2], [4.25, 2.88, 3.2]);
  for (const [x, z, chairs] of [[-2.55, 1.75, [0.4, 2.5, 4.4]], [2.45, 1.65, [1, 3.6]]]) { table(b, x, z); glassware(b, x + 0.12, 0.75, z - 0.08); b.lathe(x - 0.1, z + 0.06, [[0.75, 0.035], [0.8, 0.035], [0.8, 0.001]], lamp, "#d9771e", { sides: 10 }); for (const a of chairs) chair(b, x + Math.sin(a) * 0.72, z + Math.cos(a) * 0.72, a + Math.PI); }
  for (const s of [-1, 1]) b.box(s * 3.55, 3.05, 0.6, 0.22, 0, 0.5, printed, "#b8a68e", { r: 0.08, top: grass, lid: "#55762c" });
  const warm = { tint: "#ffbe85", reach: 9 }; return setDown(spot, b, held, [{ x: -1.6, y: 2.5, z: -1.9, ...warm, power: 11 }, { x: 1.8, y: 2.5, z: -1.9, ...warm, power: 11 }, { x: 0, y: 2.55, z: 1.3, ...warm, power: 13, reach: 11 }], { keeper: [-0.5, -2.15, 0], guest0: [0.35, -0.55, 0.35], guest1: [3.35, 0.75, -0.9], guest2: [-1.5, 1.7, -1.4], guest3: [1.35, 2.35, 2.6], guest4: [-3.4, 0.4, 1] });
};

/** A lane between two houses, with what is put out behind them. */
export const createAlley = (spot, held) => {
  const b = builder(), wet = builder(), half = spot.gap / 2, L = ALLEY.long, right = half - 0.06, left = -half + 0.06, crate = (x, z, r, y0, y1, turn, hex = SHIPPED.grey) => { b.box(x, z, r, r * 0.8, y0 + 0.03, y1 - 0.09, panel, hex, { turn, r: 0.03, luck: hash(Math.round(x * 90), Math.round(z * 90), 7) }).box(x, z, r + 0.015, r * 0.8 + 0.015, y1 - 0.09, y1, panel, hex, { turn, r: 0.03 }); const mid = (y0 + y1) / 2; b.box(x, z, r + 0.003, r * 0.8 + 0.003, mid, mid + 0.07, paint, SHIPPED.orange, { turn, r: 0.03 }); for (const e of [-0.6, 0.6]) b.box(x + Math.cos(turn) * e * r, z + Math.sin(turn) * e * r, 0.035, r * 0.8 + 0.03, y1 - 0.18, y1 - 0.03, metal, SHIPPED.dark, { turn }); for (const e of [-0.75, 0.75]) b.box(x + Math.cos(turn) * e * r, z + Math.sin(turn) * e * r, 0.05, r * 0.72, y0, y0 + 0.03, metal, SHIPPED.dark, { turn }); };
  // a back door with one lamp over it, a tube on the wall across from it, and what runs along the walls
  b.box(right, 0.6, 0.05, 0.62, 0, 2.3, metal, "#3a4046").box(right - 0.05, 0.6, 0.03, 0.52, 0.04, 2.2, paint, "#4d2c22").box(right - 0.1, 0.22, 0.03, 0.02, 1, 1.16, metal, STEEL).bar([right, 2.62, 0.6], [right - 0.32, 2.72, 0.6], 0.02, metal, INK).lathe(right - 0.34, 0.6, [[2.74, 0.03], [2.7, 0.13], [2.66, 0.15]], metal, INK, { sides: 14 }).lathe(right - 0.34, 0.6, [[2.6, 0.001], [2.62, 0.04], [2.67, 0.05]], lamp, "#ffb765", { sides: 12 });
  b.box(left + 0.06, -2.6, 0.04, 0.62, 2.7, 2.82, metal, INK).bar([left + 0.13, 2.74, -3.15], [left + 0.13, 2.74, -2.05], 0.018, lamp, "#7f9cc4", { sides: 8 });
  for (const [y, r, hex] of [[3.1, 0.09, STEEL], [3.36, 0.06, BRASS], [3.55, 0.05, INK]]) b.bar([right - 0.1, y, -L - 1], [right - 0.1, y, L + 1], r, metal, hex, { sides: 10 }); b.bar([right - 0.14, 0, -1.5], [right - 0.14, 3.1, -1.5], 0.08, metal, STEEL, { sides: 10 }); b.bar([left + 0.14, 0, 2.6], [left + 0.14, 7, 2.6], 0.07, metal, INK, { sides: 10 }); b.box(left + 0.16, 0.9, 0.16, 0.5, 2.2, 2.9, panel, "#9aa0a1"); for (const y of [2.3, 2.42, 2.54, 2.66, 2.78]) b.box(left + 0.33, 0.9, 0.012, 0.44, y, y + 0.03, metal, INK);
  for (const [z, sag] of [[-1.8, 0.5], [2.2, 0.35]]) for (let k = 0; k < 8; k += 1) { const at = (t) => [left + (right - left) * t, 4.6 - Math.sin(t * Math.PI) * sag, z + t * 0.6]; b.bar(at(k / 8), at((k + 1) / 8), 0.014, paint, INK, { sides: 4 }); }
  // bins, crates and a skip
  for (const z of [-2.4, -3.15]) b.box(left + 0.42, z, 0.3, 0.32, 0.08, 1.02, metal, SHIPPED.grey, { r: 0.06 }).box(left + 0.42, z, 0.33, 0.35, 1.02, 1.09, paint, SHIPPED.dark, { r: 0.06 });
  crate(left + 0.55, 1.35, 0.42, 0, 0.66, 0.12); crate(left + 0.5, 1.4, 0.38, 0.66, 1.26, -0.2, SHIPPED.white); crate(left + 1.3, 1.75, 0.34, 0, 0.55, 0.5, SHIPPED.grey); crate(left + 0.6, 0.45, 0.36, 0, 0.6, -0.08, SHIPPED.white); crate(right - 0.6, -2.55, 0.44, 0, 0.72, 0.25); crate(right - 0.55, -3.5, 0.4, 0, 0.66, -0.1, SHIPPED.grey); crate(right - 0.62, -2.6, 0.32, 0.72, 1.22, 0.5, SHIPPED.white);
  b.box(left + 0.8, 3.7, 0.7, 0.5, 0, 0.95, panel, SHIPPED.white, { r: 0.08, top: trodden, lid: "#3b332c" });
  wet.flat(circle(0.25, -0.9, 0.85, 20).map(([x, z], n) => [x + 0.12 * hash(n, 1, 5), z * 0.62 + 0.1 * hash(n, 2, 5)]), 0.012, water, "#ffffff"); wet.flat(circle(-0.5, 2.6, 0.5, 16).map(([x, z]) => [x, z * 0.9 + 0.2]), 0.012, water, "#ffffff");
  return setDown(spot, b, held, [{ x: right - 1.05, y: 2.5, z: 0.75, tint: "#ffbd80", power: 17, reach: 13 }], { dealer: [right - 0.62, -0.75, -Math.PI / 2 + 0.45] }, wet);
};

/** The way in to somebody's home: a porch before the wall of the house, a door and a lamp under its little roof. Whoever waits there stands at 0. */
export const createDoor = (spot, held) => {
  const b = builder(); b.box(0, -2, 1, 0.95, 0, 2.62, printed, "#b9a187").box(0, -1.04, 0.56, 0.03, 0, 2.24, metal, SHIPPED.dark).box(0, -1.02, 0.47, 0.03, 0.05, 2.15, panel, SHIPPED.white).box(0.36, -0.98, 0.02, 0.03, 0.95, 1.12, metal, STEEL).box(0, -1.3, 1.15, 1.75, 2.62, 2.74, panel, SHIPPED.white).box(0, -0.75, 0.6, 0.3, 0, 0.03, paint, "#5a4a3a");
  b.lathe(0, 0.12, [[2.62, 0.05], [2.58, 0.12], [2.53, 0.13]], metal, INK, { sides: 16 }).lathe(0, 0.12, [[2.45, 0.001], [2.47, 0.06], [2.53, 0.1]], lamp, "#ffb765", { sides: 16 });
  for (const s of [-1, 1]) b.bar([s * 1.05, 0, 0.35], [s * 1.05, 2.62, 0.35], 0.04, metal, INK, { sides: 10 }); b.box(-1.5, -1.35, 0.38, 0.38, 0, 0.5, printed, "#a5553c", { r: 0.1, top: grass, lid: "#55762c" });
  return setDown(spot, b, held, [{ x: 0, y: 2.35, z: 0.5, tint: "#ffc48c", power: 13, reach: 11 }], { home: [0, 0, 0] });
};
