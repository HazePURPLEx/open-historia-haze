/*! Open Historia — the flat map goes round © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { provinceTable } from "../../runtime/regions/provinces.js";
import { lngOf, madeWhole, outlineOf, placeOf, readShapes, WORLD_KM, wrapped } from "./geometry.js";
import { buildModel, provinceAt } from "./model.js";
import { alongBend, bendOf, netPlaces } from "./netPlaces.js";
import { boxNear, namedRound, nearTo, turnsOf } from "./round.js";
import { readTowns } from "./towns.js";

const read = (name) => JSON.parse(readFileSync(new URL(`../../../public/maps/${name}`, import.meta.url), "utf8"));
const file = read("fate-provinces.json"), cut = readShapes(file), shapes = readShapes(madeWhole(file)), HALF = WORLD_KM / 2;
const model = buildModel(shapes, provinceTable().map((one) => ({ id: one.id, country: one.from, name: one.name, areas: one.areas, holder: one.from })));
const SIBERIA = ["2414", "2415"], WRANGEL = ["643"];

test("land cut in two at 180 degrees is one piece, and all other land is as it was", () => {
  for (const ids of [SIBERIA, WRANGEL]) assert.deepEqual([outlineOf(cut, ids).length, outlineOf(shapes, ids).length], [2, 1], `${ids}`);
  assert.ok(shapes.east > HALF + 1000 && shapes.east < HALF + 1300, `${shapes.east}`);
  for (const [id, rings] of cut.areas) if (![...SIBERIA, ...WRANGEL].includes(id)) assert.deepEqual(shapes.areas.get(id), rings, id);
  // The two halves meet on one border, and it is inside Russia: no line is drawn down 180 degrees.
  const [x0, , x1] = model.country.get("Russia").main;
  assert.ok(x0 < 4000 && x1 > HALF + 1000);
  for (const arc of model.between) assert.ok(!shapes.near[arc].every((value, at) => at % 2 || Math.abs(value - HALF) < 1));
  // A file of another kind is left alone.
  const other = { ...file, move: [0, 0] };
  assert.equal(madeWhole(other), other);
});

test("a place is found on whatever turn of the world it is", () => {
  for (const [lng, lat, holder] of [[-0.1, 51.5, "United Kingdom"], [-175, 66.5, "Russia"], [179, 67, "Russia"], [174.8, -36.9, "New Zealand"], [-150, 65, "United States"]]) {
    const [x, y] = placeOf(lng, lat);
    for (const turn of [-2, -1, 0, 1, 3]) assert.equal(provinceAt(model, x + turn * WORLD_KM, y, 25)?.holder, holder, `${lng},${lat} on turn ${turn}`);
    assert.ok(Math.abs(lngOf(x + WORLD_KM) - lng) < 1e-9);
  }
  assert.deepEqual([lngOf(HALF), lngOf(-HALF)].map(Math.round), [180, -180], "the edge itself keeps its side");
});

test("every turn of the world on the screen is drawn, and no other", () => {
  for (const [width, k] of [[1366, 0.03], [3840, 0.02], [390, 0.05], [1600, 2]]) for (let at = -HALF; at <= HALF; at += 977) {
    const view = { x: at, y: 0, k, width, height: 800 }, turns = turnsOf(view), left = at - width / 2 / k, right = at + width / 2 / k;
    assert.equal(turns[0].turn, 0); assert.equal(turns[0].x, at);
    const covered = turns.map(({ turn }) => [turn * WORLD_KM - HALF, turn * WORLD_KM + HALF]).sort((a, b) => a[0] - b[0]);
    assert.ok(covered[0][0] <= left + 1e-6 && covered.at(-1)[1] >= right - 1e-6, `${at} at ${k}, ${width} wide`);
    assert.ok(covered.every(([from, to]) => to >= left && from <= right));
  }
  assert.equal(turnsOf({ x: 0, y: 0, k: 2, width: 1600, height: 900 }).length, 1, "close by it is one map, as it was");
  // What is written on one turn is known on the next, where it stands.
  const views = turnsOf({ x: HALF, y: 0, k: 0.05, width: 1000, height: 800 }).map((view) => ({ ...view, named: [{ x: 100 + view.turn, half: 5 }] }));
  namedRound(views);
  assert.deepEqual(views.map(({ named }) => named.length), views.map(() => views.length));
  assert.ok(views[0].named.some(({ x }) => Math.abs(x - 101 - WORLD_KM) < 1e-6));
});

test("the short way round", () => {
  assert.equal(nearTo(-19000, 19000), -19000 + WORLD_KM); assert.equal(nearTo(500, 19000), 500); assert.equal(wrapped(HALF + 10), 10 - HALF);
  assert.deepEqual(boxNear([-19000, 0, -18000, 5], 19000), [-19000 + WORLD_KM, 0, -18000 + WORLD_KM, 5]);
  // The Net's lines too: none is longer than half the world, and one goes over the Pacific.
  const { between, far, countries } = netPlaces(model, readTowns(read("towns.json"))), all = [...between, ...far.map(({ from, to }) => [from, to])];
  for (const [from, to] of [...all, ...[...countries.values()].flatMap(({ links }) => links)]) assert.ok(Math.abs(from.x - to.x) <= HALF + 1e-6);
  const over = all.filter(([, to]) => Math.abs(to.x) > HALF);
  assert.ok(over.length > 0);
  for (const [from, to] of over) { const half = alongBend(from, bendOf(from, to), to, 0.5); assert.ok(half.x > Math.min(from.x, to.x) && half.x < Math.max(from.x, to.x)); }
});

// --- The map itself, run by hand ---------------------------------------------------------------------------------------------------
const byHand = async (run, { width = 1366, height = 850 } = {}) => {
  const frames = [], quiet = new Proxy({}, { get: (own, key) => (key in own ? own[key] : key === "measureText" ? () => ({ width: 50 }) : () => {}), set: (own, key, value) => { own[key] = value; return true; } });
  const before = { requestAnimationFrame: globalThis.requestAnimationFrame, cancelAnimationFrame: globalThis.cancelAnimationFrame, Path2D: globalThis.Path2D };
  Object.assign(globalThis, { requestAnimationFrame: (frame) => frames.push(frame), cancelAnimationFrame: (at) => { if (at) frames[at - 1] = null; }, Path2D: class { moveTo() {} lineTo() {} closePath() {} addPath() {} } });
  try {
    const { createFlatMap } = await import("./flatMap.js"), heard = {}, clicks = [], started = performance.now();
    const canvas = { style: {}, getContext: () => quiet, addEventListener: (name, listener) => { heard[name] = listener; }, removeEventListener() {}, getBoundingClientRect: () => ({ left: 0, top: 0 }) };
    const map = createFlatMap(canvas, { names: (name) => name, still: () => true, onClick: (one) => clicks.push(one?.holder ?? null) });
    const settle = () => { for (let n = 0; n < frames.length; n += 1) { const frame = frames[n]; frames[n] = null; frame?.(started + 5000 + n * 16); } frames.length = 0; };
    const finger = (name, x, y) => heard[name]({ pointerId: 1, pointerType: "mouse", button: 0, clientX: x, clientY: y });
    const drag = (dx) => { finger("pointerdown", 700, 400); finger("pointermove", 700 + dx / 2, 400); finger("pointermove", 700 + dx, 400); finger("pointerup", 700 + dx, 400); settle(); };
    const press = (x, y) => { finger("pointerdown", x, y); finger("pointerup", x, y); settle(); return clicks.at(-1); };
    map.setModel(model); map.resize(width, height, 1); settle();
    run({ map, canvas, settle, drag, press });
  } finally { Object.assign(globalThis, before); }
};
const onScreen = ({ view }, lng, lat) => { const [x, y] = placeOf(lng, lat), px = (nearTo(x, view.x) - view.x) * view.k + view.width / 2; return [px, (y - view.y) * view.k + view.height / 2, WORLD_KM * view.k]; };

test("dragged sideways it goes on for ever, and comes back to where it was", () => byHand(({ map, drag }) => {
  const from = map.view.x, turn = WORLD_KM * map.view.k, steps = Math.ceil(turn / 500);
  for (const way of [1, -1]) {
    for (let round = 0; round < 3; round += 1) for (let step = 0; step < steps; step += 1) { const before = map.view.x; drag((way * turn) / steps); assert.ok(Math.abs(Math.abs(wrapped(map.view.x - before)) - WORLD_KM / steps) < 1, "it stopped at an edge"); assert.ok(Math.abs(map.view.x) <= HALF + 1e-6); }
    assert.ok(Math.abs(wrapped(map.view.x - from)) < 1, "three times round is where he began");
  }
}));

test("a country is pressed on every turn of the world he sees", () => byHand(({ map, press, settle }) => {
  // (Turned as far out as it goes on a wide screen: the world is there more than once.)
  map.zoomBy(0.01); settle();
  const [px, py, turn] = onScreen(map, 135, -25), there = [-2, -1, 0, 1, 2].map((n) => px + n * turn).filter((x) => x > 0 && x < 3200);
  assert.ok(there.length > 1);
  for (const x of there) assert.equal(press(x, py), "Australia");
}, { width: 3200, height: 1000 }));

test("it flies over the Pacific, not round the other way, and opens what is there", () => byHand(({ map, settle, press }) => {
  map.flyToPlace(placeOf(174.8, -36.9), 0.2); settle();
  const before = map.view.x;
  map.flyToPlace(placeOf(-157.9, 21.3), 0.2);
  assert.ok(map.place().x < 0, "where it goes is told as one place"); settle();
  assert.ok(wrapped(map.view.x - before) > 0 && Math.abs(lngOf(map.view.x) + 157.9) < 4);
  // Siberia's end is one with the rest of Russia: pressed east of 180 degrees, he is not taken to the other side of the world.
  map.flyToPlace(placeOf(-175, 66.5), 0.2); settle();
  const [px, py] = onScreen(map, -175, 66.5);
  assert.equal(press(px, py), "Russia");
  const at = map.view.x; map.open(model.country.get("Russia").main, placeOf(-175, 66.5)); settle();
  assert.ok(Math.abs(wrapped(map.view.x - at)) < 6000, `${map.view.x}, from ${at}`);
}));

test("whatever size the window becomes, the map is that size and the world fills it", () => byHand(({ map, canvas, settle }) => {
  map.flyToPlace(placeOf(179, 0), 0.05); settle();
  for (const [width, height] of [[2400, 1350], [900, 700], [3840, 2160], [1366, 850]]) {
    map.resize(width, height, 1); settle();
    assert.deepEqual([canvas.width, canvas.height, map.view.width, map.view.height], [width, height, width, height]);
    const turns = turnsOf(map.view), most = Math.max(...turns.map(({ turn }) => turn * WORLD_KM + HALF));
    assert.ok(most >= map.view.x + width / 2 / map.view.k);
  }
  // And the Atlas's ground under it is drawn on every turn as well.
  assert.match(readFileSync(new URL("../Map/World.jsx", import.meta.url), "utf8"), /renderWorldCopies=\{!noWrap\}/);
}));
