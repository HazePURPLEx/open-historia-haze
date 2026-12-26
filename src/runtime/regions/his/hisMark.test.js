/*! Open Historia — how strong he is, place by place: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/regions/his/hisMark.test.js
import assert from "node:assert/strict";
import { test } from "node:test";
import { gripOf, gripsWorth } from "../../grip.js";
import { castOf } from "../../inPower/index.js";
import { CITIES } from "../../turf/areas.js";
import { provinceTable, provincesOf } from "../provinces.js";
import { hisMarks, mapLayers, provinceView } from "../view.js";
import { hisPlaces, holdOf, stepOf } from "./hisPlaces.js";

const UK = "United Kingdom", L = `${UK}|London`, Y = `${UK}|Yorkshire`, day = "2016-03-01";
const regionOwnershipOverrides = Object.fromEntries(provinceTable().flatMap((one) => one.areas.map((area) => [area, one.from])));
const world = (more = {}) => ({ regionOwnershipOverrides, person: { home: UK, stats: [], values: {} }, character: {}, ...more });
const spots = { London: [-0.1, 51.5], Leeds: [-1.5, 53.8] }, area = (id) => provinceTable().find((one) => one.id === id).areas[0];
const map = { date: day, player: "Me", find: (name) => (spots[name] ? { lng: spots[name][0], lat: spots[name][1], name, spot: false } : null), locate: (lng) => area(lng < -1 ? Y : L) };
const held = (n) => CITIES[0].areas.slice(0, n).map((one) => ({ id: one.id, name: one.name, area: one.id, status: "held", pays: 1000 }));
const works = { businesses: [{ id: "b1", name: "Forge Works", location: "Leeds", kind: "Factory", status: "open" }] };
const marked = (more) => { const { regions, countries } = hisMarks(world(more), map); return [Object.fromEntries(regions), Object.fromEntries(countries)]; };

test("nothing where he has nothing, and being famous is nothing by itself", () => {
  assert.deepEqual(marked(), [{}, {}]);
  const famous = world({ person: { home: UK, stats: [{ key: "publicProfile", label: "Public profile", kind: "index" }], values: { publicProfile: 100 } } });
  assert.ok(gripOf(famous, "France", { date: day }).value > 0, "he is known there");
  assert.deepEqual([hisMarks(famous, map).regions.size, hisMarks(famous, map).countries.size], [0, 0]);
  const another = hisMarks({ person: { home: UK } }, map); assert.deepEqual([another.regions.size, another.countries.size], [0, 0], "a map that isn't this one");
});

test("three steps, by the words the Yours button has", () => {
  assert.deepEqual([null, 0, 1, 19, 20, 49, 50, 100].map(stepOf), [0, 0, 1, 1, 2, 2, 3, 3]);
  assert.deepEqual(marked({ character: works }), [{ [Y]: 2 }, { [UK]: 2 }]);
});

test("the boroughs he holds count for their city, more the more there are; one he has lost doesn't", () => {
  assert.deepEqual([1, 3, 33].map((n) => marked({ character: { turf: held(n) } })), [[{ [L]: 1 }, { [UK]: 1 }], [{ [L]: 2 }, { [UK]: 2 }], [{ [L]: 3 }, { [UK]: 3 }]]);
  assert.deepEqual(marked({ character: { turf: held(1).map((one) => ({ ...one, status: "lost" })) } }), [{}, {}]);
  const five = world({ character: { turf: held(5) } }), rows = hisPlaces(five, map).by.get(L);
  assert.deepEqual(rows.map((row) => [row.kind, row.count, row.held, row.say]), [["turf", 1, 5, "And 2 more boroughs of yours"]]);
  assert.equal(provinceView(five, L, map).his.length, 1, "one row on London's card, not five");
  assert.equal(mapLayers(five, map).find((one) => one.key === "yours").value(L), holdOf(rows), "and in the Yours button's colour");
});

test("a country has his grip on it or his strongest region there, whichever is more", () => {
  const boss = castOf("France", day)[0].name, card = (more) => ({ circle: { people: [{ id: "p1", name: boss, group: "people", status: "active", met: "at a dinner", ...more }] } });
  assert.deepEqual(marked(card({})), [{}, {}], "met, and no more");
  assert.equal(marked(card({ owes: "a favour" }))[1].France, 1);
  assert.ok(marked(card({ group: "secret" }))[1].France >= 1, "somebody of his in power");
  const both = marked({ character: { ...works, turf: held(33) } }); assert.deepEqual([both[0][Y], both[0][L], both[1][UK]], [2, 3, 3]);
});

test("asking only where he may have something finds all that asking everywhere does", () => {
  const boss = castOf("France", day)[0].name, countries = [...new Set(provincesOf(world()).map((one) => one.holder))];
  const all = [{}, { character: { ...works, turf: held(4) } }, { circle: { people: [{ id: "p1", name: boss, group: "people", status: "active", owes: "a favour" }] } },
    { ventures: { ventures: [{ id: "v1", name: "Pocket", kind: "app", stage: "growing", audience: 5000, staff: 40, country: "Germany", started: "2015-01-01", releases: [], history: [] }, { id: "v2", name: "Home", kind: "shop", stage: "growing", audience: 50, staff: 4, started: "2015-01-01", releases: [], history: [] }] } },
    { deals: { deals: [{ id: "d1", with: "Kenya", about: "water", status: "accepted", signed: "2016-01-01", started: "2016-01-01", offers: {}, pay: { amount: 100, every: "month" }, history: [] }] } }];
  for (const more of all) {
    const one = world(more), asked = new Set(gripsWorth(one, countries, { date: day, player: "Me" }));
    for (const country of countries) { const grip = gripOf(one, country, { date: day, player: "Me" }); if (grip.foothold || grip.leads) assert.ok(asked.has(country), `${country} was left out`); }
  }
});

test("worked out once for a world and a day, however often it is drawn", () => {
  const one = world({ character: works }); assert.equal(hisMarks(one, map), hisMarks(one, map)); assert.notEqual(hisMarks(one, map), hisMarks({ ...one }, map));
});
