/*! Open Historia — his robots on the flat Political map: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/PoliticalMap/squads.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { provinceTable, tableProvince } from "../../runtime/regions/provinces.js";
import { placeOf, readShapes } from "./geometry.js";
import { buildModel, provinceAt } from "./model.js";
import { squadsAt, squadUnder } from "./squads.js";

const UK = "United Kingdom", YORKSHIRE = `${UK}|Yorkshire`, LONDON = `${UK}|London`;
const shapes = readShapes(JSON.parse(readFileSync(new URL("../../../public/maps/fate-provinces.json", import.meta.url), "utf8")));
const model = buildModel(shapes, provinceTable().map((one) => ({ id: one.id, country: one.from, name: one.name, areas: one.areas, holder: one.from })), { people: (id) => tableProvince(id).people });
const row = (name, count, more = {}) => ({ name, count, say: "works", little: false, big: false, ...more });
const over = (lng, lat, k, more = {}) => { const [x, y] = placeOf(lng, lat); return { x, y, k, width: 1366, height: 850, ratio: 1, named: [], homeAt: null, homeName: "", ...more }; };
const robots = new Map([[YORKSHIRE, [row("Medics", 12), row("Lamplighters", 25)]], [LONDON, [row("Bolt", 1, { little: true })]], ["Libya|Fezzan", [row("Titan", 1, { big: true })]]]);
const libya = provinceTable().find((one) => one.from === "Libya").id;

test("each squad has a badge in its province, with how many there are, or the name of one alone", () => {
  const view = over(-1.5, 53, 0.9), badges = squadsAt(model, view, { robots, land: UK });
  assert.deepEqual(badges.map((one) => [one.at, one.label, one.icon, one.many]), [[YORKSHIRE, "25", "robot", 1], [YORKSHIRE, "12", "robot", 1], [LONDON, "Bolt", "robot", 1]]);
  for (const one of badges) assert.equal(provinceAt(model, (one.x - 683) / view.k + view.x, (one.y - 425) / view.k + view.y)?.holder, UK);
  const [a, b] = badges;
  assert.ok(Math.abs(a.x - b.x) >= (a.w + b.w) / 2, "side by side, never one over the other");
  assert.equal(squadUnder(badges, [a.x, a.y]), a);
  assert.equal(squadUnder(badges, [5, 5]), null);
});

test("more than a province has room for are one badge, with all of them on it", () => {
  const many = new Map([[LONDON, Array.from({ length: 9 }, (_, n) => row(`Squad ${n}`, 100 + n))]]), [one, ...more] = squadsAt(model, over(-0.1, 51.5, 0.3), { robots: many, land: UK });
  assert.deepEqual([one.label, one.many, one.rows.length, more.length], ["936", 9, 9, 0]);
});

test("from far off a country has one, a small country its icon alone, and none is on another country's land by choice", () => {
  const all = new Map([...robots, [libya, [row("Titan", 1, { big: true })]]]); all.delete("Libya|Fezzan");
  const view = over(10, 40, 0.05), badges = squadsAt(model, view, { robots: all });
  assert.deepEqual(badges.map((one) => [one.at, one.rows.length, one.icon]).sort(), [["Libya", 1, "golem"], [UK, 3, "robot"]]);
  const luxembourg = provinceTable().find((one) => one.from === "Luxembourg").id, [small] = squadsAt(model, over(6, 49, 0.05), { robots: new Map([[luxembourg, [row("Sweepers", 300)]]]) });
  assert.equal(small.label, "");
});

test("a name, or him, is not covered where there is room beside it", () => {
  const view = over(-1.5, 53, 0.9), [plain] = squadsAt(model, view, { robots: new Map([[LONDON, [row("Bolt", 1)]]]), land: UK });
  const named = { ...view, named: [{ x: (plain.x - 683) / view.k + view.x, y: (plain.y - 425) / view.k + view.y, half: 30, size: 14 }] }, [moved] = squadsAt(model, named, { robots: new Map([[LONDON, [row("Bolt", 1)]]]), land: UK });
  assert.notDeepEqual([moved.x, moved.y], [plain.x, plain.y]);
  assert.deepEqual(squadsAt(model, view, { robots: new Map(), land: UK }), []);
  assert.deepEqual(squadsAt(model, view, { robots, land: "France" }), []);
});
