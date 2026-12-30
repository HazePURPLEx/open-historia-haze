/*! Open Historia — watching a war on the flat Political map: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/PoliticalMap/watching.test.js
// (docs/integration/regions/plan.md, "Watching a war".) A war worked out by the game's own days, then played by the map.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { provinceAt, provinceTable, tableProvince } from "../../runtime/regions/provinces.js";
import { inside, readShapes } from "./geometry.js";
import { folded, shortly, unitsOf } from "./armyUnits.js";
import { along, groundOf, longOf } from "./battle.js";
import { placed, roomFor, TAG } from "./counters.js";
import { UNIT_ICONS } from "./unitIcons.js";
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

test("a war with no days of its own is fought over on the ground it names, from its first day to its last", () => {
  const on = (more) => timelineOf({ ...world, wars: [{ id: "z", title: "A rising", status: "active", startedDate: "2016-03-05", zones: [FIRST, SECOND], ...more }] }, { from: START, to: "2016-04-10" }).days, ids = [...new Set([FIRST, SECOND].map((area) => provinceAt(area)))];
  assert.deepEqual([on({})[3].zones, on({})[4].zones, on({})[40].zones], [[], ids, ids]);
  assert.deepEqual([on({ status: "ended", endedDate: "2016-03-20" })[18].zones, on({ status: "ended", endedDate: "2016-03-20" })[19].zones], [ids, []]);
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

const total = (units, side = null) => units.filter((one) => side === null || one.side === side).reduce((sum, one) => sum + one.count, 0);
test("an army's counters come to all of its soldiers, whatever is on them, and to as many when there is less room", () => {
  const armies = [{ who: "Russia", side: 0, lead: true, thousands: 727, quality: 60, condition: 96 }, { who: "Ukraine", side: 1, lead: true, thousands: 153, quality: 42, condition: 30 }, ...["Poland", "France", "Spain", "Italy", "Malta"].map((who, n) => ({ who, side: 1, lead: false, thousands: 30 - n * 5, quality: 55, condition: 100 }))];
  const units = unitsOf(armies, [true, false]);
  assert.equal(total(units, 0), 727000); assert.equal(total(units, 1), 253000);
  assert.ok(units.every((one) => UNIT_ICONS[one.icon] && one.name && one.count > 0)); assert.equal(new Set(units.map((one) => one.id)).size, units.length);
  assert.ok(units.filter((one) => one.icon === "infantry" && one.who === "Russia").length > units.filter((one) => one.icon === "infantry" && one.who === "Ukraine").length, "the bigger army looks it");
  assert.equal(units.find((one) => one.who === "Russia").does, "attacking"); assert.equal(units.find((one) => one.who === "Ukraine").does, "worn out");
  assert.ok(units.some((one) => one.name === "Poland") && units.some((one) => one.name === "2 more friends"));
  for (const most of [6, 3, 1]) for (const side of [0, 1]) { const fewer = folded(units.filter((one) => one.side === side), most); assert.ok(fewer.length <= most); assert.equal(total(fewer), total(units, side)); }
  // A poor army is men with rifles; one with nobody has no counters.
  assert.deepEqual([...new Set(unitsOf([{ who: "Bhutan", side: 1, lead: true, thousands: 2, quality: 25 }]).map((one) => one.icon))], ["infantry", "artillery"]);
  assert.deepEqual(unitsOf([{ who: "Palau", side: 1, lead: true, thousands: 0, quality: 40 }]), []); assert.deepEqual(unitsOf(null), []);
  assert.deepEqual([4000, 1500, 800, 82400, 1240000].map(shortly), ["4k", "1.5k", "800", "82k", "1.2m"]);
});
test("units of his own are each as they are, and never joined to anybody's", () => {
  const his = [{ id: "titans", name: "Titans", badge: "enhanced", count: 4000, condition: 88, does: "attacking" }, { id: "echo", name: "Echo Legion", badge: "clone", count: 20000, condition: 97, does: "in reserve", back: true }];
  const units = unitsOf([{ who: "Spain", side: 1, lead: true, thousands: 40, quality: 50, condition: 80 }, { who: "Rowan Marsh", side: 1, lead: false, thousands: 60, units: his }], [false, true]);
  assert.deepEqual(units.filter((one) => one.his).map(({ name, icon, count, does, back }) => [name, icon, count, does, back]), [["Titans", "enhanced", 4000, "attacking", false], ["Echo Legion", "clone", 20000, "in reserve", true]]);
  assert.equal(total(units.filter((one) => !one.his)), 40000);
  assert.deepEqual(folded(units, 1).filter((one) => one.his).map((one) => one.name), ["Titans", "Echo Legion"]);
  // An army of his own with nothing said of it has no tanks he never made, and from far off is one.
  const own = unitsOf([{ who: "The Vanguard", side: 0, lead: true, own: true, thousands: 39, quality: 60, condition: 90 }]);
  assert.ok(own.length > 1 && own.every((one) => one.his && one.icon === "infantry" && one.name === "The Vanguard")); assert.equal(total(own), 39000);
  assert.deepEqual(folded(own, 1).map((one) => one.count), [39000]);
});
test("every counter stands on its own side's ground, on no other, and off a place's name", () => {
  // A front down the middle, ours on the left; somebody else's land along the top.
  const line = Array.from({ length: 30 }, (_, n) => ({ x: 400, y: 100 + n * 14, dx: 1, dy: 0 })), whose = (x, y) => (y < 90 ? -2 : x < 400 ? 0 : 1), names = [{ x: 340, y: 250, half: 30, size: 14 }];
  const units = unitsOf([{ who: "A", side: 0, lead: true, thousands: 500, quality: 65 }, { who: "B", side: 1, lead: true, thousands: 300, quality: 65 }]), at = { lines: [line], heads: [0], X: (x) => x, Y: (y) => y, k: 1, box: TAG, whose, names };
  const stood = placed(units, at);
  assert.equal(total(stood), 800000);
  for (const one of stood) assert.equal(whose(one.x, one.y), one.side, one.name);
  stood.forEach((a, n) => stood.slice(n + 1).forEach((b) => assert.ok(Math.abs(a.x - b.x) >= TAG[0] || Math.abs(a.y - b.y) >= TAG[1], `${a.id} on ${b.id}`)));
  assert.ok(stood.every((one) => !(Math.abs(one.x - 340) < TAG[0] / 2 + 30 && Math.abs(one.y - 250) < TAG[1] / 2 + 7)), "the name can be read");
  assert.ok(stood.filter((one) => one.side === 0).every((one) => one.face === 1) && stood.filter((one) => one.side === 1).every((one) => one.face === -1), "facing each other");
  // The next day each is still by the ones it was beside.
  const next = placed(units, { ...at, was: (id) => stood.find((one) => one.id === id) });
  for (const one of next) { const had = stood.find((each) => each.id === one.id); assert.ok(Math.hypot(one.x - had.x, one.y - had.y) < 60, one.id); }
  // Too little room: they are fewer, and still all there.
  const tight = placed(units, { ...at, lines: [line.slice(0, 3)], whose: (x, y) => (Math.abs(x - 400) > 90 || Math.abs(y - 110) > 40 ? -2 : x < 400 ? 0 : 1), names: [] });
  assert.ok(tight.length < units.length); assert.equal(total(tight), 800000);
  assert.deepEqual(placed(units, { ...at, lines: [] }), []); assert.ok(roomFor(2000, TAG) <= 9 && roomFor(10, TAG) >= 5);
  assert.deepEqual(folded([1, 2, 3].map((n) => ({ id: `f${n}`, who: `F${n}`, icon: "infantry", name: `F${n}`, count: n, condition: 100, came: 1 })), 1).map((one) => [one.name, one.count]), [["3 friends", 6]]);
});

test("a war is about whose land it lawfully is, however much of it has been taken by the time he watches", () => {
  const taken = beside.slice(0, 3), all = { ...world, regionOwnershipOverrides: { ...OWNERS, ...Object.fromEntries(taken.map((area) => [area, "France"])) }, regionSovereigntyOverrides: Object.fromEntries(taken.map((area) => [area, "Spain"])) };
  all.wars = [{ ...world.wars[0], fight: fight({ going: { [taken[1]]: { by: 1, km: 5 } }, news: [{ date: START, side: 0, did: "began", who: "France" }, ...taken.map((id) => ({ date: "2016-03-20", side: 0, did: "takes", place: id, id }))] }) }];
  assert.equal(warsStanding(all)[0].about, "Spain");
  assert.ok(timelineOf(all, { from: START, to: "2016-04-10" }).days.every((day) => day.wars.every((war) => war.about === "Spain")));
});
