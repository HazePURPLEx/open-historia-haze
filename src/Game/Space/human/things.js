/*! Open Historia — draws the things that stand about in a street of people's © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// They come out of the files of parts/parts.js once a street is there. All that one plot has of one set is one thing to draw, and only plots near him are drawn. `boxes` stands in for them in solid.js, from the first moment.
import { breathe } from "../ground/laidOut.js";
import { Mesh } from "three";
import { heap, partsOf } from "../parts/parts.js";
import { letGo } from "../walk/letGo.js";
import { builder, KIND } from "../walk/shapes.js";
import { hanging } from "./suits.js";
import { vehicles } from "./vehicles.js";

const REACH = 110, BASE = import.meta.env?.BASE_URL || "/";
/** The set of a row that is a suit on its hook (suits.js), and none of parts/parts.js. */
export const SUITS = "suits";
/** The set of a row that is a vehicle (vehicles.js); its name is the kind. */
export const VEHICLES = "vehicles";
// How much room each takes on the ground, half its width and depth, and its height, for those that stand in the way.
const ROOM = { "gun-base": [0.94, 0.92, 2.6], "utility-box": [0.46, 0.22, 1.12], bag: [0.24, 0.22, 0.55], crate: [0.26, 0.21, 0.5], container: [0.24, 0.32, 0.42], barrel: [0.25, 0.25, 0.88], "hand-truck": [0.29, 0.34, 1.4], gas: [0.17, 0.17, 0.55], barrier: [1.8, 0.42, 1.2], "crate-large": [1.18, 0.95, 1.32], crates: [0.70, 0.66, 0.93], "crate-rounds": [0.62, 0.60, 0.71], generator: [1.38, 1.17, 1.35], cells: [1.36, 0.93, 1.21], barrels: [1.33, 0.81, 1.29], tank: [1.18, 0.64, 1.04], lockers: [1.56, 1.19, 1.51], engine: [1.55, 1.09, 0.8], pipe: [1.56, 0.79, 0.95], radar: [1.43, 1.23, 2.1], aggregate: [0.92, 2.0, 1.95], crane: [1.14, 3.16, 3.4], cabin: [0.99, 1.21, 2.53], switches: [0.57, 0.8, 2.04], "stand-large": [1.69, 1.74, 2.24], "stand-small": [1.62, 1.3, 2.24], aerial: [0.62, 0.62, 2.6], ladder: [0.45, 0.45, 3.1], runabout: [1.05, 1.80, 1.9], cruiser: [1.26, 2.72, 2.5], loader: [0.95, 2.05, 2.3] };
/** What `things` (furnish.js) take up, as solid.js reads the shapes of a city. */
export const boxes = (things) => { const b = builder(); for (const { rows } of things) for (const { name, at, turn, scale = 1 } of rows) { const own = ROOM[name]; if (own && at[1] < 0.2) b.box(at[0], at[2], own[0] * scale, own[1] * scale, 0, Math.max(0.5, own[2] * scale), KIND.paint, "#000000", { turn: -turn }); } return b.done(); };

/** `town`: the group they are hung in; `light(material)`: how the place lights and fades what stands in it (scene.js); `then`: called as they come, so that shadows are drawn again. */
export const createThings = (town, things, { light = (one) => one, then = () => {}, dust } = {}) => {
  const held = [], groups = []; let gone = false, here = { x: 0, z: 0 }; const finely = [];
  const near = () => { for (const { mesh, x, z } of groups) mesh.visible = Math.hypot(x - here.x, z - here.z) < REACH; for (const one of finely) one.near(here.x, here.z, REACH); };
  const ready = things.length ? (async () => {
    // (Suits and vehicles are shaped finely, each from its own files.)
    const own = (which) => things.flatMap(({ rows }) => rows.filter(({ set }) => set === which)), suits = own(SUITS), stand = own(VEHICLES), coming = (made, what) => made.then((one) => { if (gone) { one.dispose(); return; } finely.push(one); town.add(...one.meshes); near(); then(); }).catch((error) => console.warn(`${what} didn't come`, error));
    const fine = [...(suits.length ? [coming(hanging(BASE, suits, { light, dust }), "The suits")] : []), ...[...new Set(stand.map(({ name }) => name))].map((kind) => coming(vehicles(BASE, kind, stand.filter(({ name }) => name === kind), { light, dust }), "The vehicles"))];
    const names = [...new Set(things.flatMap(({ rows }) => rows.map(({ set }) => set)))].filter((name) => name !== SUITS && name !== VEHICLES), sets = await Promise.all(names.map((name) => partsOf(name))); if (gone) return;
    // (One heap after the other, with a breath between: each is some tens of thousands of points.)
    for (const [n, name] of names.entries()) { const stuff = light(sets[n].stuff()); held.push(stuff); for (const { x, z, rows } of things) { const own = rows.filter(({ set, name: which }) => set === name && sets[n].get(which)); if (!own.length) continue; await breathe(); if (gone) return; const put = () => letGo(heap(own.map(({ name: which, ...row }) => ({ ...row, part: sets[n].get(which) }))), { lost: () => { if (gone) return; mesh.geometry.dispose(); mesh.geometry = put(); then(); } }), mesh = new Mesh(put(), stuff); mesh.castShadow = mesh.receiveShadow = true; groups.push({ mesh, x, z }); town.add(mesh); } } near(); then(); await Promise.all(fine);
  })().catch((error) => console.warn("The things in the street didn't come", error)) : Promise.resolve();
  return { ready, near(x, z) { here = { x, z }; near(); }, dispose() { gone = true; for (const one of finely) one.dispose(); for (const { mesh } of groups) { mesh.removeFromParent(); mesh.geometry.dispose(); } for (const one of held) one.dispose(); } };
};
