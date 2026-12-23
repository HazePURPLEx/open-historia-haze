/*! Open Historia — watching a war on the flat Political map: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/PoliticalMap/watching.test.js
// (docs/integration/regions/plan.md, "Watching a war".) A war worked out by the game's own days, then played by the map.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { provinceTable, tableProvince } from "../../runtime/regions/provinces.js";
import { inside, readShapes } from "./geometry.js";
import { along, companiesOn, eachOf, groundOf, longOf } from "./battle.js";
import { frontOf } from "./front.js";
import { areaShape, buildModel } from "./model.js";
import { beganOn, timelineOf, warsIn, warsStanding } from "./timeline.js";
import { coloursOf } from "./warScene.js";
import { PALETTE } from "./paint.js";

const require = createRequire(import.meta.url);
const shapes = readShapes(JSON.parse(readFileSync(new URL("../../../public/maps/fate-provinces.json", import.meta.url), "utf8")));
const model = buildModel(shapes, provinceTable().map((one) => ({ id: one.id, country: one.from, name: one.name, areas: one.areas, holder: one.from })), { people: (id) => tableProvince(id).people });
const holderAt = (area) => model.holderOf.get(String(area));
// The areas of Spain that touch France, by the map's own borders, and one that touches none of it.
const beside = [...new Set([...model.sides].filter(([, ids]) => ids.length > 1).flatMap(([, [a, b]]) => (holderAt(a) === "Spain" && holderAt(b) === "France" ? [a] : holderAt(b) === "Spain" && holderAt(a) === "France" ? [b] : [])))];
const [FIRST, SECOND] = beside;
const START = "2016-03-01", OWNERS = Object.fromEntries(model.holderOf);
const fight = (more) => ({ on: "2016-04-10", aims: [{ do: "attack", size: "large" }, { do: "hold", size: "medium" }], came: [], going: {}, gained: ["", ""], help: [], news: [], held: [{ lost: 0, of: 90 }, { lost: 1, of: 50 }], ...more });
const world = {
  person: { home: "United Kingdom" }, regionOwnershipOverrides: { ...OWNERS, [FIRST]: "France" }, regionSovereigntyOverrides: { [FIRST]: "Spain" },
  wars: [{ id: "w", title: "France into Spain", status: "active", sideA: ["France"], sideB: ["Spain"], startedDate: START, fight: fight({ going: { [SECOND]: { by: 0, km: 20 } }, news: [{ date: START, side: 0, did: "began", who: "France" }, { date: "2016-03-20", side: 0, did: "took", who: "France", place: "Somewhere", id: FIRST }] }) }],
};

test("a front begins at the border it is crossed over, and goes away from it", () => {
  const front = frontOf(model, FIRST, new Set(["France"]), holderAt), shape = areaShape(shapes, FIRST);
  assert.ok(front.arcs.length > 0 && front.far > 5);
  assert.ok(Math.abs(Math.hypot(front.dx, front.dy) - 1) < 1e-9);
  const [x, y, half] = shape.name;
  assert.ok((x - front.from[0]) * front.dx + (y - front.from[1]) * front.dy > 0 && half > 0, "towards the middle of it");
  assert.ok(!inside(areaShape(shapes, beside[1]).near, x, y));
});

test("one nobody beside it holds is landed on from the nearest beach", () => {
  const inland = [...model.holderOf].find(([area, who]) => who === "Ireland" && areaShape(shapes, area))[0];
  const front = frontOf(model, inland, new Set(["Japan"]), holderAt);
  assert.equal(front.arcs.length, 1);
  assert.ok(front.arcs[0].length === 4);
  assert.equal(frontOf(model, "no such area", new Set(["France"]), holderAt), null);
});

test("his own army, with no land anywhere, comes ashore on the coast, or over the border where there is none", () => {
  const edges = (area) => shapes.areas.get(area).flat().map((arc) => (arc < 0 ? ~arc : arc)), sea = (key) => model.sides.get(key).length < 2;
  const on = (keys, [x, y]) => keys.some((key) => { const arc = shapes.near[key]; for (let at = 0; at < arc.length; at += 2) if (arc[at] === x && arc[at + 1] === y) return true; return false; });
  for (const country of ["Libya", "Kuwait", "Luxembourg", "Bhutan"]) for (const area of [...model.holderOf].filter(([id, who]) => who === country && shapes.areas.has(id)).map(([id]) => id)) {
    const front = frontOf(model, area, new Set(["The Vanguard"]), holderAt), keys = edges(area), coast = keys.filter(sea), border = keys.filter((key) => model.sides.get(key).some((id) => id !== area && holderAt(id) !== country));
    assert.ok(front?.far > 0, `${country} ${area}`);
    assert.ok(on(coast.length ? coast : border.length ? border : keys, front.arcs[0]), `${country} ${area} from the right side of it`);
    assert.ok(groundOf(shapes, front).line(front.far * 0.3).length > 0, `${country} ${area} has a line`);
  }
});

test("the days of a war end exactly where the save is, and nothing in the save is changed", () => {
  const before = JSON.stringify(world), line = timelineOf(world, { from: START, to: "2016-04-10" });
  assert.equal(line.days.length, 41);
  assert.equal(line.base.regionOwnershipOverrides[FIRST], "Spain", "it was Spain's the day before");
  assert.deepEqual([line.heldAt(10).get(FIRST), line.heldAt(19).get(FIRST), line.heldAt(40).get(FIRST)], [undefined, "France", "France"]);
  assert.equal(line.heldAt(5).size, 0, "and it can be wound back");
  const end = { ...line.base.regionOwnershipOverrides, ...Object.fromEntries(line.heldAt(40)) };
  assert.deepEqual(end, world.regionOwnershipOverrides);
  assert.equal(JSON.stringify(world), before);
  const [war] = line.days[40].wars;
  assert.equal(war.about, "Spain");
  assert.ok(war.going.some(({ area, side, share }) => area === SECOND && side === 0 && share > 0) && war.armies.length === 2);
});

test("what a skip has to watch is a war fought in it, and none that wasn't", () => {
  assert.deepEqual(warsIn(world, "2016-03-10", "2016-04-10").map(({ id, about, from, to }) => [id, about, from, to]), [["w", "Spain", "2016-03-10", "2016-04-10"]]);
  assert.deepEqual(warsIn(world, "2016-01-01", "2016-02-20"), []);
  assert.deepEqual(warsIn({ wars: [{ id: "s", title: "A story's war", status: "active", startedDate: START }] }, START, "2016-04-10"), []);
  assert.equal(warsStanding(world).length, 1);
  assert.deepEqual(warsStanding({ wars: [{ ...world.wars[0], status: "ended", endedDate: "2016-04-10" }] }), []);
  assert.equal(beganOn({ startDate: "2016-01-01" }), "2016-01-01");
});

test("two sides too alike in colour are told apart, and any others keep their own", () => {
  assert.deepEqual(coloursOf(PALETTE[0], PALETTE[4]), [PALETTE[0], PALETTE[4]]);
  const [attacker, defender] = coloursOf(PALETTE[7], PALETTE[4]);
  assert.ok(attacker !== PALETTE[7] && defender === PALETTE[4]);
});

test("the player says what it is doing", () => {
  const { buildSync } = require("esbuild"), { renderToStaticMarkup } = require("react-dom/server"), React = require("react");
  const { text } = buildSync({ entryPoints: [new URL("./Player.jsx", import.meta.url).pathname], bundle: true, write: false, format: "cjs", platform: "node", loader: { ".js": "jsx" }, external: ["react"] }).outputFiles[0], module = { exports: {} };
  new Function("require", "module", "exports", text)(require, module, module.exports);
  const show = (props) => renderToStaticMarkup(React.createElement(module.exports.Player, { onPlay() {}, onGo() {}, onClose() {}, ...props }));
  const war = show({ watch: { kind: "war", at: 3, last: 40, playing: true }, date: "2016-03-04" });
  assert.ok(war.includes("Pause") && war.includes("To the end") && war.includes("4 March 2016") && war.includes("type=\"range\""));
  const row = { counted: 100, soFar: [{ name: "Remain", share: 48.1 }, { name: "Leave", share: 51.9 }] };
  const vote = show({ watch: { kind: "vote", at: 12, last: 12, playing: true }, count: { name: "EU referendum", row, latest: "", won: "Leave" } });
  assert.ok(vote.includes("Again") && vote.includes("51.9%") && vote.includes("wins") && !vote.includes("type=\"range\""));
});

test("the line is as far in as they have got, in order, and points the way they are going", () => {
  const front = frontOf(model, FIRST, new Set(["France"]), holderAt), ground = groundOf(shapes, front), rings = areaShape(shapes, FIRST).near, half = front.far * 0.4, line = ground.line(half);
  assert.ok(line.length > 5 && longOf(line) > 0);
  for (const { x, y, dx, dy } of line) {
    assert.ok(inside(rings, x, y) && Math.abs(ground.away(x, y) - half) < ground.step, "on the line, inside the area");
    assert.ok(Math.abs(Math.hypot(dx, dy) - 1) < 1e-6 && ground.away(x + dx, y + dy) >= ground.away(x - dx, y - dy), "away from the border they came over");
  }
  const spots = along(line, 6);
  assert.equal(spots.length, 6);
  assert.ok(spots.every(({ x, y, dx, dy }) => [x, y, dx, dy].every(Number.isFinite)));
  assert.deepEqual(along([], 4), []);
});

test("there is somebody wherever there is fighting, most where the line is longest, and never more than there is room for", () => {
  const { size, places } = companiesOn([400, 100, 30], 150, { wide: 40 });
  const at = (n) => places.filter(({ line }) => line === n).length;
  assert.ok(at(0) > at(1) && at(1) >= at(2) && at(2) >= 1 && size <= 1);
  assert.ok(companiesOn([60], 5000, { wide: 40 }).places.length <= 6, "three deep at the most");
  assert.deepEqual(companiesOn([0, 0], 100, { wide: 40 }), { size: 1, places: [] });
  assert.equal(eachOf([{ side: 0, thousands: 727 }, { side: 1, thousands: 204 }]), 3);
  assert.equal(eachOf([{ side: 0, thousands: 6 }]), 1);
});

test("a war is about whose land it lawfully is, however much of it has been taken by the time he watches", () => {
  const taken = beside.slice(0, 3), all = { ...world, regionOwnershipOverrides: { ...OWNERS, ...Object.fromEntries(taken.map((area) => [area, "France"])) }, regionSovereigntyOverrides: Object.fromEntries(taken.map((area) => [area, "Spain"])) };
  all.wars = [{ ...world.wars[0], fight: fight({ going: { [taken[1]]: { by: 1, km: 5 } }, news: [{ date: START, side: 0, did: "began", who: "France" }, ...taken.map((id) => ({ date: "2016-03-20", side: 0, did: "takes", place: id, id }))] }) }];
  assert.equal(warsStanding(all)[0].about, "Spain");
  assert.ok(timelineOf(all, { from: START, to: "2016-04-10" }).days.every((day) => day.wars.every((war) => war.about === "Spain")));
});
