/*! Open Historia — the flat Political map: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/PoliticalMap/politicalMap.test.js
// (docs/integration/the-map/README.md; HazePURPLEx, 2026-12-23.) On the shapes the game ships and the provinces it plays with.
import { goldOf, inSquares, offNames, quietOf, strongEdge, washOf } from "./paint.js";
import { closeGaps } from "../../../scripts/maps/close-gaps.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { provinceTable, tableProvince } from "../../runtime/regions/provinces.js";
import { boxOf, inside, latOf, lngOf, outlineOf, placeOf, pointsOf, readShapes } from "./geometry.js";
import { buildModel, COLOURS, hasSpread, provinceAt, spreadOf } from "./model.js";
import { forgetSitting, readLeft, startOver, writeLeft } from "./whereLeft.js";

const require = createRequire(import.meta.url);
const shapes = readShapes(JSON.parse(readFileSync(new URL("../../../public/maps/fate-provinces.json", import.meta.url), "utf8")));
const UK = "United Kingdom", YORKSHIRE = `${UK}|Yorkshire`;
const start = provinceTable().map((one) => ({ id: one.id, country: one.from, name: one.name, areas: one.areas, holder: one.from }));
const people = (id) => tableProvince(id).people;
const model = buildModel(shapes, start, { people });
const at = (lng, lat, reach) => provinceAt(model, ...placeOf(lng, lat), reach);

test("a place on the globe and on the map are the same place", () => {
  for (const [lng, lat] of [[0, 0], [-1.5, 53.8], [151.2, -33.9], [-179.9, 70]]) { const [x, y] = placeOf(lng, lat); assert.ok(Math.abs(lngOf(x) - lng) < 1e-9 && Math.abs(latOf(y) - lat) < 1e-9); }
});

test("every province has a shape, and every outline comes back to where it began", () => {
  const missing = start.filter((one) => !model.province.has(one.id)).map((one) => one.id);
  assert.ok(missing.length <= 1, missing.join(", "));
  for (const one of model.provinces) {
    assert.ok(one.shape.rings.length > 0, one.id);
    for (const ring of outlineOf(shapes, one.areas)) { const points = pointsOf(shapes.near, ring); assert.ok(Math.hypot(points[0] - points.at(-2), points[1] - points.at(-1)) < 1, one.id); }
  }
});

test("a click finds the province it is on, one a little out to sea from it, and nothing on the ocean", () => {
  assert.equal(at(-1.55, 53.8).id, YORKSHIRE);
  assert.equal(at(-0.1, 51.5).id, `${UK}|London`);
  assert.equal(at(2.35, 48.85).holder, "France");
  assert.equal(at(-30, 40, 30), null);
  const [x, y] = placeOf(0.6, 53.6);
  assert.equal(provinceAt(model, x, y), null);
  assert.equal(provinceAt(model, x, y, 80)?.holder, UK);
});

test("a country opens on where its people are", () => {
  const holds = (name, lng, lat) => { const box = model.country.get(name).main, [x, y] = placeOf(lng, lat); return x > box[0] && x < box[2] && y > box[1] && y < box[3]; };
  assert.ok(holds("Denmark", 12.5, 55.6) && !holds("Denmark", -42, 70), "Denmark, not Greenland");
  assert.ok(holds(UK, -0.1, 51.5) && holds(UK, -5.9, 54.6) && holds(UK, -4.2, 57.4));
  assert.ok(holds("United States", -74, 40.7) && !holds("United States", -150, 64));
  assert.ok(holds("Malaysia", 101.7, 3.1) && holds("Malaysia", 116, 5.9), "both halves of it");
});

test("a name stands on its own land", () => {
  for (const name of [UK, "France", "Chile", "Vietnam", "Norway", "Croatia"]) { const { shape } = model.country.get(name); assert.ok(inside(shape.near, shape.name[0], shape.name[1]), name); }
});

test("no two neighbours have one colour, and nobody's changes when land does", () => {
  const same = [...model.touching].flatMap(([name, others]) => [...others].filter((other) => name && other && model.colour(name) === model.colour(other)));
  assert.deepEqual(same, []);
  assert.ok(model.countries.every(({ name }) => !name || (model.colour(name) >= 0 && model.colour(name) < COLOURS)));
  const memory = { outlines: new Map(model.memory.outlines), colours: new Map(model.memory.colours) }, before = new Map(memory.colours);
  buildModel(shapes, start.map((one) => (one.id === YORKSHIRE ? { ...one, holder: "France" } : one)), { memory, people });
  assert.deepEqual(memory.colours, before);
});

test("land taken joins whoever holds it, a part of a province too, and the border runs through it", () => {
  const spain = start.filter((one) => one.country === "Spain"), hit = spain.find((one) => one.areas.length > 2), taken = hit.areas[0];
  const now = buildModel(shapes, start.map((one) => (one === hit ? { ...one, parts: [{ holder: "France", areas: [taken] }, { holder: "Spain", areas: hit.areas.slice(1) }] } : one)), { people });
  const [ring] = outlineOf(shapes, [taken]), box = boxOf([pointsOf(shapes.near, ring)]);
  assert.equal(now.holderOf.get(taken), "France");
  assert.equal(now.province.get(hit.id).holder, "Spain", "the province is still Spain's: it has the most of it");
  const size = (one) => one.shape.rings.length + one.shape.near.reduce((sum, points) => sum + points.length, 0);
  assert.notEqual(size(now.country.get("France")), size(model.country.get("France")));
  assert.ok(now.between.length > model.between.length - 40 && box[0] < box[2]);
  const inIt = new Set([...now.sides].filter(([, ids]) => ids.includes(taken) && ids.some((id) => id !== taken && hit.areas.includes(id))).map(([arc]) => arc));
  assert.ok(inIt.size > 0 && [...inIt].every((arc) => now.between.includes(arc)), "the front is drawn as a border between two countries");
});

test("what did not change is not worked out again", () => {
  const memory = model.memory, again = buildModel(shapes, start, { memory, people });
  assert.equal(again.province.get(YORKSHIRE).shape, model.province.get(YORKSHIRE).shape);
  assert.equal(again.country.get(UK).shape, model.country.get(UK).shape);
});

test("a button's colours: dark to light, or two sides, and what isn't known is not guessed", () => {
  const row = (id) => ({ id }), values = { a: 1, b: 4, c: 9, d: null };
  const ramp = spreadOf({ kind: "ramp", value: (id) => values[id] }, ["a", "b", "c", "d"].map(row));
  assert.deepEqual([ramp.of(row("a")).share, ramp.of(row("c")).share, ramp.of(row("d")), ramp.low, ramp.high, ramp.alike], [0, 1, null, 1, 9, false]);
  const sides = spreadOf({ kind: "two sides", value: (id) => ({ a: -40, b: 0, c: 12 })[id] }, ["a", "b", "c"].map(row));
  assert.deepEqual(["a", "b", "c"].map((id) => sides.of(row(id)).share), [-1, 0, 0.5]);
  // (Whether a button is there is asked without working its colours out, and comes to the same.)
  for (const kind of ["ramp", "two sides"]) for (const at of [{}, { a: 5 }, { a: 5, b: 5 }, { b: null, c: 0 }, { a: 1, c: 2 }, { a: 0, b: 0, c: -3 }]) {
    const layer = { kind, value: (id) => at[id] }, all = ["a", "b", "c"].map(row), { known, alike } = spreadOf(layer, all);
    assert.equal(hasSpread(layer, all), known > 0);
    assert.equal(hasSpread(layer, all, true), known > 0 && !alike);
  }
  for (const at of [{}, { a: { side: 0, by: 3 } }]) { const layer = { kind: "sides", value: (id) => at[id] || null }, all = ["a", "b"].map(row); for (const apart of [false, true]) assert.equal(hasSpread(layer, all, apart), spreadOf(layer, all).known > 0); }
  assert.equal(spreadOf({ kind: "ramp", value: () => 5 }, ["a", "b"].map(row)).alike, true);
  assert.equal(spreadOf({ kind: "ramp", most: 100, value: () => 25 }, ["a", "b"].map(row)).of(row("a")).share, 0.5);
  // Over the whole world one far above everybody doesn't make the rest alike.
  const many = Array.from({ length: 200 }, (_, n) => row(String(n))), world = spreadOf({ kind: "ramp", value: (id) => (id === "0" ? 1e6 : Number(id)) }, many);
  assert.ok(world.high < 200 && world.of(row("0")).share === 1);
});

// --- The canvas ------------------------------------------------------------------------------------------------------------------
test("it draws when something has changed, and does nothing at all while nothing does", async () => {
  const frames = [], drawn = [], quiet = new Proxy({}, { get: (own, key) => (key in own ? own[key] : key === "measureText" ? () => ({ width: 50 }) : () => {}), set: (own, key, value) => { own[key] = value; return true; } });
  const before = { requestAnimationFrame: globalThis.requestAnimationFrame, cancelAnimationFrame: globalThis.cancelAnimationFrame, Path2D: globalThis.Path2D };
  Object.assign(globalThis, { requestAnimationFrame: (frame) => frames.push(frame), cancelAnimationFrame: (at) => { if (at) frames[at - 1] = null; }, Path2D: class { moveTo() {} lineTo() {} closePath() {} addPath() {} } });
  try {
    const { createFlatMap } = await import("./flatMap.js"), heard = {};
    const canvas = { style: {}, getContext: () => quiet, addEventListener: (name, listener) => { heard[name] = listener; }, removeEventListener: (name) => { delete heard[name]; }, getBoundingClientRect: () => ({ left: 0, top: 0 }) };
    const run = () => { let turns = 0; for (let n = 0; n < frames.length; n += 1) { const frame = frames[n]; frames[n] = null; if (frame) { turns += 1; frame(performance.now() + n * 16); } assert.ok(n < 2000, "it never stops"); } frames.length = 0; return turns; };
    const clicks = [], map = createFlatMap(canvas, { onClick: (one) => clicks.push(one?.id ?? null), names: (name) => name, onDraw: () => drawn.push(1) });
    map.setModel(model); map.resize(1366, 850, 1);
    run();
    const first = drawn.length;
    assert.ok(first > 0);
    assert.equal(run(), 0, "nothing is waiting once it is drawn");
    map.show({ land: UK, pick: YORKSHIRE }); map.flyTo(model.country.get(UK).main); run();
    assert.ok(drawn.length > first + 5, "it glides there");
    map.pulse([YORKSHIRE]); run();
    assert.equal(run(), 0, "what lit up goes out, and it is still again");
    const [x, y] = placeOf(-1.55, 53.8), px = (x - map.view.x) * map.view.k + 683, py = (y - map.view.y) * map.view.k + 425;
    heard.pointerdown({ pointerId: 1, pointerType: "mouse", button: 0, clientX: px, clientY: py }); heard.pointerup({ pointerId: 1, clientX: px, clientY: py });
    assert.deepEqual(clicks, [YORKSHIRE]);
    map.destroy();
    assert.deepEqual(Object.keys(heard), []);
  } finally { Object.assign(globalThis, before); }
});

// --- Where he left it (BUGS.md B-62) ---------------------------------------------------------------------------------------------
// A map of 1366 by 850 with a card over its right side, run by hand.
const quietly = async (run, options = {}) => {
  const frames = [], quiet = new Proxy({}, { get: (own, key) => (key in own ? own[key] : key === "measureText" ? () => ({ width: 50 }) : () => {}), set: (own, key, value) => { own[key] = value; return true; } });
  const before = { requestAnimationFrame: globalThis.requestAnimationFrame, cancelAnimationFrame: globalThis.cancelAnimationFrame, Path2D: globalThis.Path2D };
  Object.assign(globalThis, { requestAnimationFrame: (frame) => frames.push(frame), cancelAnimationFrame: (at) => { if (at) frames[at - 1] = null; }, Path2D: class { moveTo() {} lineTo() {} closePath() {} addPath() {} } });
  try {
    const { createFlatMap } = await import("./flatMap.js"), heard = {}, started = performance.now();
    const canvas = { style: {}, getContext: () => quiet, addEventListener: (name, listener) => { heard[name] = listener; }, removeEventListener() {}, getBoundingClientRect: () => ({ left: 0, top: 0 }) };
    const state = { card: 0 }, map = createFlatMap(canvas, { names: (name) => name, room: () => [state.card ? 100 : 20, 10 + state.card, 60, 10], ...options });
    const settle = () => { for (let n = 0; n < frames.length; n += 1) { const frame = frames[n]; frames[n] = null; frame?.(started + 5000 + n * 16); } frames.length = 0; };
    const tick = (now) => { for (const frame of frames.splice(0)) frame?.(now); };
    map.setModel(model); map.resize(1366, 850, 1); settle();
    run({ map, state, settle, heard, tick });
  } finally { Object.assign(globalThis, before); }
};
const mainOf = (name) => model.country.get(name).main;

test("a country opened from far off is flown to; from closer in the map comes no further out, whatever is opened", () => quietly(({ map, state, settle }) => {
  const world = map.view.k;
  state.card = 400;
  map.open(mainOf("France")); settle();
  const near = map.view.k;
  assert.ok(near > world * 5, "it fills the screen");
  map.zoomBy(3); settle();
  for (const name of ["Spain", "Russia", "United States", UK, "Germany"]) { const k = map.view.k; map.open(mainOf(name), placeOf(0, 45)); settle(); assert.ok(map.view.k >= k - 1e-9, name); }
}));

test("no picture on the way shows a place that isn't on it, however early it is timed; with Reduce motion the first is the last (B-508)", async () => {
  for (const still of [true, false]) await quietly(({ map, settle, tick }) => {
    map.flyTo(mainOf(UK)); settle();
    const from = map.view.k; map.goHome(); const to = map.place().k; tick(performance.now() - 12);
    assert.ok(Math.abs(map.view.k - (still ? to : from)) < 1e-9, `${still ? "still" : "gliding"}: ${map.view.k}, from ${from} to ${to}`);
    settle(); assert.ok(Math.abs(map.view.k - to) < 1e-9);
  }, { still: () => still });
});

test("a country opened by a link, no place pressed, comes in though it is too big for the screen", () => quietly(({ map, settle }) => {
  map.flyTo(mainOf("Belgium")); settle();
  const k = map.view.k, box = mainOf("Greece");
  map.open(box); settle();
  const x = ((box[0] + box[2]) / 2 - map.view.x) * map.view.k + 683, y = ((box[1] + box[3]) / 2 - map.view.y) * map.view.k + 425;
  assert.ok(x > 0 && x < 1366 && y > 0 && y < 850, `its middle is at ${x}, ${y}`);
  assert.ok(map.view.k >= k - 1e-9);
}));

test("what is opened is brought clear of the card by the least it takes, and what is clear already doesn't move it", () => quietly(({ map, state, settle }) => {
  const box = model.province.get(YORKSHIRE).shape.box, shown = () => { const { x, y, k } = map.view; return [(box[0] - x) * k + 683, (box[1] - y) * k + 425, (box[2] - x) * k + 683, (box[3] - y) * k + 425]; };
  map.flyTo(mainOf(UK)); settle();
  // Yorkshire under where the card will be.
  map.zoomBy(1, 0, 0); const [left] = shown(), k = map.view.k; map.view.x -= (1000 - left) / k;
  state.card = 400;
  const before = map.view.x; map.clear(box); settle();
  assert.equal(map.view.k, k);
  assert.ok(Math.abs(shown()[2] - (1366 - 410)) < 1, `its right edge is at the card's left, ${shown()[2]}`);
  assert.ok(map.view.x > before);
  const at = { ...map.view }; map.clear(box); settle();
  assert.deepEqual([map.view.x, map.view.y, map.view.k], [at.x, at.y, at.k]);
  // One he has moved away from is left alone when a drawer opens.
  map.view.x += 3000; const away = map.view.x; map.clear(box, null, { seen: true }); settle();
  assert.equal(map.view.x, away);
}));

test("it starts where he left it, a window of another size moves nothing, and only the whole world goes to the whole world", () => quietly(({ map, settle }) => {
  assert.deepEqual([map.view.x, map.view.y, map.view.k], [150, -6300, 0.9]);
  map.resize(1100, 700, 1); settle();
  assert.deepEqual([map.view.x, map.view.y, map.view.k], [150, -6300, 0.9]);
  map.flyTo(mainOf("Spain")); const going = map.place();
  assert.notEqual(going.k, 0.9, "on its way, it says where to");
  settle();
  assert.deepEqual(map.place(), going);
  map.goHome(); settle();
  assert.ok(map.view.k < 0.05);
}, { start: { x: 150, y: -6300, k: 0.9 } }));

test("land of a country's own far from the rest of it is opened where it is, and from afar the country is", () => quietly(({ map, state, settle }) => {
  const nuuk = placeOf(-51, 66), denmark = mainOf("Denmark"), across = () => map.view.x - (denmark[0] + denmark[2]) / 2;
  assert.equal(at(-51, 66).holder, "Denmark");
  map.goHome(); settle(); state.card = 400;
  map.flyToPlace(nuuk, 0.3); settle();
  const far = across(); map.open(denmark, nuuk); settle();
  assert.ok(Math.abs(across() - far) * map.view.k < 420, "it only slides from under the card");
  map.goHome(); settle(); map.open(denmark, nuuk); settle();
  assert.ok(Math.abs(across()) * map.view.k < 420, "from the whole world he is taken to Denmark");
}));

test("it is flown no further than the map goes, so the next touch moves nothing", () => quietly(({ map, state, settle }) => {
  state.card = 800;
  map.flyTo(mainOf("New Zealand")); settle();
  const { x, y, k } = map.view;
  assert.ok(Math.abs(x) <= 20037);
  map.zoomBy(1); settle();
  assert.deepEqual([map.view.x, map.view.y, map.view.k], [x, y, k]);
}));

test("a press leaves the map on its way, and a drag stops it", () => quietly(({ map, settle, heard }) => {
  const press = (x, y) => heard.pointerdown({ pointerId: 1, pointerType: "mouse", button: 0, clientX: x, clientY: y }), let_go = (x, y) => heard.pointerup({ pointerId: 1, pointerType: "mouse", clientX: x, clientY: y });
  map.flyTo(mainOf("Spain")); const there = map.place();
  press(300, 300); let_go(300, 300); settle();
  assert.deepEqual(map.place(), there);
  map.flyTo(mainOf("Japan")); const japan = map.place();
  press(300, 300); heard.pointermove({ pointerId: 1, pointerType: "mouse", clientX: 360, clientY: 300 }); let_go(360, 300); settle();
  assert.notDeepEqual(map.place(), japan, "his hand is on it");
}));

test("a phone's Back has a step for the country he has open, and one for the province in it", () => {
  const source = readFileSync(new URL("./PoliticalMap.jsx", import.meta.url), "utf8");
  for (const what of ["land", "pick"]) assert.ok(source.includes(`useBackToClose(Boolean(${what}) && !covered && !net, back)`), what);
});

test("each game keeps its own place, on his device; one never opened, or a broken record, is the whole world", () => {
  const kept = new Map(), storage = { getItem: (key) => kept.get(key) ?? null, setItem: (key, value) => kept.set(key, value) };
  assert.deepEqual(readLeft("g1", storage), { view: null, land: null, pick: null, layer: "" });
  writeLeft("g1", { land: "France", pick: "France|Corsica", layer: "people" }, storage);
  writeLeft("g1", { view: { x: 1, y: 2, k: 0.5, width: 9 } }, storage);
  writeLeft("g2", { view: { x: 7, y: 7, k: 1 } }, storage);
  forgetSitting();
  assert.deepEqual(readLeft("g1", storage), { view: { x: 1, y: 2, k: 0.5 }, land: "France", pick: "France|Corsica", layer: "people" });
  assert.equal(readLeft("g2", storage).view.k, 1);
  for (const broken of ["{not json", "[]", "null", JSON.stringify({ view: { x: 1, y: null, k: 1 }, pick: "X" }), JSON.stringify({ view: { x: 1, y: 1, k: 0 } })]) { kept.set("map_left:g3", broken); forgetSitting(); assert.deepEqual(readLeft("g3", storage), { view: null, land: null, pick: null, layer: "" }); }
  const none = { getItem() { throw new Error("no"); }, setItem() { throw new Error("no"); } };
  writeLeft("g4", { land: "Spain" }, none);
  assert.equal(readLeft("g4", none).land, "Spain", "for this sitting");
});

test("left on a street of the Atlas, the political map opens from high enough to show towns and borders", () => {
  assert.deepEqual(startOver({ x: 1, y: 2, k: 800 }, false), { x: 1, y: 2, k: 2 });
  assert.equal(startOver({ x: 1, y: 2, k: 800 }, true).k, 800);
  assert.equal(startOver({ x: 1, y: 2, k: 0.5 }, false).k, 0.5);
  assert.equal(startOver(null, false), null);
});

// --- The card --------------------------------------------------------------------------------------------------------------------
const cardOf = (() => {
  const { buildSync } = require("esbuild"), { renderToStaticMarkup } = require("react-dom/server"), React = require("react");
  const { text } = buildSync({ entryPoints: [new URL("./PlaceCard.jsx", import.meta.url).pathname], bundle: true, write: false, format: "cjs", platform: "node", loader: { ".js": "jsx" }, external: ["react"] }).outputFiles[0];
  const module = { exports: {} };
  new Function("require", "module", "exports", text)(require, module, module.exports);
  return (props) => renderToStaticMarkup(React.createElement(module.exports.PlaceCard, { names: (name) => name, onPick() {}, onBack() {}, onClose() {}, ...props }));
})();
const row = (key, name, say, more = {}) => ({ key, name, say, change: "", ...more });
const view = (more = {}) => ({ name: "Yorkshire", country: UK, holder: UK, note: "Leeds, Sheffield", rows: [], war: null, damage: null, log: [], cities: [], his: [], ...more });

test("a card shows six rows and the rest on Show all, and names no stat of its own", () => {
  const rows = Array.from({ length: 8 }, (_, n) => row(`r${n}`, `Row ${n}`, `${n}`)), html = cardOf({ view: view({ rows }), back: UK });
  assert.ok(html.includes("Row 5") && !html.includes("Row 6") && html.includes("Show all"));
  assert.ok(html.includes("All of <span"));
  assert.ok(!cardOf({ view: view({ rows: rows.slice(0, 6) }) }).includes("Show all"));
  const source = readFileSync(new URL("./PlaceCard.jsx", import.meta.url), "utf8");
  for (const stat of ["Out of work", "Economy", "\"People\"", "Brexit"]) assert.ok(!source.includes(stat), stat);
});

test("a place taken, fought over and damaged says so first, and one at peace says none of it", () => {
  const html = cardOf({ back: UK, by: "people", since: "2016-01-01", view: view({ holder: "France", war: { id: "w", title: "France into Britain", by: "France", against: UK, held: 0.4 }, damage: { value: 46, word: "Badly damaged" }, rows: [row("people", "People", "5.1 million", { change: "down", line: [5.4, 5.1] }), row("damage", "Damage", "x")], log: [{ date: "2016-03-12", what: "Hull is bombed", stat: "damage", by: 30 }] }) });
  for (const said of ["Held by", "France into Britain", "40%", "Badly damaged, 46%", "5.1 million ↓", "January 2016", "<polyline", "Hull is bombed"]) assert.ok(html.includes(said), said);
  assert.equal(html.match(/<dt>Damage/g).length, 1);
  const calm = cardOf({ back: UK, view: view({ rows: [row("people", "People", "5.4 million")] }) });
  for (const said of ["Held by", "At war", "Damage", "polyline", "What happened here", "Only you see this"]) assert.ok(!calm.includes(said), said);
});

test("a country's card has its headlines as bars, its wars in words, and its provinces to pick from", () => {
  const html = cardOf({ within: [{ id: "a", name: "A" }, { id: "b", name: "B" }], view: view({ name: "Spain", country: "Spain", holder: "Spain", rows: [row("support", "Support", "Shaky", { bar: 38, change: "down" })], crises: [{ part: "order", name: "Order", what: "Riots." }], wars: [{ id: "w", title: "France into Spain", how: "France is winning.", held: "France holds 1 of 54 regions", open: true, over: false }], warzones: ["Bilbao"], damage: { value: 60, word: "In ruins", where: ["Bilbao"] } }) });
  for (const said of ["Shaky ↓", "width:38%", "data-low", "Riots.", "France is winning. France holds 1 of 54 regions.", "Warzones", "Or pick a province", "<option value=\"b\""]) assert.ok(html.includes(said), said);
});

test("what only he sees stands under a line that says so", () => {
  const html = cardOf({ back: UK, view: view({ faith: { n: 40, word: "A few follow you" }, history: { value: 30, word: "Drifting", why: [{ what: "Your robots", by: 8 }, { what: "Sadiq Khan leads", by: 10 }] } }) });
  assert.ok(html.indexOf("Only you see this") < html.indexOf("A few follow you") && html.includes("Drifting") && html.includes("Your robots. Sadiq Khan leads"));
});

test("what is his in a place stands on its card, and opens the page that has it", () => {
  assert.ok(cardOf({ back: UK, view: view() }).includes("Nothing yet"));
  assert.ok(!cardOf({ view: view() }).includes("Nothing yet"), "a country's card doesn't say it");
  const html = cardOf({ back: UK, onOpen() {}, view: view({ his: [{ kind: "home", name: "A flat in Leeds", say: "Rented", open: "properties", count: 1 }, { kind: "robot", name: "Porters", say: "Night shift", open: "robots", count: 12 }] }) });
  for (const said of ["Yours here", "A flat in Leeds", "Porters ×12", "oh-flat-row"]) assert.ok(html.includes(said), said);
});

test("over the Atlas's ground the countries are a light wash that goes as he comes closer, and a stat stays strong", () => {
  const far = washOf(0.03), nearer = washOf(0.3), streets = washOf(9);
  assert.ok(far > nearer && nearer > streets && far < 0.5); assert.equal(streets, 0);
  assert.equal(washOf(0.3, { land: "France" }), 0, "one he has open is its own ground");
  assert.ok(washOf(0.75, { land: "France", stat: true }) > 0.75); assert.ok(washOf(30, { stat: true }) < 0.5 && washOf(30, { stat: true }) > 0.2, "and the streets show through it");
});

test("the gold edge has three steps, and is thinner on a place that is small on the screen", () => {
  for (const near of [false, true]) assert.ok(strongEdge(1, { near }) < strongEdge(2, { near }) && strongEdge(2, { near }) < strongEdge(3, { near }));
  assert.ok(strongEdge(3, { small: 30 }) < strongEdge(3)); assert.ok(strongEdge(3, { small: 2 }) >= 0.8, "and never gone");
});

test("a picked place is gold till it is bigger than the window, and its own colour when it is twice that", () => {
  const box = [0, 0, 100, 200], at = (k) => goldOf(box, { k, width: 1100, height: 600 });
  assert.deepEqual([at(0.5), at(6), at(12), at(90)], [1, 1, 0, 0]); assert.ok(at(8) < 1 && at(8) > at(10));
});

test("no border is on the map twice, once for each neighbour, so every one between two regions is drawn (B-491)", () => {
  assert.deepEqual(closeGaps(JSON.parse(readFileSync(new URL("../../../public/maps/fate-provinces.json", import.meta.url), "utf8"))), []);
  // Two squares side by side, whose shared border is there twice: the longer side, or the first, takes the other's.
  const file = { scale: [1, 1], arcs: [[0, 0, 0, 10], [0, 10, -10, 0, 0, -10, 10, 0], [0, 10, 0, -5, 0, -5], [0, 0, 10, 0, 0, 10, -10, 0]], areas: { a: [[[0, 1]]], b: [[[2, 3]]] } };
  assert.deepEqual(closeGaps(file).map(({ took, from, wide, left }) => [took, from, wide, left]), [["a", ["b"], 0, undefined]]);
  assert.deepEqual(file.areas.b, [[[2, 3]]]); assert.deepEqual([...file.areas.a[0][0]].sort((a, b) => a - b), [~2, 1]);
});

test("the others go quiet as the open country fills the screen, and have their colours from far off", () => {
  const { main } = model.country.get("Mali"), x = (main[0] + main[2]) / 2, y = (main[1] + main[3]) / 2, screen = { width: 1920, height: 995 };
  const far = quietOf(main, { x, y, k: 0.04, ...screen }), near = quietOf(main, { x, y, k: 0.5, ...screen });
  assert.ok(far > 0 && far <= 0.12, String(far));
  assert.ok(near > 0.4 && near <= 0.58, String(near));
  assert.equal(quietOf(main, { x: x + 9000, y, k: 0.5, ...screen }), 0);
});

test("a war mark moves off a name, stays in its own country, and stays put where there is no room", () => {
  const name = [90, 95, 130, 105], mark = { x: 100, y: 100, size: 8 };
  const taken = [name], moved = offNames(mark, taken, () => true), s = mark.size + 1;
  assert.ok(moved.x - s >= name[2] || moved.x + s <= name[0] || moved.y - s >= name[3] || moved.y + s <= name[1]);
  assert.equal(taken.length, 2);
  assert.deepEqual(offNames(mark, [name], () => false), mark);
  assert.deepEqual(offNames(mark, [], () => false), mark);
});

test("lines in squares: every line is in one, and each square's box holds its lines", () => {
  const had = globalThis.Path2D;
  let moves = 0;
  globalThis.Path2D = class { moveTo() { moves += 1; } lineTo() {} };
  try {
    const squares = inSquares([[0, 0, 100, 100], [200, 50, 300, 400], [9000, 0, 9100, 10]]);
    assert.equal(squares.length, 2);
    assert.equal(moves, 3);
    assert.deepEqual(squares[0].box, [0, 0, 300, 400]);
  } finally { globalThis.Path2D = had; }
});
