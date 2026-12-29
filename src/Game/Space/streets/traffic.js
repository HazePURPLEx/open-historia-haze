/*! Open Historia — cars, cabs and buses in the streets of a real town © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// ways.js says how they drive, walk/vehicles.js what they look like. Only so many as are to be seen from the street are there, round him; whoever is far behind goes, and another comes in far ahead.
import { createVehicles } from "../walk/vehicles.js";
import { customsAt } from "./customs.js";
import { createNearby } from "./nearby.js";
import { offNet } from "./pieces.js";
import { createWays, netOf } from "./ways.js";

const MANY_CARS = 44, NEAR = 70, FAR = 250, OUT = 330;
const COLOURS = ["#7d1418", "#26364e", "#9da2a6", "#c9ccce", "#121416", "#dfe0dd", "#27405e", "#4a4d50"], PLAIN = [["hatch", 0], ["hatch", 3], ["hatch", 6], ["saloon", 1], ["saloon", 4], ["saloon", 2], ["tall", 2], ["tall", 7], ["tall", 5], ["van", 5], ["van", 6]].map(([kind, n]) => [kind, COLOURS[n]]), LONDON = [["cab"], ["cab"], ["cab"], ["bus"], ["bus"]];
/** Two nets as one, which nowhere meet: those on foot go by the roads and by the footpaths of a square, and nobody has to step off the one to get to the other. */
const joined = (a, b) => { const by = a.edges.length, nodes = new Map(a.nodes); for (const [k, list] of b.nodes) nodes.set(`foot/${k}`, list.map(([id, end]) => [id + by, end])); return { edges: [...a.edges, ...b.edges.map((edge) => ({ ...edge, ends: edge.ends.map((k) => `foot/${k}`) }))], nodes }; };
/** `folk`: strollers.js, who go by the same net of streets, or null. */
export const createTraffic = (radius, shadows = true, folk = null) => {
  const fleet = createVehicles({ sharp: 1024 }), made = new Map(), kinds = {}; let near = null, ways = null, corner = [0, 0], wide = 1, here = null, was = "", time = 0;
  // (All of one kind and colour are one thing to draw.)
  for (const [kind, colour] of [...PLAIN, ["cab"], ["bus"]]) { const name = `${kind}${colour || ""}`; if (kinds[name]) continue; const group = fleet.make(kind, colour); group.updateMatrixWorld(true); kinds[name] = { shapes: group.children.map((mesh) => { let shape = mesh.geometry; if (mesh.position.y || mesh.scale.x !== 1) { shape = shape.clone().applyMatrix4(mesh.matrixWorld); made.set(name, shape); } return [shape, mesh.material, mesh.castShadow, mesh.renderOrder]; }), most: kind === "cab" || kind === "bus" ? 14 : 9 }; }
  near = createNearby(kinds, shadows); const up = [0, 0, 0], X = [0, 0, 0], Z = [0, 0, 0], P = [0, 0, 0];
  const show = () => { offNet(corner[0] + here[0] / wide, corner[1] + here[1] / wide, up); near.begin(up.map((v) => v * radius)); for (const car of ways?.cars || []) { offNet(corner[0] + car.x / wide, corner[1] + car.z / wide, up); const l = Math.hypot(up[0], up[2]) || 1, east = [up[2] / l, 0, -up[0] / l], south = [east[1] * up[2] - east[2] * up[1], east[2] * up[0] - east[0] * up[2], east[0] * up[1] - east[1] * up[0]], y = radius + car.y + 0.02, k = 1 / Math.hypot(1, car.rise); let Y = up; for (let q = 0; q < 3; q += 1) { P[q] = up[q] * y; X[q] = (east[q] * car.dx + south[q] * car.dz + up[q] * car.rise) * k; Z[q] = south[q] * car.dx - east[q] * car.dz; } Y = [Z[1] * X[2] - Z[2] * X[1], Z[2] * X[0] - Z[0] * X[2], Z[0] * X[1] - Z[1] * X[0]]; near.put(car.name, P, X, Y, Z); } near.done(); };
  return {
    near,
    /** Which pieces are there in full: [{ i, j, wide, ways }]; the same ones again change nothing. */
    over(pieces, off = () => 9) { const name = pieces.map(({ i, j }) => `${i}/${j}`).sort().join(); if (name === was) return; was = name; ways = null; if (!pieces.length) { folk?.over(null); return; } const [first] = pieces, walks = []; corner = [first.i, first.j]; wide = first.wide; const lines = []; for (const { i, j, ways: its } of pieces) { const ox = (i - first.i) * wide, oz = (j - first.j) * wide; for (let n = 0; n + 1 < its.starts.length; n += 1) { const points = its.points.slice(its.starts[n] * 3, its.starts[n + 1] * 3); for (let m = 0; m < points.length; m += 3) { points[m] += ox; points[m + 1] += oz; } (its.kinds[n * 3 + 2] === 2 ? walks : lines).push({ half: its.kinds[n * 3], one: its.kinds[n * 3 + 1] > 0, big: its.kinds[n * 3 + 2] > 0, points }); } } const net = netOf(lines); ways = createWays(net, { left: customsAt(first.i, first.j).left }); folk?.over(joined(net, netOf(walks)), (x, z) => off(corner[0] + x / wide, corner[1] + z / wide)); },
    /** `a`, `b`: where he is on the net of pieces; `dt`: seconds; `foot`: he stands in the street. */
    step(a, b, dt, foot, set = null) {
      if (!ways) { near.begin(null); return; } here = [(a - corner[0]) * wide, (b - corner[1]) * wide]; const { cars } = ways, first = !cars.length; for (const car of [...cars]) if (car.gone || Math.hypot(car.x - here[0], car.z - here[1]) > OUT) ways.leave(car);
      const { london } = customsAt(Math.floor(a), Math.floor(b)); for (let n = cars.length, tries = 0; n < MANY_CARS && tries < (first ? MANY_CARS * 2 : 1); tries += 1) { const pick = Math.floor(((time * 7.31 + tries * 0.618 + n * 0.37) % 1) * 1000), list = london && pick % 5 < 2 ? LONDON : PLAIN, [kind, colour] = list[Math.floor(pick / 5) % list.length]; if (ways.enter(here[0], here[1], first ? 9 : NEAR * 2, FAR, { name: `${kind}${colour || ""}`, long: fleet.size(kind).long })) n += 1; }
      time += dt; ways.step(Math.min(dt, 0.1), foot ? { x: here[0], z: here[1] } : null); show(); if (set) folk?.step(dt, here, foot, (x, z, y) => { offNet(corner[0] + x / wide, corner[1] + z / wide, up); return set(up, y); });
    },
    /** Pushes somebody `r` round out of the cars: `x`, `z` metres in the piece (i, j). */
    clear(i, j, x, z, r) { if (!ways) return [x, z]; const ox = (i - corner[0]) * wide, oz = (j - corner[1]) * wide; for (const car of ways.cars) { const px = x + ox - car.x, pz = z + oz - car.z, u = px * car.dx + pz * car.dz, v = -px * car.dz + pz * car.dx, half = car.long / 2 + r, side = (car.long > 8 ? 1.27 : 0.93) + r; if (Math.abs(u) >= half || Math.abs(v) >= side) continue; const du = half - Math.abs(u), dv = side - Math.abs(v), mu = du < dv ? Math.sign(u) * du : 0, mv = du < dv ? 0 : Math.sign(v) * dv; x += mu * car.dx - mv * car.dz; z += mu * car.dz + mv * car.dx; } if (!folk) return [x, z]; const [px, pz] = folk.clear(x + ox, z + oz, r); return [px - ox, pz - oz]; },
    dispose() { near.dispose(); for (const shape of made.values()) shape.dispose(); fleet.dispose(); },
  };
};
