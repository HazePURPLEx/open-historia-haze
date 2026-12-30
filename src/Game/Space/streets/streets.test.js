/*! Open Historia — tests of the towns of the real Earth © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import Pbf from "pbf";
import { SphereGeometry } from "three";
import { groundOf } from "../fly/oddWorld.js";
import { bridgesOf, deckAt, decksOf, footingOf, keptOn } from "./bridges.js";
import { coarseShape, coarseSlowly } from "./coarse.js";
import { customsAt } from "./customs.js";
import { frontsIn, housesOf, MADE, madeOf, windowsOf } from "./houses.js";
import { LANDMARKS, marksIn, POINTED } from "./landmarks.js";
import { laid } from "./lying.js";
import { CITIES, hasStreets } from "./where.js";
import { crossings, KINDS, MANY, offNet, onNet, readPiece, roadsIn, wideOf } from "./pieces.js";
import { createPlans } from "./plans.js";
import { createPavements } from "./strollers.js";
import { createWays, netOf } from "./ways.js";
import { ROW, STANDS, standingOf, THINGS, waysOf } from "./written.js";

const R = 6371000, RAD = Math.PI / 180, net = (lng, lat) => { const c = Math.cos(lat * RAD); return onNet(Math.sin(lng * RAD) * c, Math.sin(lat * RAD), Math.cos(lng * RAD) * c); }, box = (x, z, w, d) => [x, z, x + w, z, x + w, z + d, x, z + d];
// A piece of a vector map, as OpenFreeMap sends it: layers { name: [{ type (2 line, 3 area), props, lines: [[x, z, …], …] in 4096ths }] }.
const tile = (layers) => {
  const pbf = new Pbf(), zig = (v) => (v << 1) ^ (v >> 31); for (const [name, features] of Object.entries(layers)) pbf.writeMessage(3, (_, p) => {
    const keys = [], values = [], at = (list, v) => { const n = list.indexOf(v); return n < 0 ? list.push(v) - 1 : n; }; p.writeVarintField(15, 2); p.writeStringField(1, name); for (const { type, props = {}, lines } of features) p.writeMessage(2, (__, f) => { const tags = Object.entries(props).flatMap(([k, v]) => [at(keys, k), at(values, v)]), shape = []; let x = 0, z = 0; for (const line of lines) { for (let n = 0; n < line.length; n += 2) { if (n === 0) shape.push(9); else if (n === 2) shape.push(((line.length / 2 - 1) << 3) | 2); shape.push(zig(line[n] - x), zig(line[n + 1] - z)); [x, z] = [line[n], line[n + 1]]; } if (type === 3) shape.push(15); } f.writePackedVarint(2, tags); f.writeVarintField(3, type); f.writePackedVarint(4, shape); }, null);
    for (const k of keys) p.writeStringField(3, k); for (const v of values) p.writeMessage(4, (__, q) => { if (typeof v === "string") q.writeStringField(1, v); else if (typeof v === "boolean") q.writeBooleanField(7, v); else q.writeDoubleField(3, v); }, null); p.writeVarintField(5, 4096);
  }, null); return pbf.finish();
};
const wide = 1520, empty = () => ({ houses: [], roads: [], greens: [], waters: [], basins: [], sands: [] }), flat = () => 10, good = (list) => list.every(Number.isFinite);

test("a place on the globe is found on the net of the map and back again", () => {
  for (const [lng, lat] of [[-0.1246, 51.5007], [139.7, 35.6], [-58.4, -34.6], [0, 0]]) { const [a, b] = net(lng, lat), [x, y, z] = offNet(a, b); assert.ok(Math.abs(Math.asin(y) / RAD - lat) < 1e-9 && Math.abs(Math.atan2(x, z) / RAD - lng) < 1e-9); } const [a, b] = net(-0.1246, 51.5007); assert.deepEqual([Math.floor(a), Math.floor(b)], [8186, 5448]); assert.ok(Math.abs(wideOf(5448, R) - 1521) < 3);
});
test("a piece of the map is read: houses with their heights, streets, a river and a fountain, and nothing that runs under the ground", () => {
  const piece = readPiece(tile({ building: [{ type: 3, props: { render_height: 20, render_min_height: 4, colour: "#aa3322" }, lines: [box(100, 100, 60, 40)] }, { type: 3, props: { render_height: 9, hide_3d: true }, lines: [box(300, 300, 60, 40)] }, { type: 3, lines: [box(500, 100, 40, 40)] }], transportation: [{ type: 2, props: { class: "primary", oneway: 1 }, lines: [[0, 2000, 4096, 2000]] }, { type: 2, props: { class: "minor", brunnel: "tunnel" }, lines: [[0, 1000, 4096, 1000]] }], water: [{ type: 3, props: { class: "river" }, lines: [box(0, 3000, 4096, 600)] }, { type: 3, props: { class: "lake" }, lines: [box(2000, 200, 90, 90)] }] }), 4096);
  assert.deepEqual(piece.houses.map(({ high, low, colour }) => [high, low, colour]), [[20, 4, "#aa3322"], [5, 0, null]]); assert.equal(piece.roads.length, 1); assert.equal(piece.roads[0].one, true); assert.equal(piece.waters.length, 1); assert.equal(piece.basins.length, 1); assert.deepEqual(readPiece(null, 1), empty());
});
test("a street is drawn by the line of its middle: how far to the side, which way, and where its kerb is", () => {
  const { data, edge } = roadsIn([{ kind: "minor", one: false, line: Float32Array.of(0, 50, 100, 50) }], 100, 100), at = (x, z) => (Math.floor(z) * 100 + Math.floor(x)), o = at(40, 52); assert.ok(Math.abs(Math.abs(data[o * 4]) - 2.5) < 1e-3); assert.equal(KINDS[data[o * 4 + 3]], "minor"); assert.ok(Math.abs(edge[o] - (2.5 - 3.75)) < 1e-3); assert.equal(data[at(40, 90) * 4 + 3], -1);
  assert.equal(crossings([{ kind: "minor", line: [0, 0, 10, 0, 20, 0] }, { kind: "minor", line: [10, 0, 10, 10] }]).length, 1); assert.equal(crossings([{ kind: "minor", line: [0, 0, 10, 0] }, { kind: "minor", line: [10, 0, 20, 0] }]).length, 0);
});
test("houses are whole: every point is a number, the same each time, and near by there is more to them", () => {
  const piece = { ...empty(), houses: [{ high: 11, low: 0, colour: null, rings: [box(20, 20, 9, 12)] }, { high: 18, low: 0, colour: "#a05040", rings: [box(60, 20, 30, 22)] }, { high: 70, low: 0, colour: null, rings: [box(120, 20, 40, 40), box(130, 30, 10, 10).reverse()] }, { high: 9, low: 5, colour: null, rings: [box(60, 80, 5, 22)] }].map((one) => ({ ...one, rings: one.rings.map((ring) => Float32Array.from(ring)) })) }, how = { i: 8186, j: 5448, wide, radius: R, ground: flat };
  const full = housesOf(piece, { ...how, full: true }), again = housesOf(piece, { ...how, full: true }), plain = housesOf(piece, { ...how, full: false }); for (const { shape } of [full, plain]) { assert.ok(good(shape.position) && good(shape.stuff)); assert.ok(shape.index.every((n) => n < shape.position.length / 3)); assert.equal(shape.index.length % 3, 0); } assert.deepEqual(full.shape.position, again.shape.position); assert.ok(full.shape.index.length > plain.shape.index.length); assert.equal(plain.plans, null);
  assert.equal(full.fronts.length % ROW, 0); assert.ok(full.fronts.length > 0); const plans = createPlans(full.plans, wide); assert.equal(plans.top(70, 30), 28); assert.equal(plans.top(10, 10), -Infinity); assert.ok(plans.off(70, 30, 5) < 0); const to = plans.clear(60.1, 30, 0.35, 10); assert.ok(to.x < 60 - 0.34); assert.deepEqual(plans.clear(62, 90, 0.35, 10), { x: 62, z: 90 });
});
test("the windows of a bend run on over its short sides, and no window is cut by a corner", () => {
  const ring = []; for (let n = 0; n <= 10; n += 1) { const a = (n / 10) * Math.PI * 0.5; ring.push(20 + Math.cos(a) * 20, 20 + Math.sin(a) * 20); } ring.push(0, 40, 0, 0, 40, 0); const fronts = new Map(); frontsIn(Float32Array.from(ring), (a, b, long, dx, dz, k, from, whole, front) => { fronts.set(front, [...(fronts.get(front) || []), [from, long, whole]]); }); const bend = [...fronts.values()].find((rows) => rows.length === 10); assert.ok(bend); assert.ok(Math.abs(bend.reduce((sum, [, long]) => sum + long, 0) - bend[0][2]) < 1e-3);
  for (const long of [2, 4, 9.7, 31]) { const { across, start } = windowsOf(long, 14); assert.ok(across * 3.1 + start * 2 <= long + 1e-9 && start >= 0); }
});
test("a landmark stands in the stead of the map's blocks, and its neighbours stay", () => {
  const { at } = LANDMARKS[0], [a, b] = net(...at), i = Math.floor(a), j = Math.floor(b), w = wideOf(j, R), x = (a - i) * w, z = (b - j) * w, block = (dx, dz) => ({ high: 90, low: 0, colour: null, rings: [Float32Array.from(box(x + dx - 5, z + dz - 5, 10, 10))] }), piece = { ...empty(), houses: [block(0, 0), block(40, 60)] }, marks = marksIn(piece, i, j, w); assert.ok(marks.some((one) => Math.hypot(one.x - x, one.z - z) < 1e-6)); assert.equal(piece.houses.length, 1); assert.deepEqual(piece.houses[0].as, POINTED[0].as); assert.equal(madeOf(piece.houses[0]).kind, MADE.gothic);
  for (const full of [true, false]) { const { shape, plans } = housesOf(piece, { i, j, wide: w, radius: R, full, ground: flat, marks }); assert.ok(good(shape.position)); if (full) assert.ok(createPlans(plans, w).top(x, z) > 90); } assert.equal(marksIn(empty(), 4000, 4000, w).length, 0);
});
test("no kind of wall has the number of another world's", () => { const own = Object.entries(MADE).filter(([name]) => !["glass", "wall", "paint"].includes(name)).map(([, n]) => n); assert.ok(own.every((n) => n >= 230)); assert.equal(new Set(own).size, own.length); });
test("they drive on the left in London and Tokyo and on the right in Paris and New York, and only Britain has red boxes", () => {
  const at = (lng, lat) => customsAt(...net(lng, lat).map(Math.floor)); assert.deepEqual([[-0.12, 51.5], [139.7, 35.68], [2.35, 48.85], [-74, 40.7]].map(([x, y]) => at(x, y).left), [true, true, false, false]); assert.deepEqual([[-0.12, 51.5], [-3.2, 55.95], [2.35, 48.85], [1.08, 49.92], [-6.26, 53.35]].map(([x, y]) => at(x, y).british), [true, true, false, false, false]); assert.ok(at(-0.12, 51.5).london && !at(-3.2, 55.95).london); assert.ok(MANY === 16384);
});

const cross = () => [{ kind: "primary", one: false, bridge: false, line: Float32Array.of(100, 760, 760, 760) }, { kind: "primary", one: false, bridge: false, line: Float32Array.of(760, 760, 1400, 760) }, { kind: "secondary", one: false, bridge: false, line: Float32Array.of(760, 100, 760, 760, 760, 1400) }], linesOf = (roads) => { const { points, starts, kinds } = waysOf({ ...empty(), roads }, wide, flat), out = []; for (let n = 0; n + 1 < starts.length; n += 1) out.push({ points: points.slice(starts[n] * 3, starts[n + 1] * 3), half: kinds[n * 3], one: kinds[n * 3 + 1] > 0, big: kinds[n * 3 + 2] > 0 }); return out; };
test("lamps stand beside the street, never on it or in a house", () => {
  const houses = [{ high: 12, low: 0, colour: null, rings: [Float32Array.from(box(200, 740, 60, 12.6))] }], kerb = (x, z) => Math.min(Math.abs(z - 760) - 6.5, Math.abs(x - 760) - 5.75), rows = standingOf({ ...empty(), houses, roads: cross() }, { i: 8186, j: 5448, wide, ground: flat, kerb }); assert.ok(rows.length / STANDS > 60); for (let n = 0; n < rows.length; n += STANDS) { const [what, x, z] = rows.slice(n, n + 3); assert.ok(THINGS[what]); assert.ok(kerb(x, z) > 0.25); assert.ok(!(x > 200 && x < 260 && z > 740 && z < 752.6)); }
});
test("cars keep to their side, don't run into each other, and stop for whoever stands in the street", () => {
  for (const left of [true, false]) {
    const ways = createWays(netOf(linesOf(cross())), { left }), take = () => { while (ways.cars.length < 22 && ways.enter(760, 760, 60, 640, { long: 4.6 })); }; take(); assert.ok(ways.cars.length > 12); let hits = 0, checked = 0;
    for (let t = 0; t < 60 * 40; t += 1) { ways.step(1 / 60, null); for (const car of [...ways.cars]) if (car.gone) ways.leave(car); if (t % 60) continue; take(); for (const a of ways.cars) { if (Math.abs(a.z - 760) < 5 && Math.abs(a.x - 760) > 40 && Math.abs(a.dx) > 0.99) { checked += 1; assert.equal(Math.sign((a.z - 760) * a.dx), left ? -1 : 1); } for (const b of ways.cars) if (a !== b && t > 300 && Math.abs((b.x - a.x) * a.dx + (b.z - a.z) * a.dz) < 4 && Math.abs((b.x - a.x) * a.dz - (b.z - a.z) * a.dx) < 1.5) hits += 1; } } assert.ok(checked > 50); assert.ok(hits <= 4, `${hits}`);
  }
  const ways = createWays(netOf(linesOf([cross()[0]])), { left: true }); let car = null; while (!car) { car = ways.enter(200, 760, 0, 500, { long: 4.6 }); if (car && (car.dx < 0 || car.s > 300)) { ways.leave(car); car = null; } } const him = { x: car.x + 60, z: car.z }; for (let t = 0; t < 60 * 20; t += 1) ways.step(1 / 60, him); assert.ok(car.v < 0.05); assert.ok(car.x + 2.3 < him.x - 0.5 && car.x > him.x - 12);
});
test("whoever walks keeps to one side and turns the corner with it, and doesn't go where a house stands", () => {
  const net_ = netOf(linesOf(cross())), paves = createPavements(net_, () => 9), first = net_.edges.findIndex(({ points }) => points[1] === 760 && points[0] === 100), on = 1, line = paves.line(first, on, 1); assert.ok(line.every((v, n) => n % 3 !== 1 || Math.abs(v - (760 - 8.5)) < 1e-3)); const [to, way] = paves.next(first, on, 1), next = paves.line(to, way, 1); assert.ok(next[1] < 760 && next[next.length - 2] < next[1], "round the corner to the north"); assert.ok(next[0] < 760); assert.equal(createPavements(net_, (x) => (Math.abs(x - 300) < 5 ? 0 : 9)).line(first, 1, 1), null);
});
test("in a town the ground is calm and the river has a bed under its water; without a map nothing changes", () => {
  const land = laid({ town: 1, shore: 30, level: 1e9 }, 12, -1e9, () => 12); assert.ok(Math.abs(land.high - 12) < 1); assert.ok(land.calm > 0.9); assert.equal(typeof groundOf, "function");
});
test("what is far off has fewer triangles, on the same points", () => {
  const fine = new SphereGeometry(1, 96, 64), less = coarseShape(fine, 0.12); assert.ok(less.index.count < fine.index.count / 3); assert.equal(less.attributes.position, fine.attributes.position); assert.ok([...less.index.array].every((n) => n < fine.attributes.position.count)); const few = new SphereGeometry(1, 8, 6); assert.equal(coarseShape(few, 0.12), few);
});
test("a bridge carries him and the cars over the river, and its walls keep him on it", () => {
  const roads = [{ kind: "primary", one: false, bridge: true, line: Float32Array.of(300, 760, 700, 760) }], wet = (x) => x > 340 && x < 660, at = (x) => (wet(x) ? { high: -4, water: 1 } : { high: 6, water: -1e9 }), piece = { ...empty(), roads }, decks = decksOf(piece, at), rows = footingOf(decks), y = deckAt(rows, 500, 760, 20); assert.ok(y > 7 && y < 12); assert.equal(deckAt(rows, 500, 760, 1), -Infinity); assert.equal(deckAt(rows, 500, 790, 20), -Infinity);
  const { half } = decks.get(roads[0]), [, z] = keptOn(rows, 500, 760 + half - 0.2, 0.35, y); assert.ok(z < 760 + half - 0.6); assert.deepEqual(keptOn(rows, 500, 760 + half - 0.2, 0.35, -4), [500, 760 + half - 0.2]); const { points } = waysOf(piece, wide, (x) => at(x).high, decks); for (let n = 0; n < points.length; n += 3) assert.ok(points[n + 2] > 5.9); assert.ok(good(bridgesOf(piece, { i: 8186, j: 5448, wide, radius: R, decks }).position));
});
test("every landmark can be built, near and far, and he can walk under the tower in Paris", () => {
  for (const { at } of LANDMARKS) { const [a, b] = net(...at), i = Math.floor(a), j = Math.floor(b), w = wideOf(j, R), piece = empty(), marks = marksIn(piece, i, j, w); for (const full of [true, false]) { const { shape } = housesOf(piece, { i, j, wide: w, radius: R, full, ground: flat, marks }); assert.ok(shape.index.length > 100 && good(shape.position)); } }
  const { at } = LANDMARKS.find(({ name }) => name === "Eiffel Tower"), [a, b] = net(...at), i = Math.floor(a), j = Math.floor(b), w = wideOf(j, R), piece = empty(), { plans } = housesOf(piece, { i, j, wide: w, radius: R, full: true, ground: flat, marks: marksIn(piece, i, j, w) }), its = createPlans(plans, w), x = (a - i) * w, z = (b - j) * w; assert.equal(its.top(x, z), -Infinity); assert.ok(its.top(x, z - 70) > 100);
});
test("a stiff thing far off has no cracks: all points of one cube lie in one place, and it looks out as before", () => {
  const fine = new SphereGeometry(1, 96, 64), less = coarseShape(fine, 0.12, true), { position, normal } = less.attributes, at = new Map(); assert.ok(less.index.count < fine.index.count / 3); for (const n of new Set(less.index.array)) { const key = [0, 1, 2].map((q) => Math.floor(fine.attributes.position.array[n * 3 + q] / 0.12)).join(), own = [position.getX(n), position.getY(n), position.getZ(n)]; if (at.has(key)) assert.deepEqual(at.get(key), own); at.set(key, own); assert.ok(own[0] * normal.getX(n) + own[1] * normal.getY(n) + own[2] * normal.getZ(n) > 0.8); }
});

test("only the cities that are named have streets, round their middle and no further", () => {
  const at = (lng, lat) => onNet(Math.sin((lng * Math.PI) / 180) * Math.cos((lat * Math.PI) / 180), Math.sin((lat * Math.PI) / 180), Math.cos((lng * Math.PI) / 180) * Math.cos((lat * Math.PI) / 180)).map(Math.floor);
  for (const { lng, lat, km } of CITIES) { assert.ok(hasStreets(...at(lng, lat))); assert.ok(hasStreets(...at(lng, lat + (km - 2) / 111.2))); assert.ok(!hasStreets(...at(lng, lat + (km + 3) / 111.2))); }
  assert.ok(!hasStreets(...at(2.2945, 48.8584)), "Paris"); assert.ok(!hasStreets(...at(-73.98, 40.76)), "New York");
});

test("a large shape is made coarser a part at a time, and comes out the same", () => {
  const fine = new SphereGeometry(1, 160, 120), at_once = coarseShape(fine, 0.12, true), work = coarseSlowly(fine, 0.12, true); let stops = 0, now = work.next(); while (!now.done) { stops += 1; now = work.next(); }
  assert.ok(stops >= 6, `${stops} stops`); assert.deepEqual([...now.value.index.array], [...at_once.index.array]); assert.deepEqual([...now.value.attributes.position.array], [...at_once.attributes.position.array]);
});
