/*! Open Historia — the Net's gold marks on Political and the Atlas: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/PoliticalMap/netMarks.test.js
// (docs/integration/the-net/plan.md and jobs.md, N9.) On the shapes the game ships.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { provinceTable } from "../../runtime/regions/provinces.js";
import { placeOf, readShapes } from "./geometry.js";
import { buildModel, provinceAt } from "./model.js";
import { MARK, netMarksAt, netMarkUnder, paintNetMarks, POINT } from "./netMarks.js";
import { NET_CAUGHT, NET_GOLD } from "./netSystems.js";

const shapes = readShapes(JSON.parse(readFileSync(new URL("../../../public/maps/fate-provinces.json", import.meta.url), "utf8")));
const model = buildModel(shapes, provinceTable().map((one) => ({ id: one.id, country: one.from, name: one.name, areas: one.areas, holder: one.from })));
const viewOn = (lng, lat, k) => { const [x, y] = placeOf(lng, lat); return { x, y, k, width: 1600, height: 900, ratio: 1 }; };
const world = { x: 450, y: -2300, k: 0.04, width: 1600, height: 900, ratio: 1 };
const some = (held = 2, more = {}) => ({ held, whole: held === 6, caught: false, ...more });
const onScreen = ({ shape: { name: [x, y] } }, view) => [(x - view.x) * view.k + view.width / 2, (y - view.y) * view.k + view.height / 2];
const under = (view, { x, y }) => provinceAt(model, (x - view.width / 2) / view.k + view.x, (y - view.height / 2) / view.k + view.y)?.holder;
const apart = (one, box) => one.x + one.r <= box[0] || one.x - one.r >= box[2] || one.y + one.r <= box[1] || one.y - one.r >= box[3];

test("one mark for each country he is in, with how many he holds, and none anywhere else", () => {
  const marks = netMarksAt(world, model, new Map([["Spain", some(6)], ["Brazil", some(3)], ["Nowhere", some(1)]]));
  assert.deepEqual(marks.map(({ name, held, whole }) => [name, held, whole]), [["Brazil", 3, false], ["Spain", 6, true]]);
  assert.deepEqual(netMarksAt(world, model, new Map()), []);
});

test("it stands off the country's name, on its own land where that has the room", () => {
  for (const [name, lng, lat, k] of [["Brazil", -50, -10, 0.04], ["Spain", -4, 40, 0.2], ["Egypt", 30, 27, 0.1], ["United States", -98, 39, 0.04]]) {
    const view = viewOn(lng, lat, k), country = model.country.get(name), [x, y] = onScreen(country, view), box = [x - 30, y - 9, x + 30, y + 9];
    const [mark] = netMarksAt(view, model, new Map([[name, some()]]), { named: new Map([[name, box]]), taken: [box] });
    assert.ok(apart(mark, box), `${name}: clear of its name`);
    assert.equal(mark.r, MARK, name); assert.equal(under(view, mark), name); assert.equal(mark.away, false, name);
  }
});

test("with every country his, no mark lies on another or on what is there already, and the crowded ones are points", () => {
  const all = new Map(model.countries.filter(({ name }) => name).map(({ name }) => [name, some(6)])), taken = [[780, 180, 860, 200], [900, 300, 990, 330]];
  const marks = netMarksAt(world, model, all, { taken }), numbered = marks.filter(({ r }) => r === MARK);
  assert.ok(numbered.length > 60 && marks.some(({ r }) => r === POINT));
  for (const one of numbered) {
    for (const box of taken) assert.ok(apart(one, box), one.name);
    for (const two of numbered) assert.ok(one === two || apart(one, [two.x - two.r, two.y - two.r, two.x + two.r, two.y + two.r]), `${one.name}, ${two.name}`);
  }
  // (Nearer, there is room for the number.)
  const near = netMarksAt(viewOn(20, 45, 0.6), model, all);
  for (const name of ["Serbia", "Croatia", "Hungary"]) assert.equal(near.find((one) => one.name === name)?.r, MARK, name);
});

test("Denmark's is on Denmark, not in Greenland", () => {
  const view = viewOn(10, 56, 0.2), [mark] = netMarksAt(view, model, new Map([["Denmark", some(1)]]), { named: new Map([["Denmark", [100, 20, 160, 40]]]) });
  assert.ok(mark.x > 600 && mark.x < 1000 && mark.y > 300 && mark.y < 600);
});

test("a press on a mark that stands off its land is that country", () => {
  const [mark] = netMarksAt(viewOn(14.4, 35.9, 0.1), model, new Map([["Malta", some(1)]]));
  assert.equal(netMarkUnder([mark], [mark.x + 3, mark.y])?.name, "Malta");
  assert.equal(netMarkUnder([mark], [mark.x + 60, mark.y]), null);
});

test("gold, solid where all six are his, and red where he is caught", () => {
  const drawn = (one) => { const said = [], g = { save() {}, restore() {}, beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, fill() { said.push(`fill ${g.fillStyle}`); }, stroke() { said.push(`edge ${g.strokeStyle}`); }, fillText(text) { said.push(`${text} ${g.fillStyle}`); } }; paintNetMarks(g, [{ name: "Spain", x: 0, y: 0, r: MARK, ...one }]); return said.slice(1); };
  assert.deepEqual(drawn(some(2)), [`edge ${NET_GOLD}`, `2 ${NET_GOLD}`]);
  assert.equal(drawn(some(6))[0], `fill ${NET_GOLD}`);
  assert.deepEqual(drawn(some(2, { caught: true })), [`edge ${NET_CAUGHT}`, `2 ${NET_CAUGHT}`]);
});
