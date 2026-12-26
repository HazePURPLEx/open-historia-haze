/*! Open Historia — the Net's map: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/PoliticalMap/netMap.test.js
// (docs/integration/the-net/plan.md and jobs.md, N2.) On the shapes, provinces and towns the game ships.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SYSTEMS } from "../../runtime/net/numbers.js";
import { netView } from "../../runtime/net/view.js";
import { provinceTable } from "../../runtime/regions/provinces.js";
import { readShapes } from "./geometry.js";
import { buildModel, provinceAt } from "./model.js";
import { ringSize, standsIn } from "./netLayer.js";
import { netPlaces } from "./netPlaces.js";
import { NET_CAUGHT, NET_CHAOS, NET_GOLD, NET_SYSTEMS, noticeColour } from "./netSystems.js";
import { readTowns } from "./towns.js";

const file = (name) => JSON.parse(readFileSync(new URL(`../../../public/maps/${name}`, import.meta.url), "utf8"));
const shapes = readShapes(file("fate-provinces.json")), townsFile = file("towns.json"), towns = readTowns(townsFile);
const start = provinceTable().map((one) => ({ id: one.id, country: one.from, name: one.name, areas: one.areas, holder: one.from }));
const model = buildModel(shapes, start), places = netPlaces(model, towns);
const townNamed = (name) => { const at = towns.names.indexOf(name); return { x: towns.x[at], y: towns.y[at] }; };
const same = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) < 0.01;
const ALL = Object.fromEntries(SYSTEMS.map((key) => [key, "control"]));

test("every country has its ring, a city for each of its six systems, and a wire to somebody", () => {
  assert.equal(places.countries.size, model.countries.filter(({ name }) => name).length);
  const wired = new Set(places.between.flat());
  for (const one of places.countries.values()) {
    assert.equal(one.sites.length, SYSTEMS.length, one.name);
    assert.equal(new Set(one.sites.map(({ x, y }) => `${x},${y}`)).size, SYSTEMS.length, `${one.name}: no two in one place`);
    assert.ok([one.hub, ...one.sites, ...one.nodes].every(({ x, y }) => Number.isFinite(x) && Number.isFinite(y)), one.name);
    assert.deepEqual(one.nodes.slice(0, 7), [one.hub, ...one.sites], one.name);
    assert.ok(wired.has(one.hub), one.name);
  }
});

test("a ring stands at the country's first city, and the six are cities of its own", () => {
  for (const [country, city] of [["Spain", "Madrid"], ["Egypt", "Cairo"], ["Iceland", "Reykjavík"], ["Japan", "Tokyo"], ["Portugal", "Lisbon"], ["United States", "Washington"]]) assert.ok(same(places.countries.get(country).hub, townNamed(city)), country);
  for (const country of ["Spain", "France", "Brazil", "India", "Egypt"]) for (const { x, y } of places.countries.get(country).sites) assert.equal(provinceAt(model, x, y)?.holder, country);
});

test("the same map gives the same Net; land that changes hands takes its towns along", () => {
  assert.deepEqual(netPlaces(buildModel(shapes, start), towns).countries.get("Spain"), places.countries.get("Spain"));
  const taken = netPlaces(buildModel(shapes, start.map((one) => (one.country === "Portugal" ? { ...one, holder: "Spain" } : one))), towns);
  assert.ok(!taken.countries.has("Portugal"));
  assert.equal(taken.countries.get("Spain").towns, places.countries.get("Spain").towns + places.countries.get("Portugal").towns);
  assert.equal(netPlaces(model, null), null, "nothing until the towns are here");
});

test("what is his in a country, by system", () => {
  const some = standsIn({ held: { banks: "siphon", news: "" }, coming: [], notice: 40, caught: null });
  assert.deepEqual([some.held, some.whole, some.caught], [2, false, false]);
  assert.equal(some.systems[SYSTEMS.indexOf("banks")], "siphon");
  assert.ok(some.systems[SYSTEMS.indexOf("news")], "held with no use yet is still his");
  assert.ok(standsIn({ held: ALL }).whole);
  assert.ok(standsIn({ held: {}, caught: { system: "news", on: "2016-03-21" } }).caught);
  assert.equal(standsIn(undefined).held, 0);
});

test("the six have a name, a colour and a mark each, none of them purple; Notice goes up in flat steps", () => {
  assert.deepEqual(NET_SYSTEMS.map(({ key }) => key), [...SYSTEMS]);
  const steps = [0, 25, 50, 75, 100].map(noticeColour);
  assert.equal(new Set(steps).size, 5);
  assert.deepEqual([noticeColour(24), noticeColour(99), noticeColour(100)], [steps[0], steps[3], NET_CAUGHT]);
  for (const colour of [...NET_SYSTEMS.map((one) => one.colour), ...steps, NET_GOLD, NET_CHAOS]) { const [r, g, b] = [1, 3, 5].map((at) => Number.parseInt(colour.slice(at, at + 2), 16)); assert.ok(!(b > g * 1.1 && r > g * 1.1), colour); }
  for (const { name, mark } of NET_SYSTEMS) assert.ok(name && mark);
});

test("what stands on a country is small beside it: a point of light alone from far off, and its ring only once there is room", () => {
  const wide = (name, k) => places.countries.get(name).size * k, WORLD = 0.041;
  for (const name of ["United Kingdom", "Ireland", "Spain", "Germany", "Denmark", "Belgium"]) assert.equal(ringSize(wide(name, WORLD)), 0, name);
  for (const name of ["Russia", "Brazil", "United States"]) assert.ok(ringSize(wide(name, WORLD)) > 0, name);
  assert.ok(ringSize(wide("United Kingdom", 0.12)) > 0, "nearer, it has its ring");
  for (let pixels = 0; pixels < 5000; pixels += 10) { const across = 2 * ringSize(pixels); assert.ok(across <= 17 && across <= pixels * 0.2, `${pixels}`); }
});

// The flat map run by hand, 1366 by 850, on canvases that write down what is drawn on them.
const sheet = () => { const calls = [], own = { measureText: () => ({ width: 50 }), createPattern: () => ({ setTransform() {} }) }; return { calls, g: new Proxy(own, { get: (_, key) => (key in own ? own[key] : (...said) => { calls.push([key, ...said]); }), set: (_, key, value) => { own[key] = value; if (key === "fillStyle" || key === "strokeStyle") calls.push([key, value]); return true; } }) }; };
const byHand = async (run, { still = false } = {}) => {
  const frames = [], globals = ["requestAnimationFrame", "cancelAnimationFrame", "Path2D", "document", "fetch"], before = globals.map((key) => globalThis[key]);
  Object.assign(globalThis, { requestAnimationFrame: (frame) => frames.push(frame), cancelAnimationFrame: (at) => { if (at) frames[at - 1] = null; }, Path2D: class { moveTo() {} lineTo() {} closePath() {} addPath() {} arc() {} }, document: { createElement: () => ({ getContext: () => sheet().g }) }, fetch: async () => ({ ok: true, json: async () => townsFile }) });
  try {
    const { townList } = await import("./towns.js"), { createFlatMap } = await import("./flatMap.js");
    if (!townList()) await new Promise((done) => { townList(done); setTimeout(done, 300); });
    assert.ok(townList(), "the towns are here");
    const under = sheet(), over = sheet(), heard = {}, clicks = [];
    const canvas = { style: {}, getContext: () => under.g, addEventListener: (name, listener) => { heard[name] = listener; }, removeEventListener() {}, getBoundingClientRect: () => ({ left: 0, top: 0 }) };
    const map = createFlatMap(canvas, { men: { getContext: () => over.g }, names: (name) => name, still: () => still, onClick: (one) => clicks.push(one?.id ?? null) });
    // One picture's worth of what waits, however much more it asks for.
    let now = performance.now();
    const tick = () => { now += 40; const waiting = frames.splice(0); for (const frame of waiting) frame?.(now); return waiting.filter(Boolean).length; };
    map.setModel(model); map.resize(1366, 850, 1); for (let n = 0; n < 5; n += 1) tick();
    await run({ map, under, over, heard, clicks, tick });
    map.destroy();
  } finally { globals.forEach((key, n) => { globalThis[key] = before[n]; }); }
};
const placed = ({ x, y, k }) => [x, y, k];

test("Political and the Net keep one place and size, and Political is drawn as it was before he went there", () => byHand(({ map, under, tick }) => {
  map.flyTo(model.country.get("Spain").main); for (let n = 0; n < 40; n += 1) tick();
  under.calls.length = 0; map.draw(); tick(); const political = JSON.stringify(under.calls), was = placed(map.view);
  map.show({ net: netView({}, "") }); tick();
  assert.deepEqual(placed(map.view), was);
  assert.notEqual(JSON.stringify(under.calls.slice(-200)), political);
  map.show({ net: null }); tick(); assert.deepEqual(placed(map.view), was);
  under.calls.length = 0; map.draw(); tick(); assert.equal(JSON.stringify(under.calls), political);
}));

const squares = ({ calls }) => { const from = calls.findLastIndex(([key]) => key === "clearRect"); return JSON.stringify(calls.slice(from).filter(([key]) => key === "fillRect")); };
test("points travel its lines while he looks at it, and not one moves with Reduce motion on", async () => {
  await byHand(({ map, over, tick }) => {
    map.show({ net: netView({}, "") }); tick(); tick(); const one = squares(over);
    assert.ok(one.length > 100, "there are points");
    tick(); tick(); assert.ok(over.calls.filter(([key]) => key === "clearRect").length > 2, "it is drawn again by itself");
    map.show({ net: null }); for (let n = 0; n < 4; n += 1) tick();
    assert.equal(tick(), 0, "and stops when he goes back to Political");
  });
  await byHand(({ map, over, tick }) => {
    map.show({ net: netView({}, "") }); for (let n = 0; n < 4; n += 1) tick();
    const one = squares(over); assert.ok(one.length > 100);
    assert.equal(tick(), 0, "nothing waits to be drawn");
    map.draw(); tick(); assert.equal(squares(over), one, "every point where it was");
  }, { still: true });
});

test("gold, orange and red are on it only where the record has them", () => byHand(({ map, under, tick }) => {
  const drawnWith = (countries, risk = false) => { map.show({ net: { servers: [], home: [0, 51], countries: new Map(countries) }, risk }); under.calls.length = 0; map.draw(); tick(); return new Set(under.calls.filter(([key]) => key === "strokeStyle").map(([, colour]) => colour)); };
  const none = drawnWith([]);
  for (const colour of [NET_GOLD, NET_CHAOS, NET_CAUGHT]) assert.ok(!none.has(colour), colour);
  assert.ok(drawnWith([["Spain", { held: { banks: "" }, coming: [], notice: 0, caught: null }]]).has(NET_GOLD));
  assert.ok(drawnWith([["Spain", { held: Object.fromEntries(SYSTEMS.map((key) => [key, "chaos"])), coming: [], notice: 90, caught: null }]]).has(NET_CHAOS));
  for (const risk of [false, true]) assert.ok(drawnWith([["Egypt", { held: { news: "chaos" }, coming: [], notice: 70, caught: { system: "news", on: "2016-03-21" } }]], risk).has(NET_CAUGHT), "a red border in both views");
}));

test("a press on it is still told, for something of his that waits for its place", () => byHand(({ map, heard, clicks, tick }) => {
  map.show({ net: netView({}, "") }); tick();
  const { x, y } = townNamed("Madrid"), px = (x - map.view.x) * map.view.k + 683, py = (y - map.view.y) * map.view.k + 425;
  heard.pointerdown({ pointerId: 1, pointerType: "mouse", button: 0, clientX: px, clientY: py }); heard.pointerup({ pointerId: 1, pointerType: "mouse", clientX: px, clientY: py });
  assert.equal(clicks.length, 1);
  assert.equal(model.province.get(clicks[0]).holder, "Spain");
}));
