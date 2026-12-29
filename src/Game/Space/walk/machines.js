/*! Open Historia — the small machines that keep an eye on a street: a robot on tracks and a drone over it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// How they look is machineShapes.js. Each goes round one plot, a robot in the road and a drone above it, and waits for whoever stands before it. They do nothing else. Metres, x east, z south.
import { Group, Mesh } from "three";
import { hash } from "../ground/land.js";
import { bladesShape, droneShape, patrolShape, ROTORS } from "./machineShapes.js";
import { hexagon } from "./plan.js";
import { createPatrol } from "../human/patrol.js";
import { partsOf } from "../parts/parts.js";

const SPEED = { patrol: 1.5, drone: 3.4 }, HIGH = 9.6, ROOM = 0.75, MOST = 6, SEEN = 170;
/** Round a plot, `part` of the way out to its corners, which are taken in a bend: { long, at(far) } with at() giving { x, z, turn } (0 looks along +z). */
export const roundPlot = (plot, part = 0.985, bend = 0.12) => {
  const corners = hexagon(plot, part), points = []; corners.forEach((p, n) => { const a = corners[(n + 5) % 6], c = corners[(n + 1) % 6], from = p.map((v, k) => v + (a[k] - v) * bend), to = p.map((v, k) => v + (c[k] - v) * bend); for (let k = 0; k <= 10; k += 1) { const t = k / 10; points.push([0, 1].map((q) => (1 - t) ** 2 * from[q] + 2 * t * (1 - t) * p[q] + t * t * to[q])); } });
  const far = [0]; for (let n = 1; n <= points.length; n += 1) { const [a, b] = [points[n - 1], points[n % points.length]]; far.push(far[n - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); } const long = far.at(-1);
  const spot = (d) => { const v = ((d % long) + long) % long; let n = 1; while (far[n] < v) n += 1; const [a, b] = [points[n - 1], points[n % points.length]], t = (v - far[n - 1]) / (far[n] - far[n - 1] || 1); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
  return { long, at(d) { const [x, z] = spot(d), [px, pz] = spot(d - 0.6), [qx, qz] = spot(d + 0.6); return { x, z, turn: Math.atan2(qx - px, qz - pz) }; } };
};
// How wide the crown of each kind of tree is (green.js KINDS), with its outermost leaves.
const CROWN = [1.05, 0.88, 0.94, 1.21, 1.05], WIDE = 0.65, ASIDE = 2;
/** The same way, a little aside wherever the crown of a tree hangs into it. */
export const pastTrees = (way, trees) => {
  const from = way.at(0), by = trees.filter((one) => !one.bush && Math.hypot(one.x - from.x, one.z - from.z) < way.long / 2 + 9), many = Math.ceil(way.long), step = way.long / many, sides = Array.from({ length: many }, (_, n) => {
    const { x, z, turn } = way.at(n * step), near = by.filter((one) => Math.hypot(one.x - x, one.z - z) < 9); let best = 0, most = -99;
    for (let k = 0; k <= ASIDE * 10; k += 1) for (const s of k ? [1, -1] : [1]) { const o = (s * k) / 10, px = x + Math.cos(turn) * o, pz = z - Math.sin(turn) * o, free = Math.min(0.4, ...near.map((one) => Math.hypot(one.x - px, one.z - pz) - one.r * CROWN[one.kind || 0] - WIDE)); if (free > most + 0.02) { most = free; best = o; } } return best;
  });
  const smooth = (rows) => rows.map((_, n) => { let sum = 0; for (let k = -3; k <= 3; k += 1) sum += rows[(n + k + many) % many]; return sum / 7; }), full = sides.map((_, n) => { let most = 0; for (let k = -4; k <= 4; k += 1) { const v = sides[(n + k + many) % many]; if (Math.abs(v) > Math.abs(most)) most = v; } return most; }), aside = smooth(smooth(full)), at = (d) => { const v = (((d / step) % many) + many) % many, n = Math.floor(v) % many, o = aside[n] + (aside[(n + 1) % many] - aside[n]) * (v % 1), p = way.at(d); return [p.x + Math.cos(p.turn) * o, p.z - Math.sin(p.turn) * o]; };
  return { long: way.long, at(d) { const [x, z] = at(d), [px, pz] = at(d - 0.6), [qx, qz] = at(d + 0.6); return { x, z, turn: Math.atan2(qx - px, qz - pz) }; } };
};
/** Which plots have one, and where it begins: [{ kind, plot, way, far }]. `solid`: only where nothing stands in its road. One robot for every four plots of homes and a drone for every six, at least one of each. */
export const roundsOf = (city, solid, trees = []) => {
  const homes = city.plots.filter((one) => one.what === "homes" || one.what === "port").map((one) => one.at), out = [], clear = (way) => { for (let d = 0; d < way.long; d += 1.2) { const { x, z } = way.at(d); for (const [a, b] of [[0, 0], [ROOM, 0], [-ROOM, 0], [0, ROOM], [0, -ROOM]]) if (solid.taken(x + a, z + b)) return false; } return true; };
  for (const [kind, each, part] of [["patrol", 4, 0.985], ["drone", 6, 0.999]]) { if (kind === "drone" && city.domes.length) break; // (Between domes there is no air to fly in.)
    const many = Math.min(MOST, Math.ceil(homes.length / each)), rows = [...homes].sort((a, b) => hash(a, each, 171) - hash(b, each, 171)); let had = 0; for (const plot of rows) { if (had >= many) break; if (out.some((one) => one.plot === plot)) continue; const round = roundPlot(plot, part), way = kind === "drone" && trees.length ? pastTrees(round, trees) : round; if (kind === "patrol" && !clear(way)) continue; out.push({ kind, plot, way, far: hash(plot, 1, 172) * way.long }); had += 1; } }
  return out;
};
const SHAPES = { patrol: patrolShape, drone: droneShape };
/** `stuff`: what the houses are drawn with (scene.js); `trees`: what a drone keeps clear of; `calm`: they stand where they are; `light(material)`: how the place lights what comes out of files (scene.js). The robot then gets the body of the owner's own one, as soon as that is there. */
export const createMachines = ({ town, city, solid, stuff, trees = [], calm = false, light = null }) => {
  const all = roundsOf(city, solid, trees).map((one) => ({ ...one, pace: 0, lean: 0, seconds: hash(one.plot, 2, 172) * 9, ...one.way.at(one.far) })), shapes = new Map(), shapeOf = (kind, make) => { if (!shapes.has(kind)) shapes.set(kind, make()); return shapes.get(kind); }, solidMesh = (shape) => { const mesh = new Mesh(shape, stuff); mesh.castShadow = mesh.receiveShadow = true; return mesh; };
  for (const one of all) { one.group = new Group(); one.group.rotation.order = "YXZ"; one.group.add(solidMesh(shapeOf(one.kind, SHAPES[one.kind]))); one.blades = one.kind === "drone" ? ROTORS.map(([x, z]) => { const mesh = solidMesh(shapeOf("blades", bladesShape)); mesh.position.set(x, 0, z); one.group.add(mesh); return mesh; }) : []; town.add(one.group); }
  // (The plain body stays where it is, unseen: it is what stops a shot, fight.js.)
  let gone = false, patrol = null; const robots = all.filter((one) => one.kind === "patrol");
  if (light && robots.length) partsOf("robots").then((set) => { if (gone) return; patrol = createPatrol(set, light); for (const one of robots) { one.group.children[0].visible = false; const { meshes, roll } = patrol.body(); one.roll = roll; one.group.add(...meshes); } }).catch((error) => console.warn("The patrol robots keep their plain bodies", error));
  return {
    all,
    /** `me`: where he is; `others`: [{ x, z }], everybody else on foot. */
    step(dt, me, others) {
      for (const one of all) {
        const near = Math.hypot(one.x - me.x, one.z - me.z) < SEEN, sin = Math.sin(one.turn), cos = Math.cos(one.turn), waits = one.kind === "patrol" && near && [me, ...others].some((who) => { const x = who.x - one.x, z = who.z - one.z, ahead = x * sin + z * cos; return ahead > 0 && ahead < 2.6 && Math.abs(x * cos - z * sin) < 1.0; });
        one.group.visible = near; one.pace += Math.max(-3 * dt, Math.min(0.9 * dt, (waits || calm ? 0 : SPEED[one.kind]) - one.pace)); one.far += one.pace * dt; one.seconds += dt; const was = one.turn; Object.assign(one, one.way.at(one.far)); if (!near) continue;
        if (one.pace > 1e-4) one.roll?.(one.far); const flies = one.kind === "drone"; one.group.position.set(one.x, flies ? HIGH + (calm ? 0 : 0.16 * Math.sin(one.seconds * 1.3)) : 0, one.z);
        // (It leans into its bends, and its nose hangs a little.)
        if (flies && dt > 0 && !calm) { const bend = Math.atan2(Math.sin(one.turn - was), Math.cos(one.turn - was)) / dt; one.lean += (Math.max(-0.35, Math.min(0.35, -bend * 0.5)) - one.lean) * Math.min(1, dt * 2); one.blades.forEach((mesh, n) => { mesh.rotation.y += (n === 0 || n === 3 ? 1 : -1) * 41 * dt; }); } one.group.rotation.set(flies ? 0.07 : 0, one.turn, one.lean);
      }
    },
    /** Where he ends up who would stand at x, z: not in one of them. */
    clear(x, z) { for (const one of all) if (one.kind === "patrol") { const dx = x - one.x, dz = z - one.z, far = Math.hypot(dx, dz); if (far < ROOM && far > 1e-4) return { x: one.x + (dx / far) * ROOM, z: one.z + (dz / far) * ROOM }; } return { x, z }; },
    dispose() { gone = true; patrol?.dispose(); for (const one of all) one.group.removeFromParent(); for (const one of shapes.values()) one.dispose(); },
  };
};
